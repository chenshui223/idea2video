import { describe, expect, it } from "vitest";

import {
  getDownloadFilename,
  getJobStageLabel,
  getJobStatusTone,
  summarizeJobBrief,
} from "./job-presenters";

describe("getJobStageLabel", () => {
  it("maps queued to a user-facing stage", () => {
    expect(getJobStageLabel({ status: "queued", progress: 0 })).toBe("Queued");
  });

  it("uses explicit stage metadata when available", () => {
    expect(getJobStageLabel({ status: "running", progress: 25, stage: "analyzing" })).toBe(
      "Analyzing media",
    );
  });

  it("falls back from running to rendering when progress is high", () => {
    expect(getJobStageLabel({ status: "running", progress: 90 })).toBe("Rendering output");
  });

  it("maps done and failed terminal states", () => {
    expect(getJobStageLabel({ status: "done", progress: 100 })).toBe("Completed");
    expect(getJobStageLabel({ status: "failed", progress: 100 })).toBe("Failed");
  });
});

describe("getJobStatusTone", () => {
  it("returns tones for primary status families", () => {
    expect(getJobStatusTone("queued")).toBe("neutral");
    expect(getJobStatusTone("running")).toBe("active");
    expect(getJobStatusTone("analyzing")).toBe("active");
    expect(getJobStatusTone("composing")).toBe("active");
    expect(getJobStatusTone("rendering")).toBe("active");
    expect(getJobStatusTone("done")).toBe("success");
    expect(getJobStatusTone("failed")).toBe("danger");
  });
});

describe("summarizeJobBrief", () => {
  it("trims long prompts for card copy", () => {
    expect(summarizeJobBrief("A very long prompt that should be shortened for cards", 24)).toBe(
      "A very long prompt that…",
    );
  });

  it("returns a fallback summary when the prompt is empty", () => {
    expect(summarizeJobBrief("  ", 24)).toBe("No creative brief yet");
  });
});

describe("getDownloadFilename", () => {
  it("extracts the trailing filename from a path", () => {
    expect(getDownloadFilename("/tmp/final_video.mp4")).toBe("final_video.mp4");
  });

  it("returns null when there is no download path", () => {
    expect(getDownloadFilename(undefined)).toBeNull();
  });
});
