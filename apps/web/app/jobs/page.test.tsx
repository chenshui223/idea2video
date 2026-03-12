import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import JobsPage from "./page";

describe("JobsPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("token", "test-token");
    vi.restoreAllMocks();
  });

  it("renders an empty-state message when no jobs exist", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ jobs: [] }), { status: 200 }),
    );

    render(<JobsPage />);

    expect(screen.getByRole("heading", { name: /projects and runs/i })).toBeInTheDocument();
    expect(await screen.findByText(/no projects yet/i)).toBeInTheDocument();
  });

  it("renders run cards with summary, status, and progress", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          jobs: [
            {
              job_id: "job-12345678",
              status: "running",
              progress: 84,
              summary: "Launch a futuristic product teaser",
              stage: "rendering",
            },
          ],
        }),
        { status: 200 },
      ),
    );

    render(<JobsPage />);

    expect(await screen.findByText(/launch a futuristic product teaser/i)).toBeInTheDocument();
    expect(screen.getByText(/84%/i)).toBeInTheDocument();
    expect(screen.getByText(/rendering output/i)).toBeInTheDocument();
  });
});
