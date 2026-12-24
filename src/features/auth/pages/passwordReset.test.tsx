import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  reset: vi.fn(),
  update: vi.fn(),
  replace: vi.fn(),
  user: null as null | { email: string },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { resetPasswordForEmail: m.reset, updateUser: m.update } },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: m.replace }) }));
vi.mock("@/features/auth/context/AuthContext", () => ({ useAuth: () => ({ user: m.user, loading: false }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: () => {} }) }));

import { ForgotPassword } from "../components/ForgotPassword";
import ResetPassword from "./ResetPassword";

beforeEach(() => {
  vi.clearAllMocks();
  m.user = null;
});

describe("asking for a reset link", () => {
  it.each([
    ["succeeds", { error: null }],
    ["is refused by the server", { error: Object.assign(new Error("For security purposes, wait 40 seconds"), { status: 429 }) }],
  ])("shows the same confirmation when the request %s", async (_label, result) => {
    m.reset.mockResolvedValue(result);
    render(<ForgotPassword initialEmail="a@example.com" linkFailed={false} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Email me a link" }));
    expect(await screen.findByText("Check your inbox")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("If a@example.com has an account");
    expect(m.reset).toHaveBeenCalledWith("a@example.com", {
      redirectTo: expect.stringContaining("/auth/callback?next=%2Fauth%2Freset"),
    });
  });
});

describe("setting a new password", () => {
  it("offers a new link when there is no session", () => {
    render(<ResetPassword />);
    expect(screen.getByRole("link", { name: "Get a new link" })).toHaveAttribute("href", "/auth?mode=forgot");
  });

  it("saves the password, and shows why when it is rejected", async () => {
    m.user = { email: "a@example.com" };
    m.update.mockResolvedValueOnce({ error: new Error("New password should be different from the old password.") });
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "longenough" } });
    fireEvent.click(screen.getByRole("button", { name: "Save password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("should be different");
    m.update.mockResolvedValueOnce({ error: null });
    fireEvent.click(screen.getByRole("button", { name: "Save password" }));
    await waitFor(() => expect(m.replace).toHaveBeenCalledWith("/app"));
  });
});
