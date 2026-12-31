import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

import { CLERK_REDIRECTS, CONTINUE_SIGNUP_PATH } from "@/lib/auth-routes";

/**
 * Finishes a social sign-in or sign-up. A new user who starts on /login has not agreed to the terms
 * yet, so Clerk holds the sign-up open and sends them to `continueSignUpUrl`. Without that prop it
 * goes to /signup#/continue, which our own form does not understand.
 */
export function SsoCallback() {
  return (
    <>
      <AuthenticateWithRedirectCallback {...CLERK_REDIRECTS} continueSignUpUrl={CONTINUE_SIGNUP_PATH} />
      <div id="clerk-captcha" />
    </>
  );
}
