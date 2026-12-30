/**
 * What to tell someone whose social login or connect attempt was refused.
 * `code` is allauth's `error` query parameter, so never show it as it is.
 */
export function socialLoginErrorMessage(
  code: string,
  from: "login" | "organization" | "connect",
): string {
  switch (code) {
    case "cancelled":
      return $localize`Login was cancelled or refused by the provider.`;
    case "permission_denied":
      if (from === "connect") {
        return $localize`That login can't be connected to your account. Ask your organization's admin for help.`;
      }
      return $localize`That account isn't allowed to log in here. Try another account or ask your organization's admin.`;
    case "signup_closed":
      return $localize`No account could be created with that login. Ask your organization's admin for help.`;
    case "signup_incomplete":
      // The profile page doesn't offer an organization's own providers
      if (from === "organization") {
        return $localize`That login couldn't be completed. An account with this email may already exist. Log in with your password, or ask your organization's admin for help.`;
      }
      return $localize`That login couldn't be completed. If you already have an account with this email, log in with your password and connect it from your profile.`;
    case "connected_other":
      return $localize`That account is already connected to a different user.`;
    default:
      return $localize`Something went wrong with that login. Try again.`;
  }
}
