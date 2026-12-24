import type { Metadata } from "next";
import ResetPassword from "@/features/auth/pages/ResetPassword";

export const metadata: Metadata = {
  title: "Set a New Password | Source.io",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return <ResetPassword />;
}
