import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import leafIcon from "../../public/eco-homes-icons/leaf.png";
import sunIcon from "../../public/eco-homes-icons/sun.png";
import treeIcon from "../../public/eco-homes-icons/tree.png";
import verandaImage from "../../public/eco-homes-icons/veranda.png";
import waterIcon from "../../public/eco-homes-icons/water.png";
import { getEcoProjects } from "../lib/eco-projects";
import { EcoEnquiryButton, EcoEnquiryDialog } from "./EcoEnquiry";
import "./eco-homes.css";

export const metadata: Metadata = {
  title: "Eco Homes | Poetry Designs",
  description: "Thoughtfully designed homes in tune with nature.",
};

const principles = [
  [leafIcon, "Natural, durable materials"],
  [sunIcon, "Daylight and shade"],
  [waterIcon, "Water and energy use"],
  [treeIcon, "Connected to the garden"],
] as const;
const approach = [
  ["ecohomes-approach-1.png", "Sunlit brickwork beside a timber doorway", "Materiality with purpose", "Durable, low-maintenance materials that age beautifully and respond well to the local climate."],
  ["eco-homes-approach-2.png", "Shaded veranda with stone columns overlooking a garden", "Comfort through climate design", "Generous shaded spaces encourage natural ventilation and open the home to the garden."],
];

function Wordmark() {
  return <Link href="/" className="eco-wordmark" aria-label="Poetry Designs home">Poetry<br />Designs</Link>;
}

export default async function EcoHomesRoute() {
  const projects = await getEcoProjects();
  return (
    <main className="eco-landing">
      <section className="eco-hero" aria-labelledby="eco-hero-title">
        <div className="eco-shell eco-hero__content">
          <p className="eco-marker">Eco Homes</p>
          <h1 id="eco-hero-title">Thoughtfully designed<br className="eco-hero__break" /> homes in tune with nature.</h1>
          <p>Comfortable, efficient and responsible homes<br className="eco-hero__break" /> for a better tomorrow.</p>
          <EcoEnquiryButton label="Enquire about Eco Homes" />
        </div>
        <div className="eco-hero__image">
          <Image src="/eco-homes-icons/eco-homes-hero.png" alt="Brick Eco Home with a curved balcony and arched windows" fill sizes="100vw" preload />
        </div>
      </section>

      <div className="eco-shell eco-landing__body">
        <section className="eco-band eco-definition" aria-labelledby="eco-definition-title">
          <Image
            className="eco-definition__image"
            src={verandaImage}
            alt="Shaded brick and timber veranda opening onto a garden"
            sizes="(max-width: 720px) calc(100vw - 36px), (max-width: 1400px) 42vw, 569px"
          />
          <div className="eco-definition__content">
            <h2 id="eco-definition-title">What are Eco Homes?</h2>
            <p>
              Eco Homes are designed for the local climate and landscape.{" "}
              <br className="eco-definition__break" />
              Shaded verandas make space for outdoor living,{" "}
              <br className="eco-definition__break" />
              while daylight and breezes flow indoors.
              <strong>Comfort in every season.</strong>
            </p>
            <ul className="eco-principles">
              {principles.map(([icon, label]) => (
                <li key={label}>
                  <Image src={icon} alt="" width={104} height={104} sizes="(max-width: 720px) 64px, (max-width: 1000px) 78px, 104px" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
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
            <p>A growing collection of thoughtfully designed homes that are climate-responsive, efficient and built for long-term living.</p>
            <EcoEnquiryButton label="Enquire" />
          </header>
          {projects.map((project, index) => (
            <article key={project._id} id={index === 0 ? "eco-projects" : undefined} className="eco-collage__card">
              <Link href={`/ecohomes/${project.slug}`} className="eco-collage__image" aria-label={`View ${project.name}`}>
                <Image src={project.cover.src} alt={project.cover.alt} fill
                  sizes={index === 3 ? "(max-width: 1320px) 92vw, 1280px" : "(max-width: 720px) 92vw, 48vw"}
                  style={{ objectPosition: project.cover.position }} />
                <span className="eco-collage__label">{project.code || project.name}</span>
              </Link>
            </article>
          ))}
        </section>
        <footer className="eco-footer"><Wordmark /><span>Perfection in Details</span></footer>
      </div>
      <EcoEnquiryDialog />
    </main>
  );
}
