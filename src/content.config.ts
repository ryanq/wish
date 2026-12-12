import { defineCollection } from 'astro:content'
import { airtableLoader } from '@ascorbic/airtable-loader'

const wishes = defineCollection({
  loader: airtableLoader({
    token: import.meta.env.AIRTABLE_TOKEN,
    base: import.meta.env.AIRTABLE_BASE,
    table: import.meta.env.AIRTABLE_TABLE,
  }),
})

export const collections = { wishes }
