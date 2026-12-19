"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { EnquiryFields, EnquirySubmit } from "./EnquiryFields";
import "./FloorPlanRequest.css";

export default function EnquiryForm({ source, buttonClassName, label = "Enquire", trailingIcon }: {
  source: "homepage" | "footer" | "ecoHomes" | "services";
  buttonClassName: string;
  label?: string;
  trailingIcon?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const titleId = `${dialogId}-title`;
  const isEcoHomes = source === "ecoHomes";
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
        body: JSON.stringify({ ...Object.fromEntries(data), source }),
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
    <>
      <button type="button" className={buttonClassName} aria-haspopup="dialog" aria-controls={dialogId} onClick={() => dialog.current?.showModal()}>
        {label} {trailingIcon ?? (isEcoHomes && <span aria-hidden="true">&rarr;</span>)}
      </button>
      <dialog id={dialogId} ref={dialog} className="floor-plan-dialog" aria-labelledby={titleId} onClose={() => {
        if (state === "done" || state === "preview") setState("idle");
        setError("");
      }}>
        <button type="button" className="floor-plan-dialog__close" aria-label="Close enquiry" onClick={() => dialog.current?.close()}>&times;</button>
        <h2 id={titleId} className="floor-plan-dialog__title">{isEcoHomes ? "Enquire about Eco Homes" : "Enquire about your project"}</h2>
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
    </>
  );
}
