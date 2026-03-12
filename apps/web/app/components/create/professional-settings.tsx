import React from "react";

import type { CreateFlowState } from "../../lib/create-flow";

interface ProfessionalSettingsProps {
  state: CreateFlowState;
  onTextFieldChange: (field: "negativePrompt" | "businessCardUrl" | "subtitleStyle", value: string) => void;
  onNumberFieldChange: (
    field: "businessCardDuration" | "logoDuration" | "autoTrimDuration" | "clipDuration" | "maxDuration",
    value: number,
  ) => void;
  onToggleFieldChange: (field: "logoOpening" | "autoTrim", value: boolean) => void;
}

export function ProfessionalSettings({
  state,
  onTextFieldChange,
  onNumberFieldChange,
  onToggleFieldChange,
}: ProfessionalSettingsProps) {
  return (
    <details className="professional-settings">
      <summary>Professional settings</summary>

      <div className="field-row">
        <div>
          <label htmlFor="negative-prompt">Negative prompt</label>
          <input
            id="negative-prompt"
            value={state.negativePrompt}
            onChange={(event) => onTextFieldChange("negativePrompt", event.target.value)}
            placeholder="Anything the cut should avoid"
          />
        </div>

        <div>
          <label htmlFor="subtitle-style">Subtitle style</label>
          <select
            id="subtitle-style"
            value={state.subtitleStyle}
            onChange={(event) => onTextFieldChange("subtitleStyle", event.target.value)}
          >
            <option value="outline_white">Outline white</option>
            <option value="black_bg_white">Black background</option>
          </select>
        </div>
      </div>

      <div className="field-row">
        <div>
          <label htmlFor="clip-duration">Clip duration (seconds)</label>
          <input
            id="clip-duration"
            type="number"
            min="1"
            value={state.clipDuration}
            onChange={(event) => onNumberFieldChange("clipDuration", Number(event.target.value))}
          />
        </div>

        <div>
          <label htmlFor="max-duration">Max total duration (seconds)</label>
          <input
            id="max-duration"
            type="number"
            min="1"
            value={state.maxDuration}
            onChange={(event) => onNumberFieldChange("maxDuration", Number(event.target.value))}
          />
        </div>
      </div>

      <div className="field-row">
        <div>
          <label htmlFor="auto-trim-duration">Trim duration (seconds)</label>
          <input
            id="auto-trim-duration"
            type="number"
            min="1"
            value={state.autoTrimDuration}
            onChange={(event) => onNumberFieldChange("autoTrimDuration", Number(event.target.value))}
          />
        </div>

        <div>
          <label htmlFor="logo-duration">Logo duration (seconds)</label>
          <input
            id="logo-duration"
            type="number"
            min="1"
            value={state.logoDuration}
            onChange={(event) => onNumberFieldChange("logoDuration", Number(event.target.value))}
          />
        </div>
      </div>

      <div className="field-row">
        <div>
          <label htmlFor="business-card-url">Business card image URL</label>
          <input
            id="business-card-url"
            value={state.businessCardUrl}
            onChange={(event) => onTextFieldChange("businessCardUrl", event.target.value)}
            placeholder="https://..."
          />
        </div>

        <div>
          <label htmlFor="business-card-duration">Business card duration (seconds)</label>
          <input
            id="business-card-duration"
            type="number"
            min="1"
            value={state.businessCardDuration}
            onChange={(event) => onNumberFieldChange("businessCardDuration", Number(event.target.value))}
          />
        </div>
      </div>

      <div className="wizard-toggles">
        <label className="wizard-toggle">
          <span>Auto trim clips</span>
          <input
            type="checkbox"
            checked={state.autoTrim}
            onChange={(event) => onToggleFieldChange("autoTrim", event.target.checked)}
          />
        </label>

        <label className="wizard-toggle">
          <span>Use logo opening</span>
          <input
            type="checkbox"
            checked={state.logoOpening}
            onChange={(event) => onToggleFieldChange("logoOpening", event.target.checked)}
          />
        </label>
      </div>
    </details>
  );
}
