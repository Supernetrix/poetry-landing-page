"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { EnquiryFields, EnquirySubmit } from "./EnquiryFields";
import "./FloorPlanRequest.css";

export default function FloorPlanRequest({
  projectId, projectName, collection, inline = false, label = "Request Floor Plan", showDownloadIcon = false,
  triggerClassName = "floor-plan-request__open",
}: {
  projectId: string;
  projectName: string;
  collection: "project" | "ecoProject";
  inline?: boolean;
  label?: string;
  showDownloadIcon?: boolean;
  triggerClassName?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [state, setState] = useState<"idle" | "sending" | "done" | "preview">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    setError("");
    setState("sending");
    try {
      const response = await fetch("/api/floor-plan-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), projectId, collection }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The request could not be sent. Please try again.");
      setState(result.preview ? "preview" : "done");
    } catch (cause) {
      setState("idle");
      setError(cause instanceof Error ? cause.message : "The request could not be sent. Please try again.");
    }
  }

  return (
    <div className={inline ? "floor-plan-request" : "floor-plan-request floor-plan-request--standalone"}>
      <button type="button" className={triggerClassName} aria-haspopup="dialog" aria-label={`${label} for ${projectName}`} onClick={() => {
        if (state !== "sending") {
          setState("idle");
          setError("");
        }
        dialog.current?.showModal();
      }}>
        {label}
        {showDownloadIcon && (
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" />
          </svg>
        )}
      </button>
      <dialog className="floor-plan-dialog" ref={dialog} aria-labelledby={titleId}>
        <button type="button" className="floor-plan-dialog__close" aria-label="Close enquiry" onClick={() => dialog.current?.close()}>&times;</button>
        <h2 id={titleId} className="floor-plan-dialog__title">Request the floor plan</h2>
        <p className="floor-plan-dialog__intro">Share a few details and we&rsquo;ll follow up about the floor plan for <strong>{projectName}</strong>.</p>
        {state === "done" || state === "preview" ? (
          <p role="status">{state === "preview"
            ? "Preview complete. No email was sent."
            : "Thanks. The Poetry Designs team will contact you about this floor plan."}</p>
        ) : (
          <form onSubmit={submit} aria-busy={state === "sending"}>
            <EnquiryFields />
            <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
            {error && <p role="alert">{error}</p>}
            <EnquirySubmit label="Send request" sending={state === "sending"} />
          </form>
        )}
      </dialog>
    </div>
  );
}
