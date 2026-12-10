# wish

An [Astro](https://astro.build) site whose content is loaded from an Airtable base at build time.

## Setup

```sh
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

| Variable           | Required | Description                                                                                   |
| ------------------ | -------- | --------------------------------------------------------------------------------------------- |
| `AIRTABLE_TOKEN`   | yes      | [Personal access token](https://airtable.com/create/tokens) with `data.records:read` on the base |
| `AIRTABLE_BASE_ID` | yes      | Base ID (`app…`)                                                                              |
| `AIRTABLE_TABLE`   | yes      | Table name or ID (`tbl…`)                                                                     |
| `AIRTABLE_VIEW`    | no       | View name or ID, to filter and sort records                                                   |

`.env` is git-ignored. Never commit it.

## How it works

`src/loaders/airtable.ts` is an Astro content loader. It pages through the
Airtable REST API (retrying on rate limits) and stores each record as an
entry with `id`, `createdTime` and `fields`. `src/content.config.ts` defines
the `items` collection with it, and `src/pages/index.astro` renders every
record in a table.

Options passed to `airtableLoader({ ... })` override the env vars, so you can
define more collections from other tables:

```ts
const people = defineCollection({
  loader: airtableLoader({ table: 'People', view: 'Active' }),
});
```

## CI / deployment

Add these repository secrets (Settings → Secrets and variables → Actions):
`AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE`, and optionally `AIRTABLE_VIEW`.

- `.github/workflows/build.yml` builds every push to a branch other than `main`, and pull requests.
- `.github/workflows/deploy.yml` builds `main` and deploys it to GitHub Pages.
  In Settings → Pages, set **Source** to **GitHub Actions**.

The site only updates when it is rebuilt. To pick up Airtable changes, re-run
the deploy workflow (it has a manual "Run workflow" button) or push to `main`.
