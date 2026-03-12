import React from "react";

interface UploadStepProps {
  imageCount: number;
  videoCount: number;
  error?: string;
  onImagesChange: (files: File[]) => void;
  onVideosChange: (files: File[]) => void;
}

function toFiles(fileList: FileList | null) {
  return fileList ? Array.from(fileList) : [];
}

export function UploadStep({
  imageCount,
  videoCount,
  error,
  onImagesChange,
  onVideosChange,
}: UploadStepProps) {
  return (
    <section className="card wizard-step">
      <div className="wizard-step__header">
        <span className="tag">Step 2</span>
        <h2>Upload</h2>
        <p>Bring in the images and clips that should shape the first cut.</p>
      </div>

      <div className="wizard-upload-grid">
        <label className="wizard-upload-card" htmlFor="image-upload">
          <span className="wizard-upload-card__title">Images</span>
          <span className="wizard-upload-card__meta">PNG, JPG, WEBP. Use stills, product shots, and slides.</span>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => onImagesChange(toFiles(event.target.files))}
          />
        </label>

        <label className="wizard-upload-card" htmlFor="video-upload">
          <span className="wizard-upload-card__title">Videos</span>
          <span className="wizard-upload-card__meta">MP4 or MOV clips. Add rough footage, interviews, or scene cuts.</span>
          <input
            id="video-upload"
            type="file"
            accept="video/*"
            multiple
            onChange={(event) => onVideosChange(toFiles(event.target.files))}
          />
        </label>
      </div>

      <div className="wizard-stats" aria-label="Upload summary">
        <div className="wizard-stat">
          <strong>{imageCount}</strong>
          <span>images ready</span>
        </div>
        <div className="wizard-stat">
          <strong>{videoCount}</strong>
          <span>videos ready</span>
        </div>
      </div>

      {error ? (
        <p className="wizard-inline-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
