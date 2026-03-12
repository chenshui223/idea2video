import React from "react";
import Link from "next/link";

import { getJobStageLabel, getJobStatusTone, summarizeJobBrief } from "../../lib/job-presenters";
import { StatusPill } from "../status-pill";

interface RunCardProps {
  job: {
    job_id: string;
    status: string;
    progress: number;
    summary?: string | null;
    stage?: string | null;
  };
}

function formatStatusLabel(status: string) {
  if (status === "done") {
    return "Done";
  }

  if (status === "analyzing" || status === "composing" || status === "rendering") {
    return "Running";
  }

  if (status === "running") {
    return "Running";
  }

  if (status === "failed") {
    return "Failed";
  }

  return "Queued";
}

export function RunCard({ job }: RunCardProps) {
  return (
    <article className="card run-card">
      <div className="run-card__header">
        <div className="run-card__copy">
          <span className="tag">{job.job_id.slice(0, 8)}</span>
          <h3>{summarizeJobBrief(job.summary)}</h3>
        </div>
        <StatusPill label={formatStatusLabel(job.status)} tone={getJobStatusTone(job.status)} />
      </div>

      <p className="run-card__stage">{getJobStageLabel(job)}</p>

      <div className="run-card__progress">
        <div className="run-card__progress-copy">
          <span>Progress</span>
          <strong>{job.progress}%</strong>
        </div>
        <div aria-hidden="true" className="run-card__progress-bar">
          <span style={{ width: `${Math.max(0, Math.min(100, job.progress))}%` }} />
        </div>
      </div>

      <Link className="run-card__link" href={`/jobs/${job.job_id}`}>
        Open run
      </Link>
    </article>
  );
}
