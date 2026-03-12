# Creative Future Studio Design

Date: 2026-03-12
Project: `xiaosulu_python_web`
Scope: `apps/web`
Status: Draft approved in conversation, pending final user review

## Summary

Redesign the current web app from a parameter-heavy admin-style interface into a guided, creative, non-technical "AI director" experience. The product should feel like a premium future-facing studio while remaining practical to ship. The main UX shift is from a single dense form to a step-based creation flow, with advanced controls hidden by default and surfaced only when needed.

## Context

Current state:

- The web app is a small Next.js 14 App Router frontend with pages for login, home, jobs list, and job detail.
- The current home page is a large single-screen form exposing many low-level generation controls.
- The existing visual language already uses a dark neon palette, but the product still reads as an internal tool or operations panel.
- The target audience for this redesign is primarily non-technical users rather than internal operators.

## Goals

- Make the product feel more creative and distinctive without turning it into a fragile concept piece.
- Reduce cognitive load for first-time users.
- Reframe the experience from "submit an async job" to "direct a video."
- Unify login, creation, and tracking pages into one product identity.
- Preserve or improve usability on desktop and mobile.
- Allow both frontend and backend changes when they materially improve the result.

## Non-Goals

- Do not rebuild the entire system architecture.
- Do not replace the current submission contract unless there is a clear product win.
- Do not expose more controls than today.
- Do not optimize for internal power users as the primary experience.

## Design Direction

Primary visual direction:

- "Future Studio" mood
- Cool blue glass treatment
- Premium AI director framing
- Clear, readable structure over flashy spectacle

Explicit decisions from brainstorming:

- Prioritize both creativity and shippability.
- Optimize primarily for non-technical users.
- Use the "AI inspiration director desk" tone, but anchor it in the calmer Future Studio visual direction.
- Convert the home page into a guided multi-step flow.
- Hide most advanced controls by default.
- Redesign login, jobs list, and job detail as part of the same experience.
- Allow coordinated frontend and backend adjustments if they improve the product meaningfully.

## Experience Architecture

### Primary journey

1. User lands on a branded login or home experience.
2. User describes the intended video in natural language.
3. User uploads source media.
4. User selects a small set of understandable directing choices.
5. User reviews a generated summary of the planned output.
6. User launches the job and transitions into a project tracking view.
7. User monitors progress and retrieves the generated result.

### Navigation model

The app should read as a small creative suite rather than disconnected utility pages:

- Login is the branded entry point.
- Home is the creation workspace.
- Jobs list is the project/run overview.
- Job detail is the output and progress center.

Shared visual and structural elements should make these pages feel connected:

- consistent page shell
- consistent typography and action hierarchy
- consistent card materials and spacing
- consistent state presentation for loading, success, and failure

## Page Designs

### Login

Intent:

- Present the product as a creative AI tool from the first screen.

Structure:

- Brand narrative area with headline and short positioning copy
- Focused login card
- Minimal distractions and a direct path into creation

Behavior:

- Keep login mechanics simple
- Preserve current auth flow unless backend changes are required
- Display auth errors in plain language near the form

### Home: Step-Based Creation Flow

Intent:

- Replace the current dense form with a structured directing flow.

Top-level structure:

- Hero/header framing the tool as an AI director workspace
- Visible step progress indicator
- One active step at a time
- Persistent summary or subtle progress context where useful

#### Step 1: Describe

Purpose:

- Capture the user's creative intent before exposing operational detail.

Content:

- Main brief input
- Optional quick style cues or preset tags
- Language framed around outcome and mood, not prompts and parameters

Examples of copy direction:

- "What should this video make people feel?"
- "Describe the message, mood, or product moment."

#### Step 2: Upload

Purpose:

- Let users provide source material without competing settings.

Content:

- Drag-and-drop image/video upload areas
- Uploaded item counts and lightweight previews if practical
- File type and quantity guidance

Behavior:

- Validate missing uploads before the user can proceed
- Show clear completion feedback

#### Step 3: Direct

Purpose:

- Give users a small number of understandable controls that shape the output.

Primary visible controls:

- overall visual feel
- pacing choice
- subtitle on/off
- brand presence on/off

Advanced controls:

- grouped under a collapsed "Professional settings" panel
- not required to complete the primary flow

Advanced settings include:

- negative prompt
- transition duration
- trim duration
- logo duration
- business card duration
- max duration
- low-level subtitle style values
- other current fine-grained timing controls that non-technical users do not need by default

#### Step 4: Launch

Purpose:

- Confirm what will be generated before submission.

Content:

- summary of the brief
- uploaded media counts
- selected directing choices
- output duration summary
- brand treatment summary if enabled

Primary action:

- replace generic "generate" language with a more product-specific action such as "Generate first cut" or "Start directing this video"

Behavior:

- Submit the full job payload only at this stage
- Redirect directly into the relevant job detail page after success

### Jobs List

Intent:

- Present ongoing and completed jobs as projects or runs, not log rows.

Structure:

- Overview header
- Status-aware cards for each run
- Prominent empty state when no jobs exist

Each run card should display:

- concise ID or human-friendly title treatment
- short brief summary derived from the original input when available
- status
- progress
- creation time if available
- current pipeline stage when available
- direct navigation to detail view

### Job Detail

Intent:

- Serve as the result and progress command center.

Structure:

- headline and task identity
- primary status block
- stage/progress area
- error area when relevant
- result/download area when complete

Preferred progress storytelling:

- queued
- analyzing media
- composing structure
- rendering output
- completed

Fallback behavior:

- If backend only provides coarse `status` and `progress`, map those into clearer user-facing labels without requiring a backend rewrite.

## Current Field Mapping

This redesign keeps the existing capability surface but changes how it is presented.

### Step 1: Describe

- `user_prompt` -> primary creative brief textarea
- `style` -> simplified visual-feel selector or assisted text input
- `negative_prompt` -> hidden under professional settings

### Step 2: Upload

- `images` -> image uploader
- `videos` -> video uploader

### Step 3: Direct

- `video_generation_duration` -> simple duration or pacing choice
- `transitions` -> plain-language transition toggle
- `transition_mode` -> simplified transition style choice
- `transition_duration` -> professional settings
- `subtitle_style` -> visible as simple subtitle on/off and optional style choice only if needed
- `auto_trim` -> simple source-cleanup toggle if retained
- `auto_trim_duration` -> professional settings
- `logo_opening` -> part of brand presence
- `logo_duration` -> professional settings
- `business_card_url` -> brand presence detail shown only when enabled
- `business_card_duration` -> professional settings
- `max_total_duration` -> professional settings or summarized output cap

### Submission-only behavior

- `enable_vision_analysis` remains enabled by default unless product requirements change
- `logo_detection` remains enabled by default unless product requirements change

## Validation Rules

Minimum flow validation expected in the redesign:

- Step 1 requires a non-empty creative brief.
- Step 2 requires at least one uploaded image or video before proceeding.
- Step 3 requires only the default directing choices, not professional settings.
- Step 4 performs final pre-submit validation and clearly explains any missing prerequisite.

## Content and Interaction Principles

### Language

Rewrite system-facing labels into user-facing creative language.

Examples:

- "style prompt" becomes "visual feel" or similar
- "transition mode" becomes understandable pacing/transition choices
- logo and business card controls sit under a "brand presence" concept

### Control layering

- Keep the primary path minimal.
- Hide complexity until it is intentionally requested.
- Do not remove current capabilities unless they are redundant or clearly harmful.

### State design

Each major state must feel intentional:

- empty
- loading
- submitting
- running
- failed
- completed

Error messages should appear near the relevant step or section, not as disconnected page-level text whenever avoidable.

### Motion

Motion should support comprehension:

- step transitions
- card reveals
- loading/progress state shifts
- hover and focus feedback

Avoid decorative motion that competes with form completion.

## Technical Design

### Frontend structure

Keep the existing Next.js App Router foundation. Refactor the current pages into smaller units with clear boundaries.

Recommended units:

- app shell / shared page frame
- step flow container
- step progress indicator
- describe step
- upload step
- direct step
- launch step
- professional settings panel
- jobs run card
- job status summary
- result/download section

Each unit should have one clear responsibility and be understandable without reading unrelated page logic.

### Submission model

Frontend step state should remain local until final submission. The final submit should assemble the existing `config` plus uploaded files contract so the redesign can ship without a mandatory backend rewrite.

### Optional backend enhancements

Backend changes are allowed but should be additive where possible.

Recommended enhancements:

- expose a task summary field for list/detail display
- expose media counts if convenient
- expose finer-grained stage/status information for richer progress storytelling

If these are unavailable, the frontend must still function against the current response shape.

### Compatibility strategy

Ship with graceful degradation:

- old API shape: still works with simpler labels and states
- enhanced API shape: unlocks richer run cards and detail progress storytelling

## Error Handling

The design must cover at least these cases:

- user is not logged in
- submission attempted without media
- backend rejects request
- job fetch fails
- job enters failed state
- completed job has no downloadable output

Handling expectations:

- explain the issue in plain language
- place the error near the relevant workflow step or content block
- preserve enough underlying information for debugging when useful

## Testing and Verification Expectations

Implementation planning should include verification for:

- complete create flow from login through submission
- jobs list rendering for empty, loading, errored, running, failed, and completed states
- job detail rendering for loading, running, failed, and completed states
- responsive behavior for mobile and desktop
- compatibility with the current backend contract
- compatibility with optional enhanced task metadata if implemented

## Scope Boundaries for Planning

This spec is focused enough for a single implementation plan:

- It covers one web frontend redesign initiative.
- Backend work is limited to optional supportive enhancements for the same UX.
- It does not introduce separate subsystems such as billing, analytics, or collaboration.

## Open Planning Notes

- The implementation plan should decide whether to persist partially completed step data across refreshes.
- The implementation plan should decide the exact component split and naming based on the existing code layout.
- The implementation plan should define the concrete visual tokens, copy, and state mapping tables.
