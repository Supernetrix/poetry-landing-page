import { defineArrayMember, defineField, defineType } from "sanity";

const alt = defineField({
  name: "alt", title: "Alt text", type: "string",
  validation: (rule) => rule.required(),
});
const imageKind = defineField({
  name: "kind", title: "Image type", type: "string",
  initialValue: "render",
  options: { list: [{ title: "Architectural visualisation", value: "render" }, { title: "Photograph", value: "photo" }] },
  validation: (rule) => rule.required(),
});

export const ecoProject = defineType({
  name: "ecoProject",
  title: "Eco Project",
  type: "document",
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "specs", title: "Specifications" },
    { name: "highlights", title: "Design Highlights" },
    { name: "story", title: "Architecture & Living" },
    { name: "media", title: "Gallery & Tour" },
  ],
  fields: [
    defineField({ name: "name", title: "Public name", type: "string", group: "overview", validation: (rule) => rule.required() }),
    defineField({ name: "code", title: "Project code", type: "string", group: "overview", validation: (rule) => rule.required() }),
    defineField({
      name: "slug", title: "URL slug", type: "slug", group: "overview", options: { source: "code" },
      validation: (rule) => rule.required().custom((value) =>
        !value?.current || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.current)
          ? true : "Use lowercase letters, numbers and hyphens."
      ),
    }),
    defineField({ name: "order", title: "Display order", type: "number", group: "overview", initialValue: 0, validation: (rule) => rule.required().integer().min(0) }),
    defineField({ name: "location", title: "Location", type: "string", group: "overview", description: "Public town or neighbourhood only." }),
    defineField({
      name: "status", title: "Construction status", type: "string", group: "overview",
      options: { list: [{ title: "Upcoming", value: "upcoming" }, { title: "Ongoing", value: "ongoing" }, { title: "Completed", value: "completed" }] },
    }),
    defineField({ name: "intro", title: "Project introduction", type: "text", rows: 3, group: "overview" }),
    defineField({ name: "cover", title: "Collage cover", type: "image", group: "overview", options: { hotspot: true }, fields: [alt, imageKind], validation: (rule) => rule.required().assetRequired() }),
    defineField({ name: "hero", title: "Detail hero", type: "image", group: "overview", options: { hotspot: true }, fields: [alt, imageKind], description: "Uses the collage cover when left empty." }),
    defineField({
      name: "specs", title: "Specifications", type: "object", group: "specs",
      description: "Enter confirmed figures only. Blank fields are hidden on the website.",
      fields: [
        defineField({ name: "dimensions", title: "Plot dimensions (include units)", type: "string" }),
        defineField({ name: "plotArea", title: "Plot area (sq ft)", type: "number", validation: (rule) => rule.positive() }),
        defineField({ name: "builtUpArea", title: "Built-up area (sq ft)", type: "number", validation: (rule) => rule.positive() }),
        defineField({ name: "bhk", title: "BHK", type: "number", validation: (rule) => rule.integer().min(1) }),
        defineField({ name: "orientation", title: "Orientation", type: "string" }),
        defineField({ name: "solar", title: "Solar", type: "string" }),
        defineField({ name: "startDate", title: "Start (e.g. July 2026)", type: "string" }),
        defineField({ name: "endDate", title: "End (e.g. December 2027)", type: "string" }),
      ],
    }),
    defineField({
      name: "designHighlights", title: "Design Highlights", type: "array", group: "highlights",
      validation: (rule) => rule.required().min(1),
      of: [defineArrayMember({
        name: "designHighlight", title: "Design Highlight", type: "object",
        fields: [
          defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
          defineField({ name: "description", title: "Description", type: "text", rows: 3, validation: (rule) => rule.required() }),
          defineField({ name: "image", title: "Image", type: "image", options: { hotspot: true }, fields: [alt, imageKind], validation: (rule) => rule.required().assetRequired() }),
        ],
        preview: { select: { title: "title", subtitle: "description", media: "image" } },
      })],
    }),
    defineField({
      name: "story", title: "Architecture & Living", type: "object", group: "story",
      fields: [
        defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
        defineField({ name: "description", title: "Design note", type: "text", rows: 5, validation: (rule) => rule.required() }),
        defineField({ name: "image", title: "Image", type: "image", options: { hotspot: true }, fields: [alt, imageKind], validation: (rule) => rule.required().assetRequired() }),
      ],
    }),
    defineField({
      name: "gallery", title: "Project gallery", type: "array", group: "media",
      of: [defineArrayMember({
        type: "image", options: { hotspot: true },
        fields: [alt, imageKind, defineField({ name: "caption", title: "Caption", type: "string" })],
        validation: (rule) => rule.assetRequired(),
      })],
    }),
    defineField({
      name: "tourUrl", title: "YouTube tour URL", type: "url", group: "media",
      validation: (rule) => rule.uri({ scheme: ["https"] }),
    }),
  ],
  orderings: [{ title: "Display order", name: "displayOrder", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "code", media: "cover" } },
});
