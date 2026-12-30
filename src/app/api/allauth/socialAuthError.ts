/** Not an allauth code: it reports this case as a pending signup instead. */
export const SIGNUP_INCOMPLETE = "signup_incomplete";

/**
 * Message for the `error` query param allauth adds to the callback URL. The
 * param can hold anything, so unknown values are never shown.
 */
export function socialAuthErrorMessage(code: string): string {
  switch (code) {
    case "cancelled":
      return $localize`The provider didn't confirm your account. The request was cancelled or access was denied.`;
    case "signup_closed":
      return $localize`This login isn't connected to an account, and new accounts can't be created this way. If you have an account, log in to it, then connect this provider from your profile. Otherwise, ask your admin for access.`;
    case "connected_other":
      return $localize`This provider account is already connected to a different user.`;
    case SIGNUP_INCOMPLETE:
      return $localize`An account couldn't be created. Your email may already have one, or the provider didn't share an email. If you have an account, log in to it, then connect this provider from your profile.`;
    default:
      return $localize`The login couldn't be completed. Try again, and contact your admin if it keeps happening.`;
  }
}
