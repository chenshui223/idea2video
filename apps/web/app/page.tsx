"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export default function HomePage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("cinematic, professional");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [transitions, setTransitions] = useState(true);
  const [transitionMode, setTransitionMode] = useState("random");
  const [transitionDuration, setTransitionDuration] = useState(1.0);
  const [subtitleStyle, setSubtitleStyle] = useState("outline_white");
  const [businessCardUrl, setBusinessCardUrl] = useState("");
  const [businessCardDuration, setBusinessCardDuration] = useState(3);
  const [logoOpening, setLogoOpening] = useState(true);
  const [logoDuration, setLogoDuration] = useState(3);
  const [autoTrim, setAutoTrim] = useState(false);
  const [autoTrimDuration, setAutoTrimDuration] = useState(6.0);
  const [videoDuration, setVideoDuration] = useState(8);
  const [maxDuration, setMaxDuration] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const form = event.currentTarget;
    const images = (form.elements.namedItem("images") as HTMLInputElement).files;
    const videos = (form.elements.namedItem("videos") as HTMLInputElement).files;

    const config = {
      user_prompt: prompt,
      style,
      negative_prompt: negativePrompt || null,
      transitions,
      transition_mode: transitionMode,
      transition_duration: Number(transitionDuration),
      subtitle_style: subtitleStyle,
      business_card_url: businessCardUrl || null,
      business_card_duration: Number(businessCardDuration),
      logo_opening: logoOpening,
      logo_duration: Number(logoDuration),
      auto_trim: autoTrim,
      auto_trim_duration: Number(autoTrimDuration),
      video_generation_duration: Number(videoDuration),
      max_total_duration: Number(maxDuration),
      enable_vision_analysis: true,
      logo_detection: true,
    };

    const body = new FormData();
    body.append("config", JSON.stringify(config));
    if (images) {
      Array.from(images).forEach((file) => body.append("images", file));
    }
    if (videos) {
      Array.from(videos).forEach((file) => body.append("videos", file));
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      router.push("/login");
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/jobs`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }
      const data = await res.json();
      router.push(`/jobs/${data.job_id}`);
    } catch (err: any) {
      setError(err?.message || "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="hero">
        <div className="toolbar">
          <span className="tag">Mixed Media Pipeline</span>
          <span className="tag">Async Jobs</span>
          <span className="tag">FFmpeg Worker</span>
        </div>
        <h1>Idea2Video Studio</h1>
        <p>
          Upload images and videos, tune the scene settings, and launch a full pipeline that builds a branded final cut.
        </p>
      </section>

      <form className="grid" onSubmit={onSubmit}>
        <section className="card">
          <h3>Creative Direction</h3>
          <label>核心文案</label>
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} required />

          <label>风格提示词</label>
          <input value={style} onChange={(e) => setStyle(e.target.value)} />

          <label>负面提示词</label>
          <input value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} />
        </section>

        <section className="card">
          <h3>素材上传</h3>
          <label>图片</label>
          <input name="images" type="file" accept="image/*" multiple />

          <label>视频</label>
          <input name="videos" type="file" accept="video/*" multiple />
        </section>

        <section className="card">
          <h3>镜头节奏</h3>
          <label>单镜头时长 (秒)</label>
          <input type="number" value={videoDuration} onChange={(e) => setVideoDuration(Number(e.target.value))} />

          <label>总时长上限 (秒)</label>
          <input type="number" value={maxDuration} onChange={(e) => setMaxDuration(Number(e.target.value))} />

          <label>自动裁剪视频</label>
          <select value={autoTrim ? "yes" : "no"} onChange={(e) => setAutoTrim(e.target.value === "yes")}>
            <option value="yes">启用</option>
            <option value="no">关闭</option>
          </select>

          <label>裁剪保留时长 (秒)</label>
          <input type="number" value={autoTrimDuration} onChange={(e) => setAutoTrimDuration(Number(e.target.value))} />
        </section>

        <section className="card">
          <h3>转场与字幕</h3>
          <label>启用转场</label>
          <select value={transitions ? "yes" : "no"} onChange={(e) => setTransitions(e.target.value === "yes")}>
            <option value="yes">启用</option>
            <option value="no">关闭</option>
          </select>

          <label>转场模式</label>
          <select value={transitionMode} onChange={(e) => setTransitionMode(e.target.value)}>
            <option value="random">随机</option>
            <option value="fixed">固定淡入淡出</option>
            <option value="sequential">顺序</option>
          </select>

          <label>转场时长 (秒)</label>
          <input type="number" step="0.1" value={transitionDuration} onChange={(e) => setTransitionDuration(Number(e.target.value))} />

          <label>字幕样式</label>
          <select value={subtitleStyle} onChange={(e) => setSubtitleStyle(e.target.value)}>
            <option value="outline_white">描边白字</option>
            <option value="black_bg_white">黑底白字</option>
          </select>
        </section>

        <section className="card">
          <h3>品牌元素</h3>
          <label>Logo 开场</label>
          <select value={logoOpening ? "yes" : "no"} onChange={(e) => setLogoOpening(e.target.value === "yes")}>
            <option value="yes">启用</option>
            <option value="no">关闭</option>
          </select>

          <label>Logo 展示时长 (秒)</label>
          <input type="number" value={logoDuration} onChange={(e) => setLogoDuration(Number(e.target.value))} />

          <label>企业名片图片 URL</label>
          <input value={businessCardUrl} onChange={(e) => setBusinessCardUrl(e.target.value)} />

          <label>名片展示时长 (秒)</label>
          <input type="number" value={businessCardDuration} onChange={(e) => setBusinessCardDuration(Number(e.target.value))} />
        </section>

        <section className="card">
          <h3>提交</h3>
          <p>{error ? `错误: ${error}` : "创建任务后可在任务列表中查看进度。"}</p>
          <div className="toolbar">
            <button type="submit" disabled={loading}>
              {loading ? "提交中..." : "一键生成"}
            </button>
            <button type="button" className="secondary" onClick={() => router.push("/jobs")}>
              查看任务
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}
