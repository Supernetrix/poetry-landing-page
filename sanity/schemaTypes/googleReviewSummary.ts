import { defineField, defineType } from "sanity";
import { googleReviewSource } from "../../app/lib/social";

export const googleReviewSummary = defineType({
  name: "googleReviewSummary",
  title: "Google Reviews Summary",
  type: "document",
  fields: [
    defineField({ name: "rating", title: "Overall Google rating", type: "number", validation: (rule) => rule.required().min(1).max(5) }),
    defineField({ name: "count", title: "Total Google reviews", type: "number", validation: (rule) => rule.required().integer().min(1) }),
    defineField({ name: "checkedAt", title: "Date verified", type: "date", validation: (rule) => rule.required() }),
    defineField({ name: "url", title: "Google Maps listing", type: "url", validation: (rule) => rule.required().custom((value) => !value || googleReviewSource(value) ? true : "Enter a Google Maps listing link.") }),
  ],
  preview: { prepare: () => ({ title: "Google Reviews Summary" }) },
});
