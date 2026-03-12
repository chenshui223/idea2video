"use client";

import React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { DescribeStep } from "./components/create/describe-step";
import { DirectStep } from "./components/create/direct-step";
import { LaunchStep } from "./components/create/launch-step";
import { UploadStep } from "./components/create/upload-step";
import { StatusPill } from "./components/status-pill";
import { StepProgress } from "./components/step-progress";
import { StudioShell } from "./components/studio-shell";
import {
  buildJobConfig,
  buildSubmissionSummary,
  canAdvanceFromStep,
  createFlowSteps,
  type CreateFlowState,
  type CreateFlowStep,
  type PacingChoice,
  type VisualFeel,
} from "./lib/create-flow";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const stepDefinitions = [
  { id: "describe", label: "Brief" },
  { id: "upload", label: "Upload" },
  { id: "direct", label: "Direct" },
  { id: "launch", label: "Launch" },
] satisfies Array<{ id: CreateFlowStep; label: string }>;

const initialState: CreateFlowState = {
  prompt: "Create a polished launch teaser that feels premium, optimistic, and fast-moving.",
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
  logoOpening: true,
  logoDuration: 3,
  autoTrim: false,
  autoTrimDuration: 6,
  clipDuration: 8,
  maxDuration: 50,
};

function getStepMessage(step: CreateFlowStep) {
  if (step === "describe") {
    return "Add a creative brief before continuing.";
  }

  if (step === "upload") {
    return "Upload at least one image or video to continue.";
  }

  return "";
}

export default function HomePage() {
  const router = useRouter();
  const [state, setState] = useState<CreateFlowState>(initialState);
  const [stepIndex, setStepIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [stepError, setStepError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const currentStep = createFlowSteps[stepIndex];
  const summary = buildSubmissionSummary(state);

  const updateField = <Field extends keyof CreateFlowState>(field: Field, value: CreateFlowState[Field]) => {
    setState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
  };

  const goToNextStep = () => {
    if (!canAdvanceFromStep(currentStep, state)) {
      setStepError(getStepMessage(currentStep));
      return;
    }

    setStepError("");
    setStepIndex((currentIndex) => Math.min(currentIndex + 1, createFlowSteps.length - 1));
  };

  const goToPreviousStep = () => {
    setStepError("");
    setSubmitError("");
    setStepIndex((currentIndex) => Math.max(currentIndex - 1, 0));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");

    if (!canAdvanceFromStep("upload", state) || !canAdvanceFromStep("describe", state)) {
      setStepError(getStepMessage(!canAdvanceFromStep("describe", state) ? "describe" : "upload"));
      return;
    }

    setLoading(true);

    const body = new FormData();
    body.append("config", JSON.stringify(buildJobConfig(state)));
    state.images.forEach((file) => body.append("images", file));
    state.videos.forEach((file) => body.append("videos", file));

    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      router.push("/login");
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/jobs`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }
      const data = await res.json();
      router.push(`/jobs/${data.job_id}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  const renderCurrentStep = () => {
    if (currentStep === "describe") {
      return (
        <DescribeStep
          prompt={state.prompt}
          error={stepError}
          onPromptChange={(value) => {
            updateField("prompt", value);
            setStepError("");
          }}
        />
      );
    }

    if (currentStep === "upload") {
      return (
        <UploadStep
          imageCount={state.images.length}
          videoCount={state.videos.length}
          error={stepError}
          onImagesChange={(files) => {
            updateField("images", files);
            setStepError("");
          }}
          onVideosChange={(files) => {
            updateField("videos", files);
            setStepError("");
          }}
        />
      );
    }

    if (currentStep === "direct") {
      return (
        <DirectStep
          state={state}
          onVisualFeelChange={(value: VisualFeel) => updateField("visualFeel", value)}
          onPacingChange={(value: PacingChoice) => updateField("pacing", value)}
          onToggleChange={(field, value) => updateField(field, value)}
          onTextFieldChange={(field, value) => updateField(field, value)}
          onNumberFieldChange={(field, value) => updateField(field, value)}
          onAdvancedToggleChange={(field, value) => updateField(field, value)}
        />
      );
    }

    return <LaunchStep summary={summary} submitError={submitError} />;
  };

  return (
    <StudioShell
      eyebrow="Future Studio"
      title="Direct your next video in four clean steps."
      description="Guide the brief, bring the footage, shape the rhythm, and launch a first cut without managing every low-level pipeline control."
      meta={<StatusPill label={`Step ${stepIndex + 1} of ${createFlowSteps.length}`} tone="active" />}
    >
      <StepProgress currentStep={currentStep} steps={stepDefinitions} />

      <form className="wizard-layout" onSubmit={onSubmit}>
        <div className="wizard-main">{renderCurrentStep()}</div>

        <aside className="card wizard-sidebar">
          <div className="wizard-sidebar__section">
            <span className="tag">Studio brief</span>
            <h2>{stepDefinitions[stepIndex].label}</h2>
            <p>
              {currentStep === "describe"
                ? "Start with the outcome you want. Mood first, settings later."
                : currentStep === "upload"
                  ? "Upload source material so the system can build a grounded first cut."
                  : currentStep === "direct"
                    ? "Shape the look and rhythm with a few clear choices."
                    : "Review everything before you start directing this video."}
            </p>
          </div>

          <div className="wizard-sidebar__section">
            <span className="wizard-sidebar__label">Current brief</span>
            <p>{summary.brief || "No brief yet. Add the core message in the first step."}</p>
          </div>

          <div className="wizard-stats">
            <div className="wizard-stat">
              <strong>{summary.mediaCounts.images}</strong>
              <span>images</span>
            </div>
            <div className="wizard-stat">
              <strong>{summary.mediaCounts.videos}</strong>
              <span>videos</span>
            </div>
          </div>

          <div className="wizard-sidebar__section">
            <span className="wizard-sidebar__label">Direction snapshot</span>
            <p>
              {summary.visualFeel} look, {summary.pacing} pacing, subtitles{" "}
              {summary.subtitlesEnabled ? "on" : "off"}.
            </p>
          </div>

          <div className="wizard-actions">
            <button type="button" className="secondary" onClick={() => router.push("/jobs")}>
              View runs
            </button>

            {stepIndex > 0 ? (
              <button type="button" className="secondary" onClick={goToPreviousStep}>
                Back
              </button>
            ) : null}

            {currentStep === "launch" ? (
              <button type="submit" disabled={loading}>
                {loading ? "Launching..." : "Start directing this video"}
              </button>
            ) : (
              <button type="button" onClick={goToNextStep}>
                Continue
              </button>
            )}
          </div>
        </aside>
      </form>
    </StudioShell>
  );
}
