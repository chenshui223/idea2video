# Creative Future Studio Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the web app into a guided Future Studio experience for non-technical users while preserving the current job-creation pipeline and adding richer job metadata/status feedback where it improves the UI.

**Architecture:** Keep the existing Next.js App Router frontend and FastAPI backend, but split the frontend into small UI units with a single responsibility each. The home page becomes a client-side wizard that assembles the current multipart submission contract at launch time, while backend responses grow additively to expose summary and stage metadata without forcing a database migration.

**Tech Stack:** Next.js 14, React 18, TypeScript, CSS, FastAPI, SQLModel, pytest, Vitest, Testing Library

---

## File Structure

### Frontend files

- Modify: `apps/web/package.json`
  Purpose: add a frontend test script and test dependencies for TDD work.
- Create: `apps/web/vitest.config.ts`
  Purpose: configure Vitest with `jsdom` and project aliases.
- Create: `apps/web/vitest.setup.ts`
  Purpose: register Testing Library matchers and browser mocks used by page/component tests.
- Modify: `apps/web/app/layout.tsx`
  Purpose: keep metadata/fonts and provide the shared outer document frame for the Future Studio pages.
- Modify: `apps/web/app/globals.css`
  Purpose: define the Future Studio visual system, shared layout tokens, motion, and responsive rules.
- Create: `apps/web/app/lib/create-flow.ts`
  Purpose: hold wizard defaults, step definitions, field mapping helpers, and submission payload builders.
- Create: `apps/web/app/lib/job-presenters.ts`
  Purpose: map backend job/status payloads into UI copy, pills, stage labels, and summary cards.
- Create: `apps/web/app/lib/create-flow.test.ts`
  Purpose: unit tests for payload building and step validation.
- Create: `apps/web/app/lib/job-presenters.test.ts`
  Purpose: unit tests for status/stage presentation fallbacks.
- Create: `apps/web/app/components/studio-shell.tsx`
  Purpose: shared page shell with branded header/background scaffolding.
- Create: `apps/web/app/components/status-pill.tsx`
  Purpose: reusable status label component for jobs and detail views.
- Create: `apps/web/app/components/step-progress.tsx`
  Purpose: reusable progress indicator for the home wizard.
- Create: `apps/web/app/components/create/describe-step.tsx`
  Purpose: Step 1 UI for brief entry and visual-feel cues.
- Create: `apps/web/app/components/create/upload-step.tsx`
  Purpose: Step 2 UI for media upload and count feedback.
- Create: `apps/web/app/components/create/direct-step.tsx`
  Purpose: Step 3 UI for simplified directing controls.
- Create: `apps/web/app/components/create/professional-settings.tsx`
  Purpose: collapsed advanced settings panel holding low-level controls.
- Create: `apps/web/app/components/create/launch-step.tsx`
  Purpose: Step 4 UI for pre-submit summary and launch action.
- Create: `apps/web/app/components/jobs/run-card.tsx`
  Purpose: project/run card used on the jobs list.
- Create: `apps/web/app/components/jobs/job-stage-timeline.tsx`
  Purpose: timeline or stage strip for the detail page.
- Create: `apps/web/app/components/jobs/job-result-panel.tsx`
  Purpose: result, download, and error handling block for the detail page.
- Create: `apps/web/app/page.test.tsx`
  Purpose: integration-style tests for the wizard page.
- Create: `apps/web/app/login/page.test.tsx`
  Purpose: page tests for branded login behavior.
- Create: `apps/web/app/jobs/page.test.tsx`
  Purpose: page tests for job list states.
- Create: `apps/web/app/jobs/[id]/page.test.tsx`
  Purpose: page tests for job detail states.
- Modify: `apps/web/app/page.tsx`
  Purpose: replace the single dense form with the step-based wizard container.
- Modify: `apps/web/app/login/page.tsx`
  Purpose: redesign login into the branded entry page.
- Modify: `apps/web/app/jobs/page.tsx`
  Purpose: redesign jobs list into the Projects/Runs workspace.
- Modify: `apps/web/app/jobs/[id]/page.tsx`
  Purpose: redesign detail view into the result/progress center.

### Backend files

- Modify: `apps/backend/app/schemas.py`
  Purpose: extend job list/detail response models with optional summary, media counts, created time, and stage metadata.
- Modify: `apps/backend/app/api/job_routes.py`
  Purpose: derive additive metadata from existing job/input data and expose it in list/detail responses.
- Modify: `apps/backend/app/worker_tasks.py`
  Purpose: update in-flight jobs through richer stage labels and progress checkpoints.
- Modify: `apps/backend/app/pipeline/run.py`
  Purpose: optionally accept a stage/progress callback so worker updates line up with actual pipeline phases.
- Modify: `apps/backend/tests/test_integration.py`
  Purpose: prove the list/detail APIs still work and now expose additive metadata.
- Create: `apps/backend/tests/test_job_routes.py`
  Purpose: focused tests for list/detail presentation fields and stage fallback behavior.

## Chunk 1: Foundations And Shared Helpers

### Task 1: Add Frontend Test Harness

**Files:**
- Modify: `apps/web/package.json`
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/vitest.setup.ts`

- [ ] **Step 1: Add Vitest and Testing Library dependencies plus test scripts**

Edit `apps/web/package.json` to add:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "jsdom": "latest",
    "vitest": "latest"
  }
}
```

- [ ] **Step 2: Configure Vitest for Next app tests**

Create `apps/web/vitest.config.ts` with a `jsdom` environment, a setup file, and an alias for the app root:

```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 3: Register browser test helpers**

Create `apps/web/vitest.setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

Add `window.matchMedia`, `URL.createObjectURL`, and `localStorage` test shims here so page tests have a stable browser-like environment from the start.

- [ ] **Step 4: Install and smoke-test the harness**

Run: `cd apps/web && npm install && npm run test`

Expected: Vitest starts successfully and exits `0` with no tests found, or runs the first placeholder tests once they are added.

- [ ] **Step 5: Commit**

```bash
git add apps/web/package.json apps/web/package-lock.json apps/web/vitest.config.ts apps/web/vitest.setup.ts
git commit -m "test: add frontend vitest harness"
```

### Task 2: Add Shared Create-Flow Helpers With TDD

**Files:**
- Create: `apps/web/app/lib/create-flow.ts`
- Create: `apps/web/app/lib/create-flow.test.ts`

- [ ] **Step 1: Write failing tests for wizard validation and payload building**

Create `apps/web/app/lib/create-flow.test.ts` with cases for:

```ts
import { describe, expect, it } from "vitest";
import {
  buildJobConfig,
  buildSubmissionSummary,
  canAdvanceFromStep,
} from "./create-flow";

describe("canAdvanceFromStep", () => {
  it("blocks describe without a prompt", () => {
    expect(canAdvanceFromStep("describe", { prompt: "" })).toBe(false);
  });

  it("blocks upload without any media", () => {
    expect(canAdvanceFromStep("upload", { images: [], videos: [] })).toBe(false);
  });
});

describe("buildJobConfig", () => {
  it("maps simplified directing choices to backend config", () => {
    expect(
      buildJobConfig({
        prompt: "Launch a futuristic product teaser",
        visualFeel: "cinematic",
        pacing: "dynamic",
        subtitlesEnabled: true,
        brandEnabled: false,
      }).transition_mode
    ).toBe("random");
  });
});
```

- [ ] **Step 2: Run the unit tests and confirm they fail**

Run: `cd apps/web && npm run test -- app/lib/create-flow.test.ts`

Expected: FAIL because `create-flow.ts` does not exist yet.

- [ ] **Step 3: Implement the helper module**

Create `apps/web/app/lib/create-flow.ts` with:

- a typed wizard state shape
- step IDs (`describe`, `upload`, `direct`, `launch`)
- `canAdvanceFromStep`
- `buildJobConfig`
- `buildSubmissionSummary`

Keep field mappings aligned with the approved spec:

```ts
const pacingToTransitionMode = {
  calm: "fixed",
  balanced: "sequential",
  dynamic: "random",
} as const;
```

- [ ] **Step 4: Re-run the helper tests**

Run: `cd apps/web && npm run test -- app/lib/create-flow.test.ts`

Expected: PASS for all `create-flow` cases.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/lib/create-flow.ts apps/web/app/lib/create-flow.test.ts
git commit -m "feat: add create flow helpers"
```

### Task 3: Add Shared Job Presentation Helpers With TDD

**Files:**
- Create: `apps/web/app/lib/job-presenters.ts`
- Create: `apps/web/app/lib/job-presenters.test.ts`

- [ ] **Step 1: Write failing tests for status/stage presentation**

Create `apps/web/app/lib/job-presenters.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getJobStageLabel, summarizeJobBrief } from "./job-presenters";

describe("getJobStageLabel", () => {
  it("maps queued to a user-facing stage", () => {
    expect(getJobStageLabel({ status: "queued", progress: 0 })).toBe("Queued");
  });

  it("falls back from running to rendering when progress is high", () => {
    expect(getJobStageLabel({ status: "running", progress: 90 })).toBe("Rendering output");
  });
});

describe("summarizeJobBrief", () => {
  it("trims long prompts for card copy", () => {
    expect(
      summarizeJobBrief("A very long prompt that should be shortened for cards", 24)
    ).toMatch("A very long prompt");
  });
});
```

- [ ] **Step 2: Run the presentation tests and confirm they fail**

Run: `cd apps/web && npm run test -- app/lib/job-presenters.test.ts`

Expected: FAIL because `job-presenters.ts` does not exist yet.

- [ ] **Step 3: Implement the presenter helpers**

Create `apps/web/app/lib/job-presenters.ts` with:

- status-to-pill mapping
- stage label fallback logic
- summary trimming
- result/download helper predicates

Use one small function per concern so page components stay thin.

- [ ] **Step 4: Re-run the presentation tests**

Run: `cd apps/web && npm run test -- app/lib/job-presenters.test.ts`

Expected: PASS for all presenter cases.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/lib/job-presenters.ts apps/web/app/lib/job-presenters.test.ts
git commit -m "feat: add job presentation helpers"
```

## Chunk 2: Shared UI And Home Wizard

### Task 4: Establish The Future Studio Shell And Global Styles

**Files:**
- Create: `apps/web/app/components/studio-shell.tsx`
- Create: `apps/web/app/components/status-pill.tsx`
- Create: `apps/web/app/components/step-progress.tsx`
- Modify: `apps/web/app/layout.tsx`
- Modify: `apps/web/app/globals.css`

- [ ] **Step 1: Write a failing shell test**

Create `apps/web/app/page.test.tsx` with a minimal shell assertion so the build has a red test before the shell exists:

```ts
it("renders the studio shell headline frame", () => {
  render(<StudioShell eyebrow="Future Studio" title="Test" />);
  expect(screen.getByText("Future Studio")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the shell test and confirm it fails**

Run: `cd apps/web && npm run test -- app/page.test.tsx`

Expected: FAIL because `StudioShell` has not been implemented yet.

- [ ] **Step 3: Implement the shared shell and visual tokens**

Create `studio-shell.tsx`, `status-pill.tsx`, and `step-progress.tsx`, then update `app/globals.css` to include:

- Future Studio color tokens
- glass card surfaces
- branded page background layers
- step layout rules
- form/input/button states
- motion for step transitions and status changes
- mobile breakpoints for stacked layouts

Keep component responsibilities narrow:

- `StudioShell` handles page framing
- `StatusPill` handles status color + label
- `StepProgress` handles wizard navigation display

- [ ] **Step 4: Re-run the shell test and a production build**

Run: `cd apps/web && npm run test -- app/page.test.tsx`

Expected: PASS

Run: `cd apps/web && npm run build`

Expected: Next build succeeds with exit code `0`.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/components/studio-shell.tsx apps/web/app/components/status-pill.tsx apps/web/app/components/step-progress.tsx apps/web/app/layout.tsx apps/web/app/globals.css apps/web/app/page.test.tsx
git commit -m "feat: add future studio shell"
```

### Task 5: Rebuild The Home Page As A Four-Step Wizard

**Files:**
- Modify: `apps/web/app/page.tsx`
- Create: `apps/web/app/components/create/describe-step.tsx`
- Create: `apps/web/app/components/create/upload-step.tsx`
- Create: `apps/web/app/components/create/direct-step.tsx`
- Create: `apps/web/app/components/create/professional-settings.tsx`
- Create: `apps/web/app/components/create/launch-step.tsx`
- Modify: `apps/web/app/page.test.tsx`

- [ ] **Step 1: Write failing page tests for the wizard flow**

Extend `apps/web/app/page.test.tsx` with cases for:

```ts
it("shows describe as the first step", () => {
  render(<HomePage />);
  expect(screen.getByText("Describe")).toBeInTheDocument();
});

it("does not allow advancing past upload without media", async () => {
  render(<HomePage />);
  await user.click(screen.getByRole("button", { name: /continue/i }));
  await user.click(screen.getByRole("button", { name: /continue/i }));
  expect(screen.getByText(/upload at least one/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the wizard tests and confirm they fail**

Run: `cd apps/web && npm run test -- app/page.test.tsx`

Expected: FAIL because the old single-form page does not render the step flow.

- [ ] **Step 3: Implement the wizard container and step components**

Update `apps/web/app/page.tsx` to:

- keep all flow state in one client component
- use `create-flow.ts` helpers for validation and summary building
- switch between four focused steps
- hide low-level settings inside `ProfessionalSettings`
- assemble `FormData` only on the launch step submit
- preserve current auth redirect-to-login behavior

Implement the step components so each only renders its own inputs and callbacks.

- [ ] **Step 4: Re-run wizard tests and add a build check**

Run: `cd apps/web && npm run test -- app/page.test.tsx`

Expected: PASS

Run: `cd apps/web && npm run build`

Expected: PASS with the new wizard page compiled.

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/page.tsx apps/web/app/components/create/describe-step.tsx apps/web/app/components/create/upload-step.tsx apps/web/app/components/create/direct-step.tsx apps/web/app/components/create/professional-settings.tsx apps/web/app/components/create/launch-step.tsx apps/web/app/page.test.tsx
git commit -m "feat: add guided creation wizard"
```

## Chunk 3: Login, Jobs List, And Detail Pages

### Task 6: Redesign The Login Page As A Branded Entry Point

**Files:**
- Modify: `apps/web/app/login/page.tsx`
- Modify: `apps/web/app/login/page.test.tsx`

- [ ] **Step 1: Write failing login page tests**

Create `apps/web/app/login/page.test.tsx` covering:

```ts
it("shows branded positioning copy next to the login form", () => {
  render(<LoginPage />);
  expect(screen.getByText(/from idea to directed video/i)).toBeInTheDocument();
});

it("renders login errors inline", async () => {
  vi.spyOn(global, "fetch").mockResolvedValue(
    new Response("Invalid credentials", { status: 401 })
  );
  render(<LoginPage />);
  await user.type(screen.getByLabelText(/email/i), "admin@example.com");
  await user.type(screen.getByLabelText(/password/i), "wrong-pass");
  await user.click(screen.getByRole("button", { name: /log in|登录/i }));
  expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the login page tests and confirm they fail**

Run: `cd apps/web && npm run test -- app/login/page.test.tsx`

Expected: FAIL because the current login page only renders a basic form.

- [ ] **Step 3: Implement the branded login layout**

Update `apps/web/app/login/page.tsx` to:

- render narrative copy plus login card in the shared shell
- keep the existing login POST shape
- surface auth failures near the form submit area
- preserve the redirect to `/` after success

- [ ] **Step 4: Re-run login tests and build**

Run: `cd apps/web && npm run test -- app/login/page.test.tsx`

Expected: PASS

Run: `cd apps/web && npm run build`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/login/page.tsx apps/web/app/login/page.test.tsx
git commit -m "feat: redesign branded login page"
```

### Task 7: Redesign The Jobs List Into A Project Workspace

**Files:**
- Modify: `apps/web/app/jobs/page.tsx`
- Create: `apps/web/app/components/jobs/run-card.tsx`
- Modify: `apps/web/app/jobs/page.test.tsx`

- [ ] **Step 1: Write failing tests for job list states**

Create `apps/web/app/jobs/page.test.tsx` with cases for:

```ts
it("renders an empty-state message when no jobs exist", () => {
  vi.spyOn(global, "fetch").mockResolvedValue(
    new Response(JSON.stringify({ jobs: [] }), { status: 200 })
  );
  render(<JobsPage />);
  expect(screen.getByText(/no projects yet|暂无任务/i)).toBeInTheDocument();
});

it("renders run cards with summary, status, and progress", () => {
  vi.spyOn(global, "fetch").mockResolvedValue(
    new Response(
      JSON.stringify({
        jobs: [
          {
            job_id: "job-12345678",
            status: "rendering",
            progress: 84,
            summary: "Launch a futuristic product teaser",
            stage: "rendering",
          },
        ],
      }),
      { status: 200 }
    )
  );
  render(<JobsPage />);
  expect(screen.getByText(/launch a futuristic product teaser/i)).toBeInTheDocument();
  expect(screen.getByText(/84%/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the jobs page tests and confirm they fail**

Run: `cd apps/web && npm run test -- app/jobs/page.test.tsx`

Expected: FAIL because the current page lacks the new empty state and run-card structure.

- [ ] **Step 3: Implement the project workspace list**

Update `apps/web/app/jobs/page.tsx` and add `run-card.tsx` to:

- fetch jobs once on mount
- show a branded header
- render loading, error, empty, and populated states distinctly
- use `job-presenters.ts` helpers for summary and status copy
- continue linking each item to `/jobs/[id]`

- [ ] **Step 4: Re-run jobs page tests and build**

Run: `cd apps/web && npm run test -- app/jobs/page.test.tsx`

Expected: PASS

Run: `cd apps/web && npm run build`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/jobs/page.tsx apps/web/app/components/jobs/run-card.tsx apps/web/app/jobs/page.test.tsx
git commit -m "feat: redesign jobs workspace"
```

### Task 8: Redesign Job Detail Into A Result And Progress Center

**Files:**
- Modify: `apps/web/app/jobs/[id]/page.tsx`
- Create: `apps/web/app/components/jobs/job-stage-timeline.tsx`
- Create: `apps/web/app/components/jobs/job-result-panel.tsx`
- Modify: `apps/web/app/jobs/[id]/page.test.tsx`

- [ ] **Step 1: Write failing tests for detail states**

Create `apps/web/app/jobs/[id]/page.test.tsx` with cases for:

```ts
it("shows a stage label and progress state while a run is active", () => {
  vi.spyOn(global, "fetch").mockResolvedValue(
    new Response(
      JSON.stringify({
        job_id: "job-123",
        status: "rendering",
        stage: "rendering",
        progress: 90,
      }),
      { status: 200 }
    )
  );
  render(<JobDetailPage />);
  expect(screen.getByText(/rendering output/i)).toBeInTheDocument();
});

it("renders the download link when final_video exists", () => {
  vi.spyOn(global, "fetch").mockResolvedValue(
    new Response(
      JSON.stringify({
        job_id: "job-123",
        status: "done",
        progress: 100,
        result: { final_video: "/tmp/final_video.mp4" },
      }),
      { status: 200 }
    )
  );
  render(<JobDetailPage />);
  expect(screen.getByRole("link", { name: /download|下载/i })).toBeInTheDocument();
});

it("renders a dedicated error panel when the job failed", () => {
  vi.spyOn(global, "fetch").mockResolvedValue(
    new Response(
      JSON.stringify({
        job_id: "job-123",
        status: "failed",
        progress: 100,
        error: "ffmpeg exited with code 1",
      }),
      { status: 200 }
    )
  );
  render(<JobDetailPage />);
  expect(screen.getByText(/ffmpeg exited with code 1/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the detail page tests and confirm they fail**

Run: `cd apps/web && npm run test -- app/jobs/[id]/page.test.tsx`

Expected: FAIL because the current page only renders plain paragraphs.

- [ ] **Step 3: Implement the detail status center**

Update `apps/web/app/jobs/[id]/page.tsx` and add the timeline/result components so the page:

- polls until terminal states
- renders status, progress, and stage narrative
- isolates errors from normal result content
- exposes download actions when `final_video` exists
- falls back cleanly when additive metadata is absent

- [ ] **Step 4: Re-run detail tests and build**

Run: `cd apps/web && npm run test -- app/jobs/[id]/page.test.tsx`

Expected: PASS

Run: `cd apps/web && npm run build`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/jobs/[id]/page.tsx apps/web/app/components/jobs/job-stage-timeline.tsx apps/web/app/components/jobs/job-result-panel.tsx apps/web/app/jobs/[id]/page.test.tsx
git commit -m "feat: redesign job detail page"
```

## Chunk 4: Additive Backend Metadata And Stage Updates

### Task 9: Extend Job APIs With Additive Metadata

**Files:**
- Modify: `apps/backend/app/schemas.py`
- Modify: `apps/backend/app/api/job_routes.py`
- Create: `apps/backend/tests/test_job_routes.py`
- Modify: `apps/backend/tests/test_integration.py`

- [ ] **Step 1: Write failing backend tests for response enrichment**

Create `apps/backend/tests/test_job_routes.py` with focused API tests such as:

```python
import json

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


class DummyQueue:
    def enqueue(self, *args, **kwargs):
        return None


def login_headers(client: TestClient) -> dict[str, str]:
    response = client.post(
        "/api/auth/login",
        json={"email": settings.admin_email, "password": settings.admin_password},
    )
    token = response.json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_list_jobs_includes_summary_and_media_counts(monkeypatch):
    monkeypatch.setattr("app.api.job_routes._queue", lambda: DummyQueue())
    client = TestClient(app)
    headers = login_headers(client)
    client.post(
        "/api/jobs",
        data={"config": json.dumps({"user_prompt": "Launch product teaser"})},
        headers=headers,
    )
    response = client.get("/api/jobs", headers=headers)
    assert response.status_code == 200
    job = response.json()["jobs"][0]
    assert "summary" in job
    assert "media_counts" in job

def test_get_job_includes_stage_and_created_at(monkeypatch):
    monkeypatch.setattr("app.api.job_routes._queue", lambda: DummyQueue())
    client = TestClient(app)
    headers = login_headers(client)
    create = client.post(
        "/api/jobs",
        data={"config": json.dumps({"user_prompt": "Launch product teaser"})},
        headers=headers,
    )
    job_id = create.json()["job_id"]
    response = client.get(f"/api/jobs/{job_id}", headers=headers)
    assert response.status_code == 200
    payload = response.json()
    assert payload["stage"] in {"queued", "analyzing", "composing", "rendering", "completed", "failed"}
    assert payload["created_at"]
```

Update `test_integration.py` to assert additive fields are present but do not break the old contract.

- [ ] **Step 2: Run the backend route tests and confirm they fail**

Run: `cd apps/backend && pytest tests/test_job_routes.py tests/test_integration.py -q`

Expected: FAIL because the current schemas/routes do not return the extra metadata.

- [ ] **Step 3: Implement additive response fields**

Update `apps/backend/app/schemas.py` to add optional fields like:

```python
class JobMediaCounts(BaseModel):
    images: int
    videos: int

class JobListItem(BaseModel):
    job_id: str
    status: str
    progress: int
    summary: Optional[str] = None
    media_counts: Optional[JobMediaCounts] = None
    created_at: Optional[datetime] = None
    stage: Optional[str] = None
```

Update `apps/backend/app/api/job_routes.py` to parse `job.input_json`, derive:

- `summary` from `config.user_prompt`
- `media_counts` from saved images/videos arrays
- `created_at`
- `stage` from current status/progress fallback rules

Do this without changing the database schema.

- [ ] **Step 4: Re-run backend tests**

Run: `cd apps/backend && pytest tests/test_job_routes.py tests/test_integration.py -q`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/backend/app/schemas.py apps/backend/app/api/job_routes.py apps/backend/tests/test_job_routes.py apps/backend/tests/test_integration.py
git commit -m "feat: add job response metadata"
```

### Task 10: Add Richer In-Flight Stage Updates

**Files:**
- Modify: `apps/backend/app/worker_tasks.py`
- Modify: `apps/backend/app/pipeline/run.py`
- Modify: `apps/backend/tests/test_job_routes.py`

- [ ] **Step 1: Write failing tests for stage progression**

Add tests that prove non-terminal jobs can surface richer stages, for example by patching the pipeline callback path:

```python
from sqlmodel import Session

from app.db import engine
from app.jobs import create_job, get_job
from app.worker_tasks import process_job


def test_process_job_updates_stage_progress(monkeypatch):
    observed_statuses = []
    real_update_job = __import__("app.worker_tasks", fromlist=["update_job"]).update_job

    def fake_run_pipeline(job_id, input_data, storage, logger, report_stage):
        report_stage("analyzing", 20)
        report_stage("composing", 55)
        report_stage("rendering", 90)
        return {"final_video": "out.mp4"}

    def tracking_update_job(session, job, **updates):
        observed_statuses.append(updates.get("status"))
        return real_update_job(session, job, **updates)

    monkeypatch.setattr("app.worker_tasks.run_pipeline", fake_run_pipeline)
    monkeypatch.setattr("app.worker_tasks.update_job", tracking_update_job)

    with Session(engine) as session:
        job = create_job(session, user_id=None, input_data={"config": {"user_prompt": "x"}})
        process_job(job.id)
        refreshed = get_job(session, job.id)

    assert observed_statuses[:3] == ["running", "analyzing", "composing"]
    assert "rendering" in observed_statuses
    assert refreshed.status == "done"
    assert refreshed.progress == 100
```

Patch `update_job` with a tracking wrapper so the test proves `analyzing`, `composing`, and `rendering` are written before the terminal `done` state.

- [ ] **Step 2: Run the stage tests and confirm they fail**

Run: `cd apps/backend && pytest tests/test_job_routes.py -q`

Expected: FAIL because `run_pipeline` does not accept/report stages yet.

- [ ] **Step 3: Implement stage reporting**

Update `apps/backend/app/pipeline/run.py` to accept an optional callback:

```python
def run_pipeline(job_id, input_data, storage, logger, report_stage=lambda stage, progress: None):
    report_stage("analyzing", 15)
    ...
    report_stage("composing", 55)
    ...
    report_stage("rendering", 90)
```

Update `apps/backend/app/worker_tasks.py` so `process_job` passes a callback that calls `update_job(session, job, status=stage, progress=progress, error=None)` before the final `done` or `failed` write.

- [ ] **Step 4: Re-run backend stage tests and the full backend suite**

Run: `cd apps/backend && pytest tests/test_job_routes.py tests/test_integration.py tests/test_job_state.py tests/test_config.py tests/test_vision_parse.py -q`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/backend/app/worker_tasks.py apps/backend/app/pipeline/run.py apps/backend/tests/test_job_routes.py
git commit -m "feat: add staged job progress updates"
```

## Chunk 5: Final Verification And Cleanup

### Task 11: Verify The Full Future Studio Flow

**Files:**
- No new files expected
- Revisit any files touched in Tasks 1-10 only if verification fails

- [ ] **Step 1: Run the frontend test suite**

Run: `cd apps/web && npm run test`

Expected: PASS for all Vitest suites.

- [ ] **Step 2: Run the frontend production build**

Run: `cd apps/web && npm run build`

Expected: PASS with no type or route build failures.

- [ ] **Step 3: Run the backend test suite**

Run: `cd apps/backend && pytest -q`

Expected: PASS for the full backend suite.

- [ ] **Step 4: Do a manual smoke walkthrough**

Run the frontend and backend locally, then verify:

- login success and auth error states
- wizard step validation
- upload counts update correctly
- launch submits and redirects
- jobs list shows empty/loading/populated states
- detail page shows running, failed, and done states

Record any regressions before merging.

- [ ] **Step 5: Commit any final fixes**

```bash
git status
git add apps/web apps/backend
git commit -m "fix: polish future studio flow"
```
