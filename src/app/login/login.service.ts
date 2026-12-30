import { Injectable, computed, inject } from "@angular/core";
import { APIState } from "../shared/shared.interfaces";
import { AuthService } from "../auth.service";
import { AllAuthError } from "../api/allauth/allauth.interfaces";
import {
  messagesLookup,
  reduceParamErrors,
} from "../api/allauth/errorMessages";
import { handleAllAuthErrorResponse } from "../api/allauth/allauth.utils";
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
    this.reset();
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

  socialLogin(provider: string, orgSlug?: string | null) {
    this.setState({ loading: true, errors: [] });

    const url = new URL("/login/finalize", window.location.origin);
    const nextUrl = this.route.snapshot.queryParamMap.get("next");
    if (nextUrl) {
      url.searchParams.set("next", nextUrl);
    }
    if (orgSlug) {
      url.searchParams.set("org", orgSlug);
    }
    this.authService.providerRedirect(
      provider,
      url.pathname + url.search,
      "login",
    );
  }

  switchMethod() {
    this.state.update((state) => ({ ...state, preferTOTP: !state.preferTOTP }));
  }

  async webAuthnAuthenticate() {
    const result = await this.authService.webAuthnAuthenticate();
    if (result.data?.meta.is_authenticated) {
      this.redirect();
    } else {
      this.#endMfaIfRefused(result.error, result.response);
    }
    return result;
  }

  async totpAuthenticate(code: string) {
    const { data, error, response } =
      await this.authService.mfaAuthenticate(code);
    if (data?.meta.is_authenticated) {
      this.redirect();
    } else if (!this.#endMfaIfRefused(error, response)) {
      this.setState({
        errors: handleAllAuthErrorResponse(error, response),
      });
    }
    return data;
  }

  /**
   * The server can drop a login while it waits for the second factor: it
   * expired, or its SSO provider isn't allowed any more. No code helps then, so
   * go back to the login page.
   */
  #endMfaIfRefused(error: object | undefined, response: { status: number }) {
    const flows =
      (error as { data?: { flows?: AuthFlow[] } } | undefined)?.data?.flows ??
      [];
    const refused =
      response.status === 409 ||
      (response.status === 401 &&
        !flows.some((flow) => flow.id === "mfa_authenticate"));
    if (refused) {
      this.authService.mfaFlows.set([]);
      this.setState({
        authFlows: null,
        errors: [
          {
            code: "login_refused",
            message: $localize`That login expired or is no longer allowed. Log in again.`,
          },
        ],
      });
    }
    return refused;
  }
}
