import { defineField, defineType } from "sanity";
import { googleReviewSource } from "../../app/lib/social";

export const googleReview = defineType({
  name: "googleReview",
  title: "Google Review",
  type: "document",
  fields: [
    defineField({ name: "author", title: "Reviewer name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "rating", title: "Star rating", type: "number", validation: (rule) => rule.required().integer().min(1).max(5) }),
    defineField({ name: "text", title: "Review text", type: "text", rows: 5, description: "Use the reviewer's original wording.", validation: (rule) => rule.required() }),
    defineField({ name: "reviewDate", title: "Review date", type: "date" }),
    defineField({ name: "url", title: "Original Google review link", type: "url", description: "Paste the share link from Google Maps so visitors can verify the review.", validation: (rule) => rule.required().custom((value) => !value || googleReviewSource(value) ? true : "Enter a Google Maps review or share link.") }),
    defineField({ name: "order", title: "Display order", type: "number", initialValue: 0, validation: (rule) => rule.integer().min(0) }),
  ],
  orderings: [{ title: "Display order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "author", subtitle: "text" } },
});
