import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Supabase mock ──────────────────────────────────────────────────
const mockResetPasswordForEmail = vi.fn();
const mockUpdateUser = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      resetPasswordForEmail: mockResetPasswordForEmail,
      updateUser: mockUpdateUser,
    },
  }),
}));

// ── Next.js navigation mocks ──────────────────────────────────────
const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  useSearchParams: () => new URLSearchParams(),
}));

// ── React Testing Library ─────────────────────────────────────────
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ForgotPasswordPage from "@/app/(auth)/forgot-password/page";
import ResetPasswordPage from "@/app/(auth)/reset-password/page";

beforeEach(() => {
  vi.clearAllMocks();
});

// ── Forgot Password Page ──────────────────────────────────────────

describe("ForgotPasswordPage", () => {
  it("renders the forgot password form", () => {
    render(<ForgotPasswordPage />);

    expect(
      screen.getByRole("heading", { name: /reset your password/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send reset link/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/back to login/i)).toBeInTheDocument();
  });

  it("shows success message after submitting email", async () => {
    mockResetPasswordForEmail.mockResolvedValue({ error: null });

    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/check your email for a reset link/i),
      ).toBeInTheDocument();
    });

    expect(mockResetPasswordForEmail).toHaveBeenCalledWith("test@example.com", {
      redirectTo: expect.stringContaining(
        "/auth/callback?next=/reset-password",
      ),
    });
  });

  it("shows error when reset fails", async () => {
    mockResetPasswordForEmail.mockResolvedValue({
      error: { message: "User not found" },
    });

    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "bad@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(screen.getByText("User not found")).toBeInTheDocument();
    });
  });
});

// ── Reset Password Page ───────────────────────────────────────────

describe("ResetPasswordPage", () => {
  it("renders the reset password form", () => {
    render(<ResetPasswordPage />);

    expect(
      screen.getByRole("heading", { name: /set new password/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /update password/i }),
    ).toBeInTheDocument();
  });

  it("shows error when password is too short", async () => {
    render(<ResetPasswordPage />);

    const newPasswordInput = screen.getByLabelText(/new password/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

    fireEvent.change(newPasswordInput, { target: { value: "short" } });
    fireEvent.change(confirmPasswordInput, { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      // Error appears in both the form-level error box and inline under the field
      const errors = screen.getAllByText(
        "Password must be at least 8 characters",
      );
      expect(errors.length).toBeGreaterThanOrEqual(1);
    });

    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it("shows error when passwords do not match", async () => {
    render(<ResetPasswordPage />);

    const newPasswordInput = screen.getByLabelText(/new password/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

    fireEvent.change(newPasswordInput, {
      target: { value: "strongpassword1" },
    });
    fireEvent.change(confirmPasswordInput, {
      target: { value: "differentpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      // Error appears in both the form-level error box and inline under the confirm field
      const errors = screen.getAllByText("Passwords do not match");
      expect(errors.length).toBeGreaterThanOrEqual(1);
    });

    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it("calls updateUser and redirects on success", async () => {
    mockUpdateUser.mockResolvedValue({ error: null });

    render(<ResetPasswordPage />);

    const newPasswordInput = screen.getByLabelText(/new password/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

    fireEvent.change(newPasswordInput, {
      target: { value: "newsecurepassword" },
    });
    fireEvent.change(confirmPasswordInput, {
      target: { value: "newsecurepassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      expect(mockUpdateUser).toHaveBeenCalledWith({
        password: "newsecurepassword",
      });
    });

    expect(mockPush).toHaveBeenCalledWith("/login?message=password_updated");
  });

  it("shows error when updateUser fails", async () => {
    mockUpdateUser.mockResolvedValue({
      error: { message: "Password is too weak" },
    });

    render(<ResetPasswordPage />);

    const newPasswordInput = screen.getByLabelText(/new password/i);
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i);

    fireEvent.change(newPasswordInput, {
      target: { value: "newsecurepassword" },
    });
    fireEvent.change(confirmPasswordInput, {
      target: { value: "newsecurepassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /update password/i }));

    await waitFor(() => {
      expect(screen.getByText("Password is too weak")).toBeInTheDocument();
    });
  });
});
