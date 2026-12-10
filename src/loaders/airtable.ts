import type { Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { loadEnv } from 'vite';

export interface AirtableLoaderOptions {
  /** Personal access token. Defaults to the AIRTABLE_TOKEN env var. */
  token?: string;
  /** Base ID (app...). Defaults to the AIRTABLE_BASE_ID env var. */
  baseId?: string;
  /** Table name or ID (tbl...). Defaults to the AIRTABLE_TABLE env var. */
  table?: string;
  /** Optional view name or ID. Defaults to the AIRTABLE_VIEW env var. */
  view?: string;
  /** Optional Airtable formula to filter records. */
  filterByFormula?: string;
  /** Only return these fields. */
  fields?: string[];
  /** API root, overridable for testing. Defaults to AIRTABLE_API_URL or the public API. */
  apiUrl?: string;
}

interface AirtableRecord {
  id: string;
  createdTime: string;
  fields: Record<string, unknown>;
}

interface AirtableListResponse {
  records: AirtableRecord[];
  offset?: string;
}

/** Shape of every entry this loader stores. Override with your own schema to type `fields`. */
export const airtableRecordSchema = z.object({
  id: z.string(),
  createdTime: z.string(),
  fields: z.record(z.string(), z.unknown()),
});

// Reads .env (locally) and process.env (CI), process.env taking precedence.
function env(): Record<string, string | undefined> {
  const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
  return { ...loadEnv(mode, process.cwd(), 'AIRTABLE_'), ...process.env };
}

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Airtable loader: missing ${name}. Set it in .env locally or as a GitHub Actions secret in CI.`,
    );
  }
  return value;
}

export function airtableLoader(options: AirtableLoaderOptions = {}): Loader {
  return {
    name: 'airtable-loader',
    schema: airtableRecordSchema,
    async load({ store, logger, parseData, generateDigest, collection }) {
      const e = env();
      const token = required('AIRTABLE_TOKEN', options.token ?? e.AIRTABLE_TOKEN);
      const baseId = required('AIRTABLE_BASE_ID', options.baseId ?? e.AIRTABLE_BASE_ID);
      const table = required('AIRTABLE_TABLE', options.table ?? e.AIRTABLE_TABLE);
      const view = options.view ?? e.AIRTABLE_VIEW;
      const apiUrl = (options.apiUrl ?? e.AIRTABLE_API_URL ?? 'https://api.airtable.com/v0').replace(/\/$/, '');

      const records: AirtableRecord[] = [];
      let offset: string | undefined;
      do {
        const url = new URL(`${apiUrl}/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}`);
        url.searchParams.set('pageSize', '100');
        if (view) url.searchParams.set('view', view);
        if (options.filterByFormula) url.searchParams.set('filterByFormula', options.filterByFormula);
        for (const f of options.fields ?? []) url.searchParams.append('fields[]', f);
        if (offset) url.searchParams.set('offset', offset);

        const res = await fetchWithRetry(url, token);
        if (!res.ok) {
          const body = await res.text();
          throw new Error(`Airtable loader: ${res.status} ${res.statusText} for ${table}: ${body}`);
        }
        const page = (await res.json()) as AirtableListResponse;
        records.push(...page.records);
        offset = page.offset;
      } while (offset);

      store.clear();
      for (const record of records) {
        const data = await parseData({ id: record.id, data: { ...record } });
        store.set({ id: record.id, data, digest: generateDigest(record as unknown as Record<string, unknown>) });
      }
      logger.info(`Loaded ${records.length} records from Airtable into "${collection}"`);
    },
  };
}

// Airtable allows 5 requests/second per base and returns 429 when exceeded.
async function fetchWithRetry(url: URL, token: string, attempts = 5): Promise<Response> {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (res.status !== 429 || i >= attempts - 1) return res;
    await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
  }
}
