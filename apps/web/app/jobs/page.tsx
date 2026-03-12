"use client";

import React from "react";
import { useEffect, useState } from "react";
import Link from "next/link";

import { RunCard } from "../components/jobs/run-card";
import { StatusPill } from "../components/status-pill";
import { StudioShell } from "../components/studio-shell";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

interface JobItem {
  job_id: string;
  status: string;
  progress: number;
  summary?: string | null;
  stage?: string | null;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to view your projects.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${apiBase}/api/jobs`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          setError(await res.text());
          return;
        }

        const data = await res.json();
        setJobs(data.jobs || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Unable to load your projects.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <StudioShell
      eyebrow="Future Studio"
      title="Projects and runs"
      description="Keep every generated cut, active render, and result in one focused workspace."
      meta={<StatusPill label={`${jobs.length} runs`} tone={jobs.length > 0 ? "active" : "neutral"} />}
    >
      <div className="jobs-layout">
        <section className="card jobs-overview">
          <span className="tag">Workspace</span>
          <h2>See what is live, what is rendering, and what is ready to review.</h2>
          <p>
            The runs workspace turns raw job status into project-ready signals so you can move from queue to delivery
            without digging through backend fields.
          </p>
          <div className="wizard-actions">
            <Link className="run-card__link" href="/">
              Start a new cut
            </Link>
          </div>
        </section>

        <section className="jobs-main">
          {loading ? (
            <div className="card empty-state">
              <h2>Loading projects...</h2>
              <p>The studio is syncing your latest runs.</p>
            </div>
          ) : null}

          {!loading && error ? (
            <div className="card empty-state">
              <h2>Unable to load projects</h2>
              <p>{error}</p>
            </div>
          ) : null}

          {!loading && !error && jobs.length === 0 ? (
            <div className="card empty-state">
              <h2>No projects yet</h2>
              <p>Start a fresh brief from the home studio and your active runs will show up here.</p>
            </div>
          ) : null}

          {!loading && !error && jobs.length > 0 ? (
            <div className="jobs-grid">
              {jobs.map((job) => (
                <RunCard job={job} key={job.job_id} />
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </StudioShell>
  );
}
