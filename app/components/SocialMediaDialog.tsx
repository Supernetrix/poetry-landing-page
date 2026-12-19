"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { SocialMedia } from "../lib/social";

export default function SocialMediaDialog({ media, onClose }: { media: SocialMedia; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [failed, setFailed] = useState(false);
  const isPost = media.kind === "instagram-post";
  const isYouTube = media.kind === "youtube";
  const isInstagram = isPost || media.kind === "instagram";
  const dimensions = isPost ? media.poster?.match(/-(\d+)x(\d+)\.[a-z]+(?:\?|$)/i) : null;
  const instagramRatio = dimensions && Number(dimensions[1]) > 0
    ? Math.min(1.25, Math.max(0.52, Number(dimensions[2]) / Number(dimensions[1])))
    : isPost ? 1 : 1.25;

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`social-media${isYouTube ? " social-media--youtube" : isInstagram ? " social-media--instagram" : media.portrait ? " social-media--portrait" : ""}`}
      style={isInstagram ? { "--instagram-media-ratio": instagramRatio } as CSSProperties : undefined}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}
    >
      <div className="social-media__panel">
        {isInstagram ? (
          <h2 id={titleId} className="sr-only">{media.title}</h2>
        ) : (
          <header className="social-media__header">
            <h2 id={titleId} className={isYouTube ? "sr-only" : undefined}>{media.title}</h2>
            <button type="button" onClick={onClose} aria-label="Close video">×</button>
          </header>
        )}
        <div className="social-media__player">
          {media.kind === "video" ? (
            <video src={media.src} controls autoPlay playsInline preload="metadata" poster={media.poster ?? undefined} onError={() => setFailed(true)}>
              Your browser cannot play this video.
            </video>
          ) : (
            <iframe
              src={media.src}
              title={media.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
        </div>
        {failed ? <p className="social-media__message" role="status">This {isPost ? "post" : "video"} could not be loaded. Please try again later.</p> : null}
        {media.href && !isInstagram ? (
          <a className={`social-media__source${isYouTube ? " social-media__youtube-source" : ""}`} href={media.href} target="_blank" rel="noopener noreferrer">
            Open on {media.kind === "youtube" ? "YouTube" : "Instagram"} <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
    </dialog>
  );
}
