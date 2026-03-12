import React from "react";

import type { CreateFlowState, PacingChoice, VisualFeel } from "../../lib/create-flow";
import { ProfessionalSettings } from "./professional-settings";

interface DirectStepProps {
  state: CreateFlowState;
  onVisualFeelChange: (value: VisualFeel) => void;
  onPacingChange: (value: PacingChoice) => void;
  onToggleChange: (field: "subtitlesEnabled" | "brandEnabled", value: boolean) => void;
  onTextFieldChange: (field: "negativePrompt" | "businessCardUrl" | "subtitleStyle", value: string) => void;
  onNumberFieldChange: (
    field: "businessCardDuration" | "logoDuration" | "autoTrimDuration" | "clipDuration" | "maxDuration",
    value: number,
  ) => void;
  onAdvancedToggleChange: (field: "logoOpening" | "autoTrim", value: boolean) => void;
}

const visualFeels: Array<{ value: VisualFeel; title: string; description: string }> = [
  { value: "cinematic", title: "Cinematic", description: "Bold lighting, elevated product drama." },
  { value: "editorial", title: "Editorial", description: "Sharper rhythm with premium campaign energy." },
  { value: "clean", title: "Clean", description: "Minimal, polished, and direct." },
];

const pacingChoices: Array<{ value: PacingChoice; title: string; description: string }> = [
  { value: "calm", title: "Calm", description: "Longer moments and softer transitions." },
  { value: "balanced", title: "Balanced", description: "A steady story pace for explainers or promos." },
  { value: "dynamic", title: "Dynamic", description: "Faster motion, sharper cut energy." },
];

export function DirectStep({
  state,
  onVisualFeelChange,
  onPacingChange,
  onToggleChange,
  onTextFieldChange,
  onNumberFieldChange,
  onAdvancedToggleChange,
}: DirectStepProps) {
  return (
    <section className="card wizard-step">
      <div className="wizard-step__header">
        <span className="tag">Step 3</span>
        <h2>Direct</h2>
        <p>Choose the feel, rhythm, and brand presence before you launch the first cut.</p>
      </div>

      <div className="wizard-step__section">
        <h3>Visual feel</h3>
        <div className="choice-grid">
          {visualFeels.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`choice-card${state.visualFeel === option.value ? " is-selected" : ""}`}
              onClick={() => onVisualFeelChange(option.value)}
              aria-pressed={state.visualFeel === option.value}
            >
              <strong>{option.title}</strong>
              <span>{option.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="wizard-step__section">
        <h3>Pacing</h3>
        <div className="choice-grid">
          {pacingChoices.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`choice-card${state.pacing === option.value ? " is-selected" : ""}`}
              onClick={() => onPacingChange(option.value)}
              aria-pressed={state.pacing === option.value}
            >
              <strong>{option.title}</strong>
              <span>{option.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="wizard-toggles">
        <label className="wizard-toggle">
          <span>Enable subtitles</span>
          <input
            type="checkbox"
            checked={state.subtitlesEnabled}
            onChange={(event) => onToggleChange("subtitlesEnabled", event.target.checked)}
          />
        </label>

        <label className="wizard-toggle">
          <span>Include brand treatment</span>
          <input
            type="checkbox"
            checked={state.brandEnabled}
            onChange={(event) => onToggleChange("brandEnabled", event.target.checked)}
          />
        </label>
      </div>

      <ProfessionalSettings
        state={state}
        onTextFieldChange={onTextFieldChange}
        onNumberFieldChange={onNumberFieldChange}
        onToggleFieldChange={onAdvancedToggleChange}
      />
    </section>
  );
}
