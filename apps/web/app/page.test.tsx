import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StudioShell } from "./components/studio-shell";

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
