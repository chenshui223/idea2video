import React from "react";

import { getJobStageLabel, getJobStatusTone } from "../../lib/job-presenters";
import { StatusPill } from "../status-pill";

interface JobStageTimelineProps {
  job: {
    status: string;
    progress: number;
    stage?: string | null;
  };
}

function getStatusLabel(status: string) {
  if (status === "done") {
    return "Done";
  }

  if (status === "failed") {
    return "Failed";
  }

  if (status === "analyzing" || status === "composing" || status === "rendering") {
    return "Running";
  }

  if (status === "running") {
    return "Running";
  }

  return "Queued";
}

export function JobStageTimeline({ job }: JobStageTimelineProps) {
  const activeLabel = getJobStageLabel(job);
  const stageItems = [
    { id: "queued", label: "Queued" },
    { id: "analyzing", label: "Analyze" },
    { id: "composing", label: "Compose" },
    { id: "rendering", label: "Render" },
    { id: job.status === "failed" ? "failed" : "completed", label: job.status === "failed" ? "Failed" : "Done" },
  ];
  const labelToStageId: Record<string, string> = {
    Queued: "queued",
    "Analyzing media": "analyzing",
    "Composing structure": "composing",
    "Rendering output": "rendering",
    Completed: "completed",
    Failed: "failed",
  };
  const activeStageId = labelToStageId[activeLabel];
  const activeIndex = stageItems.findIndex((item) => item.id === activeStageId);

  return (
    <section className="card detail-panel">
      <div className="detail-panel__header">
        <div>
          <span className="tag">Live stage</span>
          <h2>{activeLabel}</h2>
          <p>{job.progress}% complete</p>
        </div>
        <StatusPill label={getStatusLabel(job.status)} tone={getJobStatusTone(job.status)} />
      </div>

      <ol className="stage-strip" aria-label="Run stage timeline">
        {stageItems.map((item, index) => {
          const isActive = item.id === activeStageId;
          const isComplete = activeIndex > index;

          return (
            <li
              className={`stage-strip__item${isActive ? " is-active" : ""}${isComplete ? " is-complete" : ""}`}
              key={item.id}
            >
              {item.label}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
