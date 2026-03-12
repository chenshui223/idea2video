"use client";

import React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { JobResultPanel } from "../../components/jobs/job-result-panel";
import { JobStageTimeline } from "../../components/jobs/job-stage-timeline";
import { StatusPill } from "../../components/status-pill";
import { StudioShell } from "../../components/studio-shell";
import { getJobStageLabel, getJobStatusTone, summarizeJobBrief } from "../../lib/job-presenters";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

interface JobStatus {
  job_id: string;
  status: string;
  progress: number;
  stage?: string | null;
  summary?: string | null;
  result?: {
    final_video?: string | null;
  } | null;
  error?: string | null;
}

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params?.id as string;
  const [job, setJob] = useState<JobStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to view this run.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${apiBase}/api/jobs/${jobId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          setError(await res.text());
          setLoading(false);
          return;
        }

        const data = await res.json();
        if (cancelled) {
          return;
        }

        setJob(data);
        setError("");
        setLoading(false);

        if (data.status !== "done" && data.status !== "failed") {
          timer = setTimeout(load, 4000);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load this run.");
          setLoading(false);
        }
      }
    };

    if (jobId) {
      load();
    }

    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [jobId]);

  return (
    <StudioShell
      eyebrow="Future Studio"
      title="Run status center"
      description="Track the current stage, inspect failures clearly, and pick up final deliverables from one review surface."
      meta={
        <StatusPill
          label={job ? "Live run" : loading ? "Loading" : "Unavailable"}
          tone={job ? getJobStatusTone(job.status) : error ? "danger" : "neutral"}
        />
      }
    >
      {loading && !job ? (
        <div className="card empty-state">
          <h2>Loading run...</h2>
          <p>Fetching the latest stage and output state for this project.</p>
        </div>
      ) : null}

      {!loading && error && !job ? (
        <div className="card empty-state">
          <h2>Unable to load this run</h2>
          <p>{error}</p>
        </div>
      ) : null}

      {job ? (
        <div className="detail-layout">
          <div className="detail-main">
            <JobStageTimeline job={job} />
            <JobResultPanel apiBase={apiBase} job={job} />
          </div>

          <aside className="card detail-sidebar">
            <span className="tag">Run overview</span>
            <h2>{summarizeJobBrief(job.summary, 84)}</h2>
            <p>Run ID: {job.job_id}</p>
            <p>
              Status: {job.status} · Progress score: {job.progress}
            </p>
            <div className="wizard-actions">
              <Link className="run-card__link" href="/jobs">
                Back to runs
              </Link>
              <Link className="run-card__link" href="/">
                Start another cut
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </StudioShell>
  );
}
