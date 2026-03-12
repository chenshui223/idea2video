import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { StudioShell } from "./components/studio-shell";
import HomePage from "./page";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

describe("StudioShell", () => {
  it("renders the studio shell headline frame", () => {
    render(
      <StudioShell eyebrow="Future Studio" title="Test Title" description="Shell description">
        <p>Child content</p>
      </StudioShell>,
    );

    expect(screen.getByText("Future Studio")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Test Title" })).toBeInTheDocument();
    expect(screen.getByText("Shell description")).toBeInTheDocument();
    expect(screen.getByText("Child content")).toBeInTheDocument();
  });
});

describe("HomePage", () => {
  beforeEach(() => {
    pushMock.mockReset();
    window.localStorage.clear();
  });

  it("shows describe as the first step", () => {
    render(<HomePage />);

    expect(screen.getByText("Describe")).toBeInTheDocument();
    expect(screen.getByText(/what should this video make people feel/i)).toBeInTheDocument();
  });

  it("does not allow advancing past upload without media", async () => {
    const user = userEvent.setup();

    render(<HomePage />);

    await user.click(screen.getByRole("button", { name: /continue/i }));
    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByText(/upload at least one image or video/i)).toBeInTheDocument();
  });

  it("does not submit the flow before the launch step", () => {
    const { container } = render(<HomePage />);

    fireEvent.submit(container.querySelector("form")!);

    expect(pushMock).not.toHaveBeenCalled();
  });
});
