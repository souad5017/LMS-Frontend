
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import LoginForm from "./LoginForm";

describe("LoginForm", () => {
  it("submits email and password", async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();

    render(
      <LoginForm
        onLogin={onLogin}
        loading={false}
        error=""
      />
    );

    await user.type(
      screen.getByLabelText(/email/i),
      "test@example.com"
    );

    await user.type(
      screen.getByLabelText(/password/i),
      "123456"
    );

    await user.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(onLogin).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "123456",
    });
  });

  it("displays an error message", () => {
    render(
      <LoginForm
        onLogin={vi.fn()}
        loading={false}
        error="Invalid credentials"
      />
    );

    expect(
      screen.getByText("Invalid credentials")
    ).toBeInTheDocument();
  });
});
