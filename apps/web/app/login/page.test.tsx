import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import LoginPage from "./page";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    pushMock.mockReset();
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("shows branded positioning copy next to the login form", () => {
    render(<LoginPage />);

    expect(screen.getByText(/from idea to directed video/i)).toBeInTheDocument();
  });

  it("renders login errors inline", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ detail: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const user = userEvent.setup();

    render(<LoginPage />);

    await user.type(screen.getByLabelText(/email/i), "admin@example.com");
    await user.type(screen.getByLabelText(/password/i), "wrong-pass");
    await user.click(screen.getByRole("button", { name: /log in|登录/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/^Invalid credentials$/);
  });
});
