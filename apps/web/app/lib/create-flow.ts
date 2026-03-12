export type CreateFlowStep = "describe" | "upload" | "direct" | "launch";
export type PacingChoice = "calm" | "balanced" | "dynamic";
export type VisualFeel = "cinematic" | "editorial" | "clean";

export interface CreateFlowState {
  prompt: string;
  visualFeel: VisualFeel;
  negativePrompt: string;
  images: File[];
  videos: File[];
  pacing: PacingChoice;
  subtitlesEnabled: boolean;
  subtitleStyle: string;
  brandEnabled: boolean;
  businessCardUrl: string;
  businessCardDuration: number;
  logoOpening: boolean;
  logoDuration: number;
  autoTrim: boolean;
  autoTrimDuration: number;
  clipDuration: number;
  maxDuration: number;
}

interface JobConfig {
  user_prompt: string;
  style: string;
  negative_prompt: string | null;
  transitions: boolean;
  transition_mode: "fixed" | "sequential" | "random";
  transition_duration: number;
  subtitle_style: string;
  business_card_url: string | null;
  business_card_duration: number;
  logo_opening: boolean;
  logo_duration: number;
  auto_trim: boolean;
  auto_trim_duration: number;
  video_generation_duration: number;
  max_total_duration: number;
  enable_vision_analysis: boolean;
  logo_detection: boolean;
}

interface SubmissionSummary {
  brief: string;
  visualFeel: VisualFeel;
  pacing: PacingChoice;
  mediaCounts: {
    images: number;
    videos: number;
  };
  subtitlesEnabled: boolean;
  brandEnabled: boolean;
  clipDuration: number;
  maxDuration: number;
}

const visualFeelToStyle: Record<VisualFeel, string> = {
  cinematic: "cinematic, professional",
  editorial: "editorial, premium",
  clean: "clean, polished",
};

const pacingToTransitionMode: Record<PacingChoice, JobConfig["transition_mode"]> = {
  calm: "fixed",
  balanced: "sequential",
  dynamic: "random",
};

export const createFlowSteps: CreateFlowStep[] = ["describe", "upload", "direct", "launch"];

export function canAdvanceFromStep(step: CreateFlowStep, state: Pick<CreateFlowState, "prompt" | "images" | "videos">) {
  if (step === "describe") {
    return state.prompt.trim().length > 0;
  }

  if (step === "upload") {
    return state.images.length > 0 || state.videos.length > 0;
  }

  return true;
}

export function buildJobConfig(state: CreateFlowState): JobConfig {
  return {
    user_prompt: state.prompt.trim(),
    style: visualFeelToStyle[state.visualFeel],
    negative_prompt: state.negativePrompt.trim() || null,
    transitions: true,
    transition_mode: pacingToTransitionMode[state.pacing],
    transition_duration: 1,
    subtitle_style: state.subtitlesEnabled ? state.subtitleStyle : "none",
    business_card_url: state.brandEnabled && state.businessCardUrl.trim() ? state.businessCardUrl.trim() : null,
    business_card_duration: state.businessCardDuration,
    logo_opening: state.brandEnabled && state.logoOpening,
    logo_duration: state.logoDuration,
    auto_trim: state.autoTrim,
    auto_trim_duration: state.autoTrimDuration,
    video_generation_duration: state.clipDuration,
    max_total_duration: state.maxDuration,
    enable_vision_analysis: true,
    logo_detection: true,
  };
}

export function buildSubmissionSummary(state: CreateFlowState): SubmissionSummary {
  return {
    brief: state.prompt.trim(),
    visualFeel: state.visualFeel,
    pacing: state.pacing,
    mediaCounts: {
      images: state.images.length,
      videos: state.videos.length,
    },
    subtitlesEnabled: state.subtitlesEnabled,
    brandEnabled: state.brandEnabled,
    clipDuration: state.clipDuration,
    maxDuration: state.maxDuration,
  };
}
