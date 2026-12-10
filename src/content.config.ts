import { defineCollection } from 'astro:content';
import { airtableLoader } from './loaders/airtable';

// Connection details come from AIRTABLE_* env vars (.env locally, secrets in CI).
const items = defineCollection({
  loader: airtableLoader(),
});

export const collections = { items };
