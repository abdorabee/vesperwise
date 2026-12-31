import type { Metadata } from "next";

import { ContinueSignupForm } from "@/components/auth/continue-signup-form";

export const metadata: Metadata = {
  title: "Finish signing up",
  description: "One last step to create your VesperWise account.",
  robots: { index: false, follow: false },
};

export default function ContinueSignupPage() {
  return <ContinueSignupForm />;
}
