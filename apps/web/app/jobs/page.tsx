"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

interface JobItem {
  job_id: string;
  status: string;
  progress: number;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("请先登录");
        return;
      }
      const res = await fetch(`${apiBase}/api/jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError(await res.text());
        return;
      }
      const data = await res.json();
      setJobs(data.jobs || []);
    };
    load();
  }, []);

  return (
    <main className="page">
      <section className="hero">
        <h1>任务列表</h1>
        <p>查看视频生成任务的状态与进度。</p>
      </section>
      <section className="card">
        {error && <p>{error}</p>}
        {!error && jobs.length === 0 && <p>暂无任务</p>}
        <div className="grid">
          {jobs.map((job) => (
            <div className="card" key={job.job_id}>
              <h3>{job.job_id.slice(0, 8)}</h3>
              <p>状态: {job.status}</p>
              <p>进度: {job.progress}%</p>
              <Link href={`/jobs/${job.job_id}`}>查看详情</Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
