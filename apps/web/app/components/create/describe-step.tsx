import React from "react";

interface DescribeStepProps {
  prompt: string;
  error?: string;
  onPromptChange: (value: string) => void;
}

export function DescribeStep({ prompt, error, onPromptChange }: DescribeStepProps) {
  return (
    <section className="card wizard-step">
      <div className="wizard-step__header">
        <span className="tag">Step 1</span>
        <h2>Describe</h2>
        <p>What should this video make people feel?</p>
      </div>

      <div className="wizard-step__section">
        <label htmlFor="creative-brief">Creative brief</label>
        <textarea
          id="creative-brief"
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder="Describe the message, mood, or product moment."
        />
      </div>

      <div className="wizard-note">
        <strong>Direction cue</strong>
        <p>Keep it simple. A product reveal, a launch teaser, or a before-and-after story is enough to start.</p>
      </div>

      {error ? (
        <p className="wizard-inline-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
