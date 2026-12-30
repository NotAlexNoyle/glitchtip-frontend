import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "../auth.service";
import { LoginService } from "./login.service";

// This component is used for waiting until the auth status
// of a redirected social auth user is confirmed before
// redirect to the login page or inside the app
@Component({
  template: "<span i18n>Finalizing your login</span>",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinalizeLogin {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private loginService = inject(LoginService);

  constructor() {
    effect(() => {
      if (this.authService.initialized()) {
        if (this.authService.isAuthenticated()) {
          this.loginService.redirect();
        } else {
          const params = this.route.snapshot.queryParamMap;
          // Back to the organization's own login page if they came from it
          const org = params.get("org");
          this.router.navigate(org ? ["/login", org] : ["/login"], {
            queryParams: {
              // Or the handoff it describes is lost before the user gets a
              // chance to authenticate.
              next: params.get("next"),
              // Without an error or a second factor to ask for, the server is
              // waiting for a different email address, which isn't supported.
              socialLoginError:
                params.get("error") ??
                (this.loginService.requiresMfa() ? null : "signup_incomplete"),
            },
            // Or the back button would return here, and then forward again
            replaceUrl: true,
          });
        }
      }
    });
  }
}
