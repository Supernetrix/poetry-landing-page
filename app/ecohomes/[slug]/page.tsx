import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import EcoProjectGallery from "../../components/EcoProjectGallery";
import FloorPlanRequest from "../../components/FloorPlanRequest";
import { ecoStatus, getEcoProject, getEcoProjects, type EcoImage } from "../../lib/eco-projects";
import { getYouTubeId } from "../../lib/social";
import "../eco-homes.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getEcoProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} | Eco Homes | Poetry Designs`,
    description: project.intro || `Explore ${project.name}, an Eco Home by Poetry Designs.`,
  };
}

function ProjectImage({ image, size, hero = false }: { image: EcoImage; size: string; hero?: boolean }) {
  return (
    <figure>
      <div className={hero ? "eco-detail__hero" : "eco-detail__photo"}>
        <Image src={image.src} alt={image.alt} fill sizes={size} preload={hero} style={{ objectPosition: image.position }} />
      </div>
      {image.kind === "render" && <figcaption className={hero ? "sr-only" : undefined}>Architectural visualisation</figcaption>}
    </figure>
  );
}

const area = (value?: number) => value === undefined ? undefined : `${value.toLocaleString("en-IN")} sq ft`;

export default async function EcoProjectPage({ params }: Props) {
  const { slug } = await params;
  const [project, listing] = await Promise.all([getEcoProject(slug), getEcoProjects()]);
  if (!project) notFound();

  const index = listing.findIndex((item) => item.slug === slug);
  const previous = index > 0 ? listing[index - 1] : null;
  const next = index >= 0 ? listing[index + 1] : null;
  const { specs, story } = project;
  const code = project.code?.trim();
  const heading = code && code.toLowerCase() !== project.name.trim().toLowerCase()
    ? `${code} \u00b7 ${project.name}`
    : project.name;
  const facts = [
    ["Plot", area(specs?.plotArea)], ["Dim.", specs?.dimensions], ["Built-up area", area(specs?.builtUpArea)],
    ["BHK", specs?.bhk], ["Face", specs?.orientation], ["Solar", specs?.solar],
    ["Start", specs?.startDate], ["End", specs?.endDate], ["Location", project.location],
  ].filter(([, value]) => value !== undefined && value !== null && value !== "");
  const tour = project.tourUrl ? getYouTubeId(project.tourUrl) : null;

  return (
    <main className="eco-detail-screen">
      <div className="eco-page eco-detail">
        <Link className="eco-action" href="/ecohomes#eco-collage-title"><span aria-hidden="true">&larr;</span> Back to Eco Homes</Link>
        <header className="eco-detail__heading">
          <div className="eco-detail__title">
            <h1>{heading}</h1>
            {project.status && <p>{project.status === "ongoing" ? "Ongoing" : ecoStatus[project.status]}</p>}
          </div>
          {project.intro && <p className="eco-detail__intro">{project.intro}</p>}
        </header>
        <ProjectImage image={project.hero ?? project.cover} size="(max-width: 1320px) 94vw, 1280px" hero />
        <div className="eco-detail__facts">
          {facts.length > 0 && (
            <dl>{facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}</dl>
          )}
          <FloorPlanRequest projectId={project._id} projectName={project.name} collection="ecoProject" label="Download Floor Plans" showDownloadIcon inline />
        </div>
        {Boolean(project.designHighlights?.length) && (
          <section className="eco-section" aria-labelledby="eco-highlights">
            <h2 id="eco-highlights">Design Highlights</h2>
            <div className="eco-highlights">
              {project.designHighlights?.map((item) => (
                <article key={item._key}>
                  <div className="eco-highlight__image">
                    <Image src={item.image.src} alt={item.image.alt} fill sizes="215px" style={{ objectPosition: item.image.position }} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </section>
        )}
        {story && (
          <section className="eco-section eco-story" aria-label="Architecture and Living">
            <ProjectImage image={story.image} size="(max-width: 720px) 94vw, 60vw" />
            <div>
              <p className="eco-eyebrow">Architecture &amp; Living</p>
              <h2>{story.title}</h2>
              <p>{story.description}</p>
            </div>
          </section>
        )}
        <EcoProjectGallery images={project.gallery ?? []} />
        {tour && (
          <section className="eco-section eco-tour-section" aria-labelledby="eco-tour-title">
            <h2 id="eco-tour-title">Home Tour</h2>
            <p>Experience the architecture, spatial planning and relationship to nature.</p>
            <iframe
              className="eco-tour" src={`https://www.youtube-nocookie.com/embed/${tour}`}
              title={`${project.name} home tour`} loading="lazy" allowFullScreen
            />
          </section>
        )}
        <nav className="eco-project-nav" aria-label="Eco project navigation">
          {previous && (
            <Link href={`/ecohomes/${previous.slug}`} className="eco-project-nav__previous">
              <span>&larr; Previous project</span><strong>{previous.name}</strong>
            </Link>
          )}
          <Link href="/ecohomes#eco-collage-title" className="eco-project-nav__all"><span aria-hidden="true" className="eco-project-nav__grid"><i /><i /><i /><i /></span>All Eco Homes</Link>
          {next && (
            <Link href={`/ecohomes/${next.slug}`} className="eco-project-nav__next">
              <span>Next project &rarr;</span><strong>{next.name}</strong>
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
