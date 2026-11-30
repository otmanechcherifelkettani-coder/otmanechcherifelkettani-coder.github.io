---
id: publish-static-subsite
title: Publish a static site under a path of the GitHub Pages site
type: runbook
summary: Add a folder like /cadence to otmanechcherifelkettani-coder.github.io — relative asset paths, local check, PR to main.
tags: [github-pages, static-site, deploy, cadence]
applies_to: [github-pages, cadence]
owner: @otmanechcherifelkettani-coder
status: active
last_verified: 2026-11-30
load: index
---

## When to use

Shipping a new static page or site at `https://otmanechcherifelkettani-coder.github.io/<name>/`.

## Steps

1. Put the site in a top-level folder named for its URL path, with an `index.html`. [`cadence/`](https://github.com/otmanechcherifelkettani-coder/otmanechcherifelkettani-coder.github.io/blob/main/cadence/README.md) is the reference layout.
2. Reference assets with **relative** paths (`assets/styles.css`), never `/assets/...` — a leading slash resolves to the domain root, not the subfolder.
3. Set `<link rel="canonical" href="https://otmanechcherifelkettani-coder.github.io/<name>/">`.
4. Check locally from the repo root: `python3 -m http.server 8000`, then open `http://localhost:8000/<name>/`.
5. Open a PR. Pages publishes from `main` once it merges.

## Verify

After merge, `https://otmanechcherifelkettani-coder.github.io/<name>/` loads with styles, and the browser console shows no 404s.

## Rollback

Revert the merge commit on `main`.
