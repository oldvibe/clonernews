# Cloner News

A browser-based Hacker News reader built with vanilla JavaScript and the public Hacker News Firebase API. The project explores incremental loading, DOM rendering, asynchronous networking and scroll-event throttling without a frontend framework.

## Features

- Retrieve the latest item identifier from the Hacker News API and load earlier items in batches.
- Exclude comment items, deleted items and poll options from the main list.
- Load more content when approaching the bottom of the page.
- Poll for new item identifiers every five seconds and show a refresh notification.
- Render fetched stories and associated interaction elements in the browser.

## Run locally

Requires a modern JavaScript browser, internet access and a static HTTP server.

```bash
git clone --branch kill-ux https://github.com/oldvibe/clonernews.git
cd clonernews
python3 -m http.server 8000
```

Open <http://localhost:8000>. A package.json declares ES modules; no dependency installation or build command is needed.

## Source layout

| File | Purpose |
| --- | --- |
| [clonernews.js](clonernews.js) | API requests, loading state, polling and pagination |
| [addElements.js](addElements.js) | DOM construction from API items |
| [throttle.js](throttle.js) | Scroll-event throttling |
| [index.html](index.html), [style.css](style.css) | Page markup and styling |

## Data flow

The reader fetches the API's `maxitem` endpoint, then requests individual `/v0/item/{id}.json` records in descending identifier order. Accepted records are rendered into the page. A throttled scroll listener initiates another batch; an independent polling timer detects new identifiers.

## Scope

This is an educational client-side reader, not an official Hacker News product. Network access and API availability are required. No automated test suite is configured; smoke-test initial loading, scrolling and refresh notifications in a browser.

## Credits

This is a collaborative project. See the [repository contributor history](https://github.com/oldvibe/clonernews/graphs/contributors) for individual contributions.
