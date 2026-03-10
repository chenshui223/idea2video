"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

interface JobStatus {
  job_id: string;
  status: string;
  progress: number;
  result?: any;
  error?: string;
}

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params?.id as string;
  const [job, setJob] = useState<JobStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("请先登录");
        return;
      }
      const res = await fetch(`${apiBase}/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError(await res.text());
        return;
      }
      const data = await res.json();
      setJob(data);
      if (data.status !== "done" && data.status !== "failed") {
        timer = setTimeout(load, 4000);
      }
    };
    if (jobId) {
      load();
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [jobId]);

  return (
    <main className="page">
      <section className="hero">
        <h1>任务详情</h1>
        <p>查看实时进度与输出结果。</p>
      </section>

      <section className="card">
        {error && <p>{error}</p>}
        {!error && !job && <p>加载中...</p>}
        {job && (
          <>
            <p>任务ID: {job.job_id}</p>
            <p>状态: {job.status}</p>
            <p>进度: {job.progress}%</p>
            {job.error && <p>错误: {job.error}</p>}
            {job.result?.final_video && (
              <div>
                <p>输出视频:</p>
                <a
                  href={`${apiBase}/api/jobs/${job.job_id}/files/${job.result.final_video
                    .split(/[/\\\\]/)
                    .pop()}`}
                >
                  下载视频
                </a>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
