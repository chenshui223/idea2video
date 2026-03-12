"use client";

import React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { StatusPill } from "../components/status-pill";
import { StudioShell } from "../components/studio-shell";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

function getErrorMessage(body: string) {
  try {
    const payload = JSON.parse(body);
    if (payload && typeof payload === "object" && typeof payload.detail === "string") {
      return payload.detail;
    }
  } catch {
    // Fall back to the raw response body when it is not JSON.
  }

  return body;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(getErrorMessage(text));
      }
      const data = await res.json();
      localStorage.setItem("token", data.token);
      router.push("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudioShell
      eyebrow="Future Studio"
      title="From idea to directed video."
      description="Sign in to move from creative brief to production-ready runs inside one calm studio workspace."
      meta={<StatusPill label="Secure entry" tone="active" />}
    >
      <div className="auth-layout">
        <section className="card auth-story">
          <span className="tag">Creative control</span>
          <h2>Enter the studio and keep the flow focused.</h2>
          <p>
            Future Studio keeps login simple so the experience starts with creative direction, not operational clutter.
          </p>

          <div className="auth-story__points">
            <div className="wizard-note">
              <strong>Brief-first workflow</strong>
              <p>Shape the idea, upload your footage, direct the output, and track the cut from one product surface.</p>
            </div>
            <div className="wizard-note">
              <strong>Clear run visibility</strong>
              <p>Check active jobs, progress, and final results without leaving the studio identity behind.</p>
            </div>
          </div>
        </section>

        <form className="card auth-card" onSubmit={submit}>
          <div className="auth-card__header">
            <span className="tag">Login</span>
            <h2>Continue to your workspace</h2>
            <p>Use your existing account to reach the directing flow and project runs.</p>
          </div>

          <div className="auth-card__fields">
            <div>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-card__actions">
            {error ? (
              <p className="wizard-inline-error" role="alert">
                {error}
              </p>
            ) : (
              <p className="auth-card__hint">Authentication errors show up here in plain language if credentials are rejected.</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </div>
        </form>
      </div>
    </StudioShell>
  );
}
