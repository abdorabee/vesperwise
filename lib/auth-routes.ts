/** Auth paths handed to Clerk. Every one must be a real page: Clerk navigates to them blindly. */
export const LOGIN_PATH = "/login";
export const SIGNUP_PATH = "/signup";
export const CONTINUE_SIGNUP_PATH = "/signup/continue";
export const AFTER_AUTH_PATH = "/dashboard";

/**
 * Where Clerk lands a visitor once a session exists. Clerk 7 ignores the old `afterSignInUrl` /
 * `afterSignUpUrl` names and falls back to "/", which drops new users on the marketing page.
 */
export const CLERK_REDIRECTS = {
  signInUrl: LOGIN_PATH,
  signUpUrl: SIGNUP_PATH,
  signInFallbackRedirectUrl: AFTER_AUTH_PATH,
  signUpFallbackRedirectUrl: AFTER_AUTH_PATH,
} as const;
