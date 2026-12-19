import { type SchemaTypeDefinition } from 'sanity'
import { project } from './project'
import { article } from './article'
import { jobOpening } from './jobOpening'
import { certificate } from './certificate'
import { instagramReel } from './instagramReel'
import { ecoProject } from './ecoProject'
import { googleReview } from './googleReview'
import { googleReviewSummary } from './googleReviewSummary'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [project, ecoProject, article, jobOpening, certificate, instagramReel, googleReview, googleReviewSummary],
}
