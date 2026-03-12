import React from "react";

import { getDownloadFilename } from "../../lib/job-presenters";

interface JobResultPanelProps {
  apiBase: string;
  job: {
    job_id: string;
    status: string;
    result?: {
      final_video?: string | null;
    } | null;
    error?: string | null;
  };
}

export function JobResultPanel({ apiBase, job }: JobResultPanelProps) {
  const downloadFilename = getDownloadFilename(job.result?.final_video);
  const downloadHref = downloadFilename
    ? `${apiBase}/api/jobs/${job.job_id}/files/${downloadFilename}`
    : null;

  if (job.status === "failed" || job.error) {
    return (
      <section className="card detail-panel detail-panel--danger">
        <span className="tag">Failure</span>
        <h2>Run needs attention</h2>
        <p>{job.error || "This run stopped before a final deliverable was created."}</p>
      </section>
    );
  }

  if (downloadHref) {
    return (
      <section className="card detail-panel">
        <span className="tag">Result</span>
        <h2>Final video is ready</h2>
        <p>{downloadFilename}</p>
        <a className="run-card__link" href={downloadHref}>
          Download final video
        </a>
      </section>
    );
  }

  return (
    <section className="card detail-panel">
      <span className="tag">Result</span>
      <h2>Output is still in progress</h2>
      <p>The download action will appear here as soon as rendering completes.</p>
    </section>
  );
}
