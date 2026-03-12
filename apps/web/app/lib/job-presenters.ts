type JobStage = "queued" | "analyzing" | "composing" | "rendering" | "completed" | "failed";
type JobStatus = "queued" | "running" | "done" | "failed" | string;

interface JobPresentationInput {
  status: JobStatus;
  progress: number;
  stage?: string | null;
}

type JobStatusTone = "neutral" | "active" | "success" | "danger";

const stageLabels: Record<JobStage, string> = {
  queued: "Queued",
  analyzing: "Analyzing media",
  composing: "Composing structure",
  rendering: "Rendering output",
  completed: "Completed",
  failed: "Failed",
};

export function getJobStageLabel(job: JobPresentationInput) {
  if (job.stage && job.stage in stageLabels) {
    return stageLabels[job.stage as JobStage];
  }

  if (job.status === "queued") {
    return stageLabels.queued;
  }

  if (job.status === "failed") {
    return stageLabels.failed;
  }

  if (job.status === "done") {
    return stageLabels.completed;
  }

  if (job.progress >= 80) {
    return stageLabels.rendering;
  }

  if (job.progress >= 35) {
    return stageLabels.composing;
  }

  return stageLabels.analyzing;
}

export function getJobStatusTone(status: JobStatus): JobStatusTone {
  if (status === "done") {
    return "success";
  }

  if (status === "failed") {
    return "danger";
  }

  if (status === "running" || status === "analyzing" || status === "composing" || status === "rendering") {
    return "active";
  }

  return "neutral";
}

export function summarizeJobBrief(brief: string | null | undefined, maxLength = 48) {
  const trimmed = brief?.trim();
  if (!trimmed) {
    return "No creative brief yet";
  }

  if (trimmed.length <= maxLength) {
    return trimmed;
  }

  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`;
}

export function getDownloadFilename(path: string | null | undefined) {
  if (!path) {
    return null;
  }

  return path.split(/[/\\]/).pop() ?? null;
}
