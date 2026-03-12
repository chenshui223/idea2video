import React from "react";

import type { CreateFlowState } from "../../lib/create-flow";

interface LaunchStepProps {
  summary: {
    brief: string;
    visualFeel: CreateFlowState["visualFeel"];
    pacing: CreateFlowState["pacing"];
    mediaCounts: {
      images: number;
      videos: number;
    };
    subtitlesEnabled: boolean;
    brandEnabled: boolean;
    clipDuration: number;
    maxDuration: number;
  };
  submitError?: string;
}

export function LaunchStep({ summary, submitError }: LaunchStepProps) {
  return (
    <section className="card wizard-step">
      <div className="wizard-step__header">
        <span className="tag">Step 4</span>
        <h2>Launch</h2>
        <p>Review the brief, media, and direction before Future Studio builds the first cut.</p>
      </div>

      <div className="wizard-summary-grid">
        <div className="wizard-summary-card">
          <span className="wizard-summary-card__label">Brief</span>
          <p>{summary.brief}</p>
        </div>
        <div className="wizard-summary-card">
          <span className="wizard-summary-card__label">Media</span>
          <p>
            {summary.mediaCounts.images} images, {summary.mediaCounts.videos} videos
          </p>
        </div>
        <div className="wizard-summary-card">
          <span className="wizard-summary-card__label">Direction</span>
          <p>
            {summary.visualFeel} look, {summary.pacing} pacing
          </p>
        </div>
        <div className="wizard-summary-card">
          <span className="wizard-summary-card__label">Output</span>
          <p>
            {summary.clipDuration}s clips up to {summary.maxDuration}s total
          </p>
        </div>
      </div>

      <div className="wizard-note">
        <strong>Studio output</strong>
        <p>
          Subtitles are {summary.subtitlesEnabled ? "on" : "off"} and brand treatment is{" "}
          {summary.brandEnabled ? "included" : "disabled"}.
        </p>
      </div>

      {submitError ? (
        <p className="wizard-inline-error" role="alert">
          {submitError}
        </p>
      ) : null}
    </section>
  );
}
