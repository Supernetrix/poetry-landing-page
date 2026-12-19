import { GOOGLE_MAPS_URL, googleReviewSource, httpsUrl, type GoogleReviews } from "./social";

export type CmsGoogleReview = {
  _id: string;
  author?: string | null;
  rating?: number | null;
  text?: string | null;
  reviewDate?: string | null;
  url?: string | null;
};

export type CmsGoogleReviewSummary = {
  rating?: number | null;
  count?: number | null;
  checkedAt?: string | null;
  url?: string | null;
};

function formatReviewDate(value?: string | null) {
  const date = value ? new Date(`${value}T00:00:00Z`) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }).format(date)
    : "";
}

export function normalizeCmsGoogleReviews(documents: CmsGoogleReview[], summary?: CmsGoogleReviewSummary | null): GoogleReviews | null {
  const reviews = documents.flatMap((review) => {
    const author = review.author?.trim();
    const text = review.text?.trim();
    const rating = review.rating;
    const url = googleReviewSource(review.url);
    if (!author || !text || !url || typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) return [];
    const relativeTime = formatReviewDate(review.reviewDate);
    return [{ id: review._id, author, text, rating, url, authorUrl: null, authorPhoto: null, relativeTime }];
  }).slice(0, 3);
  if (!reviews.length) return null;
  const checkedAt = formatReviewDate(summary?.checkedAt);
  const sourceUrl = googleReviewSource(summary?.url);
  const rating = summary?.rating;
  const count = summary?.count;
  const valid = !!checkedAt && !!sourceUrl && typeof rating === "number" && rating >= 1 && rating <= 5 && typeof count === "number" && Number.isInteger(count) && count >= reviews.length;
  return {
    source: "cms", rating: valid ? rating : null, count: valid ? count : null,
    url: sourceUrl ?? GOOGLE_MAPS_URL, ...(valid ? { checkedAt } : {}), reviews,
  };
}

type GooglePlace = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: Array<{
    name?: string;
    rating?: number;
    originalText?: { text?: string };
    text?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
    googleMapsUri?: string;
    relativePublishTimeDescription?: string;
  }>;
};

export function normalizeGoogleReviews(place: GooglePlace): GoogleReviews {
  return {
    rating: typeof place.rating === "number" ? place.rating : null,
    count: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
    url: httpsUrl(place.googleMapsUri) ?? GOOGLE_MAPS_URL,
    reviews: (Array.isArray(place.reviews) ? place.reviews : []).flatMap((review, index) => {
      const text = review.originalText?.text || review.text?.text;
      const author = review.authorAttribution?.displayName;
      if (!text || !author || typeof review.rating !== "number") return [];
      return [{
        id: review.name || String(index),
        text,
        rating: review.rating,
        author,
        authorUrl: httpsUrl(review.authorAttribution?.uri),
        authorPhoto: httpsUrl(review.authorAttribution?.photoUri),
        url: httpsUrl(review.googleMapsUri),
        relativeTime: review.relativePublishTimeDescription || "",
      }];
    }).slice(0, 3),
  };
}

export async function fetchGoogleReviews(
  { apiKey, placeId }: { apiKey?: string; placeId?: string },
  fetcher: typeof fetch = fetch,
): Promise<GoogleReviews | null> {
  if (!apiKey || !placeId) return null;

  try {
    const response = await fetcher(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Google Places returned ${response.status}`);
    return normalizeGoogleReviews(await response.json());
  } catch {
    console.warn("Google reviews are unavailable. Check the Places API configuration.");
    return null;
  }
}
