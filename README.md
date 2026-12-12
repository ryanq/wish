# wish

A wish list site built with [Astro](https://astro.build), pulling items from Airtable via [`@ascorbic/airtable-loader`](https://www.npmjs.com/package/@ascorbic/airtable-loader). Served at https://ryanq.github.io/wish/.

## Setup

```sh
yarn install
cp .env.example .env   # then fill in the values
yarn dev
```

## Environment

| Variable         | Description                                                                   |
| ---------------- | ----------------------------------------------------------------------------- |
| `AIRTABLE_TOKEN` | Personal access token with `data.records:read` and `schema.bases:read` scopes |
| `AIRTABLE_BASE`  | Airtable base ID (`app…`)                                                     |
| `AIRTABLE_TABLE` | Name or ID of the wish list table                                             |

Locally these come from `.env` or the shell. In GitHub Actions, `AIRTABLE_TOKEN` comes from a repository secret and `AIRTABLE_BASE` / `AIRTABLE_TABLE` from repository variables of the same names.

## Commands

| Command        | Action                         |
| -------------- | ------------------------------ |
| `yarn dev`     | Start the dev server           |
| `yarn build`   | Build the site to `./dist/`    |
| `yarn preview` | Preview the build locally      |
| `yarn format`  | Format all files with Prettier |

## CI

`.github/workflows/build.yml` builds every pull request and every push to a branch other than `main`, and uploads the built site (`dist/`) as a `dist` artifact on the workflow run, kept for 14 days.

`.github/workflows/deploy.yml` builds and publishes the site to GitHub Pages on every push to `main` and once a day at 10:23 UTC, so Airtable changes go live without a new commit. It can also be run by hand from the Actions tab (**Deploy → Run workflow**) to publish Airtable changes right away.
