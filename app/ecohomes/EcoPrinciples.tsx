"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import earthConstructionIcon from "../../public/eco-homes-icons/1.png";
import climateDesignIcon from "../../public/eco-homes-icons/2.png";
import resourceManagementIcon from "../../public/eco-homes-icons/3.png";
import bespokeArchitectureIcon from "../../public/eco-homes-icons/4.png";

const principles = [
  {
    icon: earthConstructionIcon,
    title: "Earth-Based Construction",
    summary: "Natural, locally sourced materials, including Compressed Stabilised Earth Blocks (CSEB) where suitable.",
    detail: "Poetry Earth considers what a home is built from at the start of design. Where appropriate, we explore Compressed Stabilised Earth Blocks (CSEB), made by pressing a suitable soil mix with a stabiliser into masonry blocks. We consider local material availability, site conditions and how the walls will be exposed to weather before deciding where earth blocks are a good fit.",
  },
  {
    icon: climateDesignIcon,
    title: "Climate-Responsive Design",
    summary: "Daylight, shade and natural ventilation for thermal comfort.",
    detail: "We start by looking at how sun and breezes move across the site. Shaded verandas and overhangs can shelter openings from direct sun, while well-placed windows bring daylight deeper into rooms. Where the layout allows, openings on opposite sides give breezes a path through the home.",
  },
  {
    icon: resourceManagementIcon,
    title: "Responsible Resource Management",
    summary: "Planned provisions for solar energy and rainwater harvesting.",
    detail: "Planning for solar energy and rainwater harvesting early lets us consider roof space, service routes and where collected rainwater could be stored. This makes room for the systems in the design rather than treating them as afterthoughts. These are planned provisions, not a claim that the systems are already installed.",
  },
  {
    icon: bespokeArchitectureIcon,
    title: "Timeless, Bespoke Architecture",
    summary: "Personalised homes for modern living, designed to last.",
    detail: "Each home is shaped around its site and the people who will live there. We consider the way a family gathers, works and finds quiet, then use those routines to guide the layout and its connection to the outdoors. Natural materials and details chosen for everyday use give the home character without relying on passing trends.",
  },
];

function PrincipleTile({ icon, title, summary, detail }: (typeof principles)[number]) {
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogId = useId();
  const titleId = `${dialogId}-title`;

  return (
    <li>
      <button
        className="eco-principle__trigger"
        type="button"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={() => dialog.current?.showModal()}
      >
        <Image src={icon} alt="" width={188} height={188} sizes="(max-width: 720px) 144px, (width < 1400px) 164px, 188px" />
        <span className="eco-principle__title">{title}</span>
      </button>
      <dialog className="eco-principle-dialog" id={dialogId} ref={dialog} aria-labelledby={titleId}>
        <button type="button" className="eco-principle-dialog__close" aria-label="Close details" onClick={() => dialog.current?.close()}>
          &times;
        </button>
        <h3 id={titleId}>{title}</h3>
        <Image src={icon} alt="" width={296} height={296} sizes="(max-width: 520px) 232px, 296px" />
        <p className="eco-principle-dialog__summary"><strong>{summary}</strong></p>
        <p className="eco-principle-dialog__description">{detail}</p>
      </dialog>
    </li>
  );
}

export default function EcoPrinciples() {
  return <ul className="eco-principles">{principles.map((principle) => <PrincipleTile key={principle.title} {...principle} />)}</ul>;
}
