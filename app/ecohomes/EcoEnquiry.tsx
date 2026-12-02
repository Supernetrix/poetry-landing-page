"use client";

import { useRef, useState, type FormEvent } from "react";
import { EnquiryFields, EnquirySubmit } from "../components/EnquiryFields";
import "../components/FloorPlanRequest.css";

const dialogId = "eco-enquiry-dialog";

export function EcoEnquiryButton({ label }: { label: string }) {
  return (
    <button type="button" className="eco-action" aria-haspopup="dialog" aria-controls={dialogId} onClick={() => {
      const dialog = document.getElementById(dialogId);
      if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
    }}>
      {label} <span aria-hidden="true">&rarr;</span>
    </button>
  );
}

export function EcoEnquiryDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "done" | "preview">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const data = new FormData(event.currentTarget);
    setError("");
    setState("sending");
    try {
      const response = await fetch("/api/eco-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "The enquiry could not be sent. Please try again.");
        setState("idle");
        return;
      }
      setState(result.preview ? "preview" : "done");
    } catch {
      setError("The enquiry could not be sent. Please try again.");
      setState("idle");
    }
  }

  return (
    <dialog id={dialogId} ref={dialog} className="floor-plan-dialog" aria-labelledby="eco-enquiry-title" onClose={() => {
      if (state === "done" || state === "preview") setState("idle");
      setError("");
    }}>
      <button type="button" className="floor-plan-dialog__close" aria-label="Close enquiry" onClick={() => dialog.current?.close()}>&times;</button>
      <h2 id="eco-enquiry-title" className="floor-plan-dialog__title">Enquire about Eco Homes</h2>
      <p className="floor-plan-dialog__intro">Share a few details and we&rsquo;ll be in touch.</p>
      {state === "done" || state === "preview" ? (
        <p role="status">{state === "preview" ? "Preview complete. No email was sent." : "Thanks for your enquiry. The Poetry Designs team will be in touch."}</p>
      ) : (
        <form onSubmit={submit} aria-busy={state === "sending"}>
          <EnquiryFields showMessage />
          <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
          {error && <p role="alert">{error}</p>}
          <EnquirySubmit label="Send enquiry" sending={state === "sending"} />
        </form>
      )}
    </dialog>
  );
}
