import OnboardingWizard from "@/features/onboarding/OnboardingWizard";

export const metadata = {
  title: "Set up Source.io",
  description: "Choose your role and the study tools you want.",
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
