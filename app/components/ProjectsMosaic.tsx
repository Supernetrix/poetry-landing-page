import Image from "next/image";
import Link from "next/link";
import type { SanityImageSource } from "@sanity/image-url";
import { urlFor } from "@/sanity/lib/image";
import "./ProjectsMosaic.css";

export type MosaicProject = {
  _id: string;
  name: string;
  slug?: string;
  location?: string;
  year?: string;
  scale?: string;
  image?: SanityImageSource;
};

const PATTERNS = [
  { name: "offset", count: 7, wide: [3, 5], columnSize: "17vw" },
  { name: "stacked", count: 6, wide: [4], columnSize: "23vw" },
] as const;

function groupProjects(projects: MosaicProject[]) {
  const groups: { items: MosaicProject[]; pattern: (typeof PATTERNS)[number]; full: boolean }[] = [];
  for (let start = 0; start < projects.length;) {
    const pattern = PATTERNS[groups.length % PATTERNS.length];
    const items = projects.slice(start, start + pattern.count);
    groups.push({ items, pattern, full: items.length === pattern.count });
    start += items.length;
  }
  return groups;
}

function imageUrl(source?: SanityImageSource): string | null {
  if (!source) return null;
  try {
    const url = urlFor(source).width(1600).auto("format").url();
    return typeof url === "string" && url.length > 0 ? url : null;
  } catch {
    return null;
  }
}

function overlay(project: MosaicProject): { primary: string; secondary: string } {
  const primary = project.scale
    ? `Plot: ${project.scale}`
    : project.name;
  const secondary = [project.location, project.year].filter(Boolean).join("  ·  ");
  return { primary, secondary };
}

function ProjectTile({ project, corner, sizes }: {
  project: MosaicProject;
  corner: "tl" | "bl" | "br";
  sizes: string;
}) {
  const src = imageUrl(project.image);
  const meta = overlay(project);
  const cardClass = `projects-mosaic__card projects-mosaic__card--${corner}`;
  const body = (
    <>
      {src ? (
        <Image src={src} alt={project.name} fill sizes={sizes} className="projects-mosaic__img" />
      ) : (
        <div className="projects-mosaic__ph" />
      )}
      <div className="projects-mosaic__meta">
        <span>{meta.primary}</span>
        {meta.secondary ? <span>{meta.secondary}</span> : null}
      </div>
    </>
  );

  return project.slug ? (
    <Link href={`/projects/${project.slug}`} className={cardClass}>
      {body}
    </Link>
  ) : (
    <article className={cardClass}>{body}</article>
  );
}

export default function ProjectsMosaic({ projects }: { projects: MosaicProject[] }) {
  const groups = groupProjects(projects);

  return (
    <section className="projects-mosaic" aria-label="Projects">
      <h1 className="projects-mosaic__title">Projects</h1>

      {projects.length === 0 ? (
        <p className="projects-mosaic__empty">No projects published yet.</p>
      ) : (
        <div className="projects-mosaic__grid">
          {groups.map(({ items, pattern, full }) => (
            <div
              key={items[0]._id}
              className={`projects-mosaic__group projects-mosaic__group--${full ? pattern.name : "partial"}`}
            >
              {items.map((project, index) => {
                const corner = index === 0 || index === 2 || index === 4 ? "tl" : index === 3 ? "br" : "bl";
                const desktopSize = full
                  ? (pattern.wide.some((slot) => slot === index) ? "45vw" : pattern.columnSize)
                  : items.length === 1 ? "100vw" : "50vw";
                const mobileSize = !full && items.length % 2 === 1 && index === items.length - 1 ? "100vw" : "50vw";
                const sizes = `(max-width: 720px) ${mobileSize}, ${desktopSize}`;

                return <ProjectTile key={project._id} project={project} corner={corner} sizes={sizes} />;
              })}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
