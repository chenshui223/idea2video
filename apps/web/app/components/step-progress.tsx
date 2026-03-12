import React from "react";

interface StepDefinition {
  id: string;
  label: string;
}

interface StepProgressProps {
  currentStep: string;
  steps: StepDefinition[];
}

export function StepProgress({ currentStep, steps }: StepProgressProps) {
  return (
    <ol className="step-progress" aria-label="Creative flow progress">
      {steps.map((step, index) => {
        const active = step.id === currentStep;
        const completed = steps.findIndex((item) => item.id === currentStep) > index;

        return (
          <li
            className={`step-progress__item${active ? " is-active" : ""}${completed ? " is-complete" : ""}`}
            key={step.id}
          >
            <span className="step-progress__index">{index + 1}</span>
            <span className="step-progress__label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
