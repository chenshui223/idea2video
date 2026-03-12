import { describe, expect, it } from "vitest";

import {
  buildJobConfig,
  buildSubmissionSummary,
  canAdvanceFromStep,
  type CreateFlowState,
} from "./create-flow";

const baseState: CreateFlowState = {
  prompt: "Launch a futuristic product teaser",
  visualFeel: "cinematic",
  negativePrompt: "",
  images: [],
  videos: [],
  pacing: "balanced",
  subtitlesEnabled: true,
  subtitleStyle: "outline_white",
  brandEnabled: false,
  businessCardUrl: "",
  businessCardDuration: 3,
  logoOpening: false,
  logoDuration: 3,
  autoTrim: false,
  autoTrimDuration: 6,
  clipDuration: 8,
  maxDuration: 50,
};

describe("canAdvanceFromStep", () => {
  it("blocks describe without a prompt", () => {
    expect(canAdvanceFromStep("describe", { ...baseState, prompt: "   " })).toBe(false);
  });

  it("allows describe with a prompt", () => {
    expect(canAdvanceFromStep("describe", baseState)).toBe(true);
  });

  it("blocks upload without any media", () => {
    expect(canAdvanceFromStep("upload", baseState)).toBe(false);
  });

  it("allows upload with images", () => {
    const state = {
      ...baseState,
      images: [new File(["image"], "still.png", { type: "image/png" })],
    };

    expect(canAdvanceFromStep("upload", state)).toBe(true);
  });
});

describe("buildJobConfig", () => {
  it("maps simplified directing choices to backend config", () => {
    expect(
      buildJobConfig({
        ...baseState,
        pacing: "dynamic",
        subtitlesEnabled: true,
        brandEnabled: false,
      }),
    ).toMatchObject({
      user_prompt: "Launch a futuristic product teaser",
      style: "cinematic, professional",
      transitions: true,
      transition_mode: "random",
      subtitle_style: "outline_white",
      logo_opening: false,
      business_card_url: null,
    });
  });

  it("disables subtitle styling when subtitles are turned off", () => {
    expect(
      buildJobConfig({
        ...baseState,
        subtitlesEnabled: false,
      }).subtitle_style,
    ).toBe("none");
  });
});

describe("buildSubmissionSummary", () => {
  it("summarizes the current creative choices", () => {
    expect(
      buildSubmissionSummary({
        ...baseState,
        images: [new File(["image"], "still.png", { type: "image/png" })],
        videos: [new File(["video"], "clip.mp4", { type: "video/mp4" })],
        pacing: "dynamic",
        brandEnabled: true,
      }),
    ).toEqual({
      brief: "Launch a futuristic product teaser",
      visualFeel: "cinematic",
      pacing: "dynamic",
      mediaCounts: {
        images: 1,
        videos: 1,
      },
      subtitlesEnabled: true,
      brandEnabled: true,
      clipDuration: 8,
      maxDuration: 50,
    });
  });
});
