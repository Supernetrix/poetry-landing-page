import { cache } from "react";
import { defineQuery } from "next-sanity";
import type { SanityImageSource } from "@sanity/image-url";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";

type EcoImageSource = SanityImageSource & {
  alt?: string;
  caption?: string;
  kind?: "render" | "photo";
  hotspot?: { x: number; y: number };
};

export type EcoImage = {
  src: string;
  alt: string;
  caption?: string;
  kind?: "render" | "photo";
  position?: string;
};

type Feature<T> = { title: string; description: string; image: T };
type EcoProject<T> = {
  _id: string;
  name: string;
  code: string;
  slug: string;
  location?: string;
  status?: "upcoming" | "ongoing" | "completed";
  intro?: string;
  cover: T;
  hero?: T;
  specs?: {
    dimensions?: string;
    plotArea?: number;
    builtUpArea?: number;
    bhk?: number;
    orientation?: string;
    solar?: string;
    startDate?: string;
    endDate?: string;
  };
  designHighlights?: (Feature<T> & { _key: string })[];
  story?: Feature<T>;
  gallery?: (T & { _key: string })[];
  tourUrl?: string;
};

type EcoListingCover = EcoImage & { aspectRatio?: number };
export type EcoListing = Pick<EcoProject<EcoListingCover>, "_id" | "name" | "code" | "slug" | "location" | "status" | "cover">;
export type EcoDetail = EcoProject<EcoImage>;

const ECO_LIST_QUERY = defineQuery(
  `*[_type == "ecoProject" && defined(slug.current) && defined(cover.asset)] | order(order asc, name asc, _id asc){
    _id, name, code, "slug": slug.current, location, status,
    cover{asset, alt, "aspectRatio": asset->metadata.dimensions.aspectRatio}
  }`
);
const ECO_DETAIL_QUERY = defineQuery(
  `*[_type == "ecoProject" && slug.current == $slug && defined(cover.asset)][0]{
    _id, name, code, "slug": slug.current, location, status, intro, cover, hero, specs,
    designHighlights[]{_key, title, description, image},
    story{title, description, image},
    gallery[defined(asset)]{_key, asset, crop, hotspot, alt, kind, caption},
    tourUrl
  }`
);

const published = client.withConfig({ useCdn: false, perspective: "published" });
const fetchOptions = { next: { revalidate: 60 } };

function image(source: EcoImageSource, fallbackAlt: string, width = 1800): EcoImage {
  return {
    src: urlFor(source).width(width).fit("max").auto("format").url(),
    alt: source.alt || fallbackAlt,
    caption: source.caption,
    kind: source.kind,
    position: source.hotspot
      ? `${source.hotspot.x * 100}% ${source.hotspot.y * 100}%`
      : undefined,
  };
}

function hasImage(source?: EcoImageSource | null): source is EcoImageSource {
  return Boolean(source && "asset" in Object(source) && (source as { asset?: unknown }).asset);
}

export const ecoStatus = { upcoming: "Upcoming", ongoing: "Under construction", completed: "Completed" };

export const getEcoProjects = cache(async (): Promise<EcoListing[]> => {
  const projects = await published.fetch<EcoProject<EcoImageSource & { aspectRatio?: number }>[]>(ECO_LIST_QUERY, {}, fetchOptions);
  return projects.map(({ _id, name, code, slug, location, status, cover }) => ({
    _id, name, code, slug, location, status,
    cover: { ...image(cover, name, 1250), aspectRatio: cover.aspectRatio || undefined },
  }));
});

export const getEcoProject = cache(async (slug: string): Promise<EcoDetail | null> => {
  const project = await published.fetch<EcoProject<EcoImageSource> | null>(ECO_DETAIL_QUERY, { slug }, fetchOptions);
  if (!project) return null;
  const { cover, hero, designHighlights, story, gallery, ...fields } = project;
  return {
    ...fields,
    cover: image(cover, project.name),
    hero: hasImage(hero) ? image(hero, project.name, 2100) : undefined,
    designHighlights: designHighlights?.filter((item) => hasImage(item.image)).map((item) => ({
      ...item, image: image(item.image, item.title, 900),
    })),
    story: story && hasImage(story.image) ? { ...story, image: image(story.image, story.title, 1400) } : undefined,
    gallery: gallery?.map((item) => ({ ...image(item, project.name), _key: item._key })),
  };
});
