import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import verandaImage from "../../public/eco-homes-icons/veranda.png";
import { getEcoProjects } from "../lib/eco-projects";
import EnquiryForm from "../components/EnquiryForm";
import FooterSection from "../components/FooterSection";
import EcoPrinciples from "./EcoPrinciples";
import "./eco-homes.css";

export const metadata: Metadata = {
  title: "Eco Homes | Poetry Designs",
  description: "Thoughtfully designed homes in tune with nature.",
};

const approach = [
  ["ecohomes-approach-1.png", "Sunlit brickwork beside a timber doorway", "Materiality with purpose", "Durable, low-maintenance materials that age beautifully and respond well to the local climate."],
  ["eco-homes-approach-2.png", "Shaded veranda with stone columns overlooking a garden", "Comfort through climate design", "Generous shaded spaces encourage natural ventilation and open the home to the garden."],
];

function EcoActionArrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

export default async function EcoHomesRoute() {
  const projects = await getEcoProjects();
  return (
    <main className="eco-landing">
      <section className="eco-hero" aria-labelledby="eco-hero-title">
        <div className="eco-shell eco-hero__content">
          <h1 id="eco-hero-title">Homes with Character<br /> Crafted with Purpose</h1>
          <p>Your vision, brought to life by design<br /> and built with care</p>
          <Link href="#eco-collage-title" className="eco-action eco-landing__cta">
            Explore Our Projects <EcoActionArrow />
          </Link>
        </div>
        <div className="eco-hero__image">
          <Image src="/eco-homes-icons/PFH01_East%20View.png" alt="Architectural render of the east elevation of Kanakapura Farmhouse" fill sizes="100vw" preload />
        </div>
      </section>

      <div className="eco-shell eco-landing__body">
        <section className="eco-band eco-definition" aria-labelledby="eco-definition-title">
          <div className="eco-definition__visual">
            <Image
              className="eco-definition__image"
              src={verandaImage}
              alt="Shaded brick and timber veranda opening onto a garden"
              sizes="(max-width: 720px) calc(100vw - 36px), (max-width: 1400px) 42vw, 569px"
            />
          </div>
          <div className="eco-definition__content">
            <h2 id="eco-definition-title">What are Eco Homes?</h2>
            <p>Through Poetry Earth, we consider environmental impact from the first design decisions. We pair earth-based construction with climate-responsive design to create comfortable, contemporary homes built for everyday life.</p>
            <p className="eco-definition__subtitle">Designed for tomorrow.</p>
            <EcoPrinciples />
          </div>
        </section>
        <section className="eco-band">
          <div className="eco-band__heading eco-band__heading--approach">
            <h2>The Eco Homes approach</h2>
            <p>A site-driven process that makes each home more comfortable, efficient and enduring.</p>
          </div>
          <div className="eco-approach">
            {approach.map(([file, alt, title, description]) => (
              <article key={title}>
                <div className="eco-approach__image">
                  <Image src={`/eco-homes-icons/${file}`} alt={alt} fill sizes="(max-width: 720px) calc(100vw - 36px), (max-width: 1400px) 46vw, 628px" />
                </div>
                <h3>{title}</h3><p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="eco-collage" aria-labelledby="eco-collage-title">
          <header className="eco-collage__intro">
            <p className="eco-marker">Homes in progress</p>
            <h2 id="eco-collage-title">Our Eco Homes</h2>
            <p>
              A growing collection of thoughtfully<br />
              {" "}designed homes that are climate-responsive,<br />
              {" "}efficient and built for long-term living.
            </p>
            <EnquiryForm source="ecoHomes" buttonClassName="eco-action eco-landing__cta" trailingIcon={<EcoActionArrow />} />
          </header>
          {projects.map((project, index) => (
            <article key={project._id} id={index === 0 ? "eco-projects" : undefined} className="eco-collage__card">
              <Link href={`/ecohomes/${project.slug}`} className="eco-collage__image" style={{ aspectRatio: project.cover.aspectRatio }} aria-label={`View ${project.name}`}>
                <Image src={project.cover.src} alt={project.cover.alt} fill
                  sizes={(index + 1) % 4 === 0 ? "(max-width: 1320px) 92vw, 1280px" : "(max-width: 720px) 92vw, 48vw"} />
                <span className="eco-collage__label">{project.code || project.name}</span>
              </Link>
            </article>
          ))}
        </section>
      </div>
      <FooterSection />
    </main>
  );
}
