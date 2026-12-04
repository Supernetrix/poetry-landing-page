"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { EcoImage } from "../lib/eco-projects";

export default function EcoProjectGallery({ images }: { images: (EcoImage & { _key: string })[] }) {
  const [selected, setSelected] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  if (!images.length) return null;
  const index = Math.min(selected, images.length - 1);
  const active = images[index];
  const hasMultiple = images.length > 1;
  const move = (step: number) => setSelected((current) => (Math.min(current, images.length - 1) + step + images.length) % images.length);
  const count = `${String(index + 1).padStart(2, "0")} / ${String(images.length).padStart(2, "0")}`;
  const caption = [active.caption, active.kind === "render" ? "Architectural visualisation" : null].filter(Boolean).join(" \u00b7 ");
  const thumbnailStart = index - (index % 3);
  const thumbnails = images.slice(thumbnailStart, thumbnailStart + 3);

  return (
    <section className="eco-section" aria-labelledby="eco-gallery-title">
      <header className="eco-gallery__header">
        <h2 id="eco-gallery-title">Project Gallery</h2>
        {hasMultiple && (
          <div className="eco-gallery__controls">
            <button type="button" onClick={() => move(-1)} aria-label="Previous gallery image">&larr;</button>
            <button type="button" onClick={() => move(1)} aria-label="Next gallery image">&rarr;</button>
          </div>
        )}
        <p>Explore the spaces, materials and details that shape the home.</p>
      </header>
      <figure>
        <div className="eco-gallery__main">
          <div className="eco-gallery__track" style={{ transform: `translateX(-${index * 100}%)` }} aria-hidden="true">
            {images.map((item) => (
              <div key={item._key} className="eco-gallery__slide">
                <Image src={item.src} alt="" fill sizes="(max-width: 1320px) 94vw, 1280px" style={{ objectPosition: item.position }} />
              </div>
            ))}
          </div>
          <button ref={openButton} className="eco-gallery__open" type="button" aria-haspopup="dialog" aria-label={`Open full-size image: ${active.alt}`} onClick={() => viewer.current?.showModal()} />
          <span className="eco-gallery__count" aria-live="polite" aria-atomic="true">{count}</span>
        </div>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      {hasMultiple && (
        <div className="eco-gallery__thumbs">
          {thumbnails.map((item, offset) => {
            const position = thumbnailStart + offset;
            return (
              <button key={item._key} type="button" onClick={() => {
                setSelected(position);
                openButton.current?.focus({ preventScroll: true });
              }} aria-label={`View image ${position + 1}: ${item.alt}`} aria-current={position === index ? "true" : undefined}>
                <Image src={item.src} alt="" fill sizes="(max-width: 1320px) 30vw, 414px" style={{ objectPosition: item.position }} />
              </button>
            );
          })}
        </div>
      )}
      <dialog ref={viewer} className="eco-gallery-viewer" aria-label="Full-size project images" onKeyDown={(event) => {
        if (!hasMultiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}>
        <button className="eco-gallery-viewer__close" type="button" aria-label="Close image viewer" onClick={() => viewer.current?.close()}>&#10005;</button>
        <figure>
          <div className="eco-gallery-viewer__image">
            <Image src={active.src} alt={active.alt} fill sizes="100vw" />
            {hasMultiple && (
              <>
                <button className="eco-gallery__arrow eco-gallery__arrow--previous" type="button" onClick={() => move(-1)} aria-label="Previous full-size image">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </button>
                <button className="eco-gallery__arrow eco-gallery__arrow--next" type="button" onClick={() => move(1)} aria-label="Next full-size image">
                  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
          </div>
          <figcaption aria-live="polite" aria-atomic="true">{count}{caption && ` \u00b7 ${caption}`}</figcaption>
        </figure>
      </dialog>
    </section>
  );
}
