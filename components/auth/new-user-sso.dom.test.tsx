// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  callbackProps: vi.fn(),
  isLoaded: true,
  signUp: {} as Record<string, unknown>,
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("./auth-avatar", () => ({ AuthAvatar: () => null }));
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ isLoaded: mocks.isLoaded }),
  useClerk: () => ({}),
  useSignUp: () => ({ signUp: mocks.signUp, errors: null, fetchStatus: "idle" }),
  AuthenticateWithRedirectCallback: (props: unknown) => {
    mocks.callbackProps(props);
    return null;
  },
}));

import { ContinueSignupForm } from "./continue-signup-form";
import { SignupForm } from "./signup-form";
import { SsoCallback } from "./sso-callback";

function pendingSignUp(overrides: Record<string, unknown> = {}) {
  const signUp: Record<string, unknown> = {
    id: "sua_1",
    status: "missing_requirements",
    requiredFields: [],
    missingFields: ["legal_accepted"],
    unverifiedFields: [],
    sso: vi.fn(async () => ({ error: null })),
    finalize: vi.fn(async ({ navigate }) => {
      navigate({ decorateUrl: (url: string) => url });
      return { error: null };
    }),
    ...overrides,
  };
  signUp.update ??= vi.fn(async () => {
    signUp.status = "complete";
    signUp.missingFields = [];
    return { error: null };
  });
  return signUp;
}

beforeEach(() => {
  mocks.isLoaded = true;
  mocks.signUp = pendingSignUp();
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Google sign-up from /signup", () => {
  it("sends the legal consent Clerk requires", async () => {
    render(<SignupForm />);
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    await waitFor(() => expect(mocks.signUp.sso).toHaveBeenCalled());
    expect(mocks.signUp.sso).toHaveBeenCalledWith(expect.objectContaining({ legalAccepted: true }));
  });
});

describe("SsoCallback", () => {
  it("sends incomplete sign-ups to a real page and finished ones into the app", () => {
    const { container } = render(<SsoCallback />);
    expect(mocks.callbackProps).toHaveBeenCalledWith({
      signInUrl: "/login",
      signUpUrl: "/signup",
      continueSignUpUrl: "/signup/continue",
      signInFallbackRedirectUrl: "/dashboard",
      signUpFallbackRedirectUrl: "/dashboard",
    });
    // Clerk mounts its bot check here when a sign-in turns into a sign-up.
    expect(container.querySelector("#clerk-captcha")).not.toBeNull();
  });
});

describe("ContinueSignupForm", () => {
  it("records consent, finishes the sign-up and enters the app", async () => {
    render(<ContinueSignupForm />);
    fireEvent.click(screen.getByRole("button", { name: "Agree and continue" }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/dashboard"));
    expect(mocks.signUp.update).toHaveBeenCalledWith({ legalAccepted: true });
  });

  it("does not record consent before the user agrees", () => {
    render(<ContinueSignupForm />);
    expect(mocks.signUp.update).not.toHaveBeenCalled();
  });

  it("asks for a name when Clerk still needs one", async () => {
    mocks.signUp = pendingSignUp({ missingFields: ["legal_accepted", "first_name"] });
    render(<ContinueSignupForm />);
    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Mona" } });
    fireEvent.click(screen.getByRole("button", { name: "Agree and continue" }));
    await waitFor(() =>
      expect(mocks.signUp.update).toHaveBeenCalledWith({ legalAccepted: true, firstName: "Mona" })
    );
  });

  it("shows Clerk's error and stays on the page", async () => {
    mocks.signUp = pendingSignUp({ update: vi.fn(async () => ({ error: { message: "Sign-up expired." } })) });
    render(<ContinueSignupForm />);
    fireEvent.click(screen.getByRole("button", { name: "Agree and continue" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Sign-up expired.");
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("names what is missing when this page cannot collect it", async () => {
    mocks.signUp = pendingSignUp({
      missingFields: ["legal_accepted", "phone_number"],
      update: vi.fn(async () => {
        mocks.signUp.missingFields = ["phone_number"];
        return { error: null };
      }),
    });
    render(<ContinueSignupForm />);
    fireEvent.click(screen.getByRole("button", { name: "Agree and continue" }));
    expect((await screen.findByRole("alert")).textContent).toContain("phone number");
  });

  it("offers a way back when there is no sign-up in progress", () => {
    mocks.signUp = pendingSignUp({ id: undefined });
    render(<ContinueSignupForm />);
    expect(screen.queryByRole("button", { name: "Agree and continue" })).toBeNull();
    expect(screen.getByRole("link", { name: "Start again" }).getAttribute("href")).toBe("/signup");
  });

  it("waits for Clerk before deciding there is nothing to continue", () => {
    mocks.isLoaded = false;
    mocks.signUp = pendingSignUp({ id: undefined });
    render(<ContinueSignupForm />);
    expect(screen.queryByRole("link", { name: "Start again" })).toBeNull();
  });
});
