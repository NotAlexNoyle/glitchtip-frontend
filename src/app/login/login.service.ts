import { Injectable, computed, inject } from "@angular/core";
import { APIState } from "../shared/shared.interfaces";
import { AuthService } from "../auth.service";
import { AllAuthError } from "../api/allauth/allauth.interfaces";
import {
  messagesLookup,
  reduceParamErrors,
} from "../api/allauth/errorMessages";
import { handleAllAuthErrorResponse } from "../api/allauth/allauth.utils";
import { socialAuthErrorMessage } from "../api/allauth/socialAuthError";
import { StatefulService } from "../shared/stateful-service/signal-state.service";
import { ActivatedRoute, Router } from "@angular/router";
import { components } from "../api/allauth-schema";
import { isServerRenderedUrl } from "../server-routes";

type AuthFlow = components["schemas"]["Flow"];

export interface LoginState extends APIState {
  errors: AllAuthError[];
  validAuth: null;
  rememberRequest: boolean;
  authFlows: AuthFlow[] | null;
  preferTOTP: boolean; // User selected totp/recovery over webauthn
}

const initialState: LoginState = {
  loading: false,
  errors: [],
  validAuth: null,
  rememberRequest: false,
  authFlows: null,
  preferTOTP: false,
};

@Injectable({
  providedIn: "root",
})
export class LoginService extends StatefulService<LoginState> {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  mfaAuthenticate = computed(() => {
    let authMfaFlows = this.authService.mfaFlows();
    const authFlows = this.state().authFlows;

    if (authFlows) {
      authMfaFlows = authMfaFlows.concat(authFlows);
    }
    return authMfaFlows.find((authFlow) => authFlow.id === "mfa_authenticate");
  });
  hasWebAuthn = computed(
    () => this.mfaAuthenticate()?.types?.includes("webauthn") || false,
  );
  requiresMfa = computed(() => !!this.mfaAuthenticate());
  preferTOTP = computed(() => this.state().preferTOTP && this.hasWebAuthn());
  loading = computed(() => this.state().loading);
  formErrors = computed(() =>
    messagesLookup(
      this.state().errors.filter(
        (err) => err.code === "email_password_mismatch" || !err.param,
      ),
    ),
  );
  fieldErrors = computed(() =>
    reduceParamErrors(
      this.state().errors.filter(
        (err) => err.param && err.code !== "email_password_mismatch",
      ),
    ),
  );

  constructor() {
    super(initialState);
  }

  reset() {
    this.state.set(initialState);
  }

  /** User initiated request to bail on MFA */
  restartLogin() {
    this.setState({ authFlows: null });
    this.authService.restartLogin();
  }

  async login(email: string, password: string) {
    this.setState({ loading: true, errors: [] });
    const { data, error, response } = await this.authService.login(
      email,
      password,
    );
    this.state.set(initialState);
    if (data?.meta.is_authenticated) {
      this.redirect();
      return;
    }
    if (error?.status === 401) {
      // Valid login, but not yet authenticated
      this.setState({ loading: false, authFlows: error.data.flows });
    } else {
      this.setState({
        loading: false,
        errors: handleAllAuthErrorResponse(error, response),
      });
      if ([400, 500].includes(response.status)) {
        return;
      }
      throw error;
    }
  }

  redirect() {
    const nextUrl = this.route.snapshot.queryParamMap.get("next");
    if (nextUrl) {
      if (isServerRenderedUrl(nextUrl)) {
        // Load Django, not JS router
        window.location.href = nextUrl;
      } else {
        setTimeout(() => this.router.navigateByUrl(nextUrl));
      }
    } else {
      setTimeout(() => this.router.navigate(["/"]));
    }
  }

  /** @param orgSlug Organization login page to return to if the login fails */
  socialLogin(provider: string, orgSlug?: string | null) {
    this.setState({ loading: true, errors: [] });
    const nextUrl = this.route.snapshot.queryParamMap.get("next");
    this.authService.socialLogin(provider, nextUrl, orgSlug);
  }

  showSocialLoginError(code: string) {
    this.setState({
      errors: [{ code, message: socialAuthErrorMessage(code) }],
    });
  }

  switchMethod() {
    this.state.update((state) => ({ ...state, preferTOTP: !state.preferTOTP }));
  }

  async webAuthnAuthenticate() {
    const result = await this.authService.webAuthnAuthenticate();
    if (result?.data?.meta.is_authenticated) {
      this.redirect();
    }
    return result;
  }

  async totpAuthenticate(code: string) {
    const { data, error, response } =
      await this.authService.mfaAuthenticate(code);
    if (data?.meta.is_authenticated) {
      this.redirect();
    } else {
      this.setState({
        errors: handleAllAuthErrorResponse(error, response),
      });
    }
    return data;
  }
}
