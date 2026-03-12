import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import JobDetailPage from "./page";

vi.mock("next/navigation", () => ({
  useParams: () => ({
    id: "job-123",
  }),
}));

describe("JobDetailPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("token", "test-token");
    vi.restoreAllMocks();
  });

  it("shows a stage label and progress state while a run is active", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          job_id: "job-123",
          status: "running",
          stage: "rendering",
          progress: 90,
        }),
        { status: 200 },
      ),
    );

    render(<JobDetailPage />);

    expect(await screen.findByText(/rendering output/i)).toBeInTheDocument();
    expect(screen.getByText(/90%/i)).toBeInTheDocument();
  });

  it("renders the download link when final_video exists", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          job_id: "job-123",
          status: "done",
          progress: 100,
          result: { final_video: "/tmp/final_video.mp4" },
        }),
        { status: 200 },
      ),
    );

    render(<JobDetailPage />);

    expect(await screen.findByRole("link", { name: /download/i })).toBeInTheDocument();
  });

  it("renders a dedicated error panel when the job failed", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          job_id: "job-123",
          status: "failed",
          progress: 100,
          error: "ffmpeg exited with code 1",
        }),
        { status: 200 },
      ),
    );

    render(<JobDetailPage />);

    expect(await screen.findByText(/ffmpeg exited with code 1/i)).toBeInTheDocument();
  });
});
