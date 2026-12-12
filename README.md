# LogPane – JSON & NDJSON Log Viewer

**Structured logs, without the noise.**

LogPane turns raw JSON and NDJSON logs into a clean, searchable, easy-to-read interface, directly in
your browser. It comes in two forms: a **standalone HTML file** that needs no install, and a
**Chrome / Edge extension** that also opens logs right on the page (for example the Kubernetes /
OpenShift console's **Raw** pod log).

![LogPane showing an error with its stack trace](store/screenshot-1-stack-trace.png)

## Download

- **Chrome** — Install [LogPane from the Chrome Web Store](https://chromewebstore.google.com/detail/bciocgikmopgpdcdmbeicpoipgmblmai) for automatic updates.
- **Standalone** — [`logpane.html`](https://github.com/dovius/LogPane/releases/latest/download/logpane.html).
  Open it in your browser, then drop `.log` files on it or paste log text. It is one self-contained file
  with nothing to install, so it works where extensions are blocked by policy and can be passed around.
- **Manual install for Chrome or Edge** — [`logpane-extension.zip`](https://github.com/dovius/LogPane/releases/latest/download/logpane-extension.zip).
  Unzip it, go to `chrome://extensions` (Edge: `edge://extensions`), enable **Developer mode**, click
  **Load unpacked** and select the unzipped folder. Only the extension can open a log page in place,
  open Raw logs automatically, and Reload / Tail them.

Every version is on the [Releases](https://github.com/dovius/LogPane/releases) page, with SHA-256 checksums.

## Privacy first

- **100% local processing.** Logs are parsed in the browser tab and never sent anywhere. There is no backend.
- **Minimal permissions.** LogPane uses `activeTab`: it only sees a page when you click its button. Access to a domain is requested only if you enable automatic opening there (one `https://` domain at a time, or `localhost`).
- **No persistent log storage.** Logs live in memory while the tab is open. Only UI settings are saved.
- **No tracking.** No analytics, no telemetry SDKs, no accounts.
- **Enforced by the browser, not just promised.** Extension pages run with `connect-src 'none'`, and the standalone file with `default-src 'none'`, so they cannot make network requests at all. The file viewer and the standalone file don't even contain the code that fetches logs, and the build fails if network or extension APIs ever show up in `logpane.html`.

Details: [PRIVACY.md](PRIVACY.md).

## Features

- **Readable list**: time, level, logger, message, plus optional thread and source columns. On narrow screens the message gets its own line. Time, level and logger columns disappear when the log has no values for them. The list is virtualised so 50,000+ lines scroll smoothly.
- **Search**: terms are ANDed, `"exact phrase"`, `-exclude`. Regex and case-sensitive toggles are available. Search covers messages, MDC / structured fields, and exception types and messages.
- **Filters**: severity chips (click shows only that level, Ctrl/⌘/Shift-click toggles), logger picker, and a time range (from / to, or the last 1 min … 6 hours of the log). When nothing matches, each active filter can be removed on its own.
- **Related events**: click a trace ID, correlation ID or request ID to see every entry of that request.
- **Details panel**: the message (JSON inside it pretty-printed), the stack trace, then the fields grouped into trace IDs, context (nested objects flattened) and host / process. Values can be copied or searched one by one; ↑ / ↓ move to the neighbouring entry. The raw JSON is one click away.
- **Stack traces**: structured exceptions (Quarkus `frames` / `causedBy` / `suppressed`), `stack_trace` strings and plain-text Java traces are shown as normal Java stack traces you can paste into the IDE, with a summary of the cause chain. Framework frames are dimmed and long runs of them folded.
- **Several logs at once**: add files or Raw URLs, merged by timestamp, so you can follow one trace across services.
- **Toolbar icon** is grey, and lights up in colour on tabs where LogPane is open.
- **Safe with untrusted logs**: log text is never treated as markup, crafted lines can't freeze or break the viewer, and control characters are shown and escaped. See [SECURITY.md](SECURITY.md#how-logpane-protects-you).
- **Reload and live tail** for Kubernetes / OpenShift pod logs (uses `sinceTime`, pauses in background tabs).
  Some consoles answer the viewer's own requests with 401 and accept only real page loads. There, Reload reloads the tab like F5, and Tail reloads it every ≥ 10 s (shown as **Tail ↻**). Search, filters, selection and scroll position are kept across reloads.
- **Copy / export**: an entry, its JSON, its stack trace, ±N lines of context, or everything currently shown. Rows selected in the list copy with their columns lined up (and as a table when pasted into a spreadsheet).
- **Display options** (View menu): UTC or local time, text size, logger and thread columns. Dark and light themes follow the system.
- **Keyboard**:

  | Key | Action |
  | --- | --- |
  | `/` | search |
  | `↑` `↓` or `j` `k` | move |
  | `n` / `N` | next / previous error |
  | `w` / `W` | next / previous warning |
  | `g` / `G` | top / bottom |
  | `c` | copy entry |
  | `Esc` | close / clear |

### Supported formats

| Format | Notes |
| --- | --- |
| Quarkus / JBoss JSON logging | Structured exceptions, MDC |
| logstash-logback-encoder | Common for Spring Boot / Logback |
| Elastic ECS | |
| GELF | Spring Boot structured logging |
| pino, bunyan, winston | Node.js |
| Docker `json-file` | The inner JSON line is unwrapped |
| `<timestamp> {json}` | e.g. `kubectl logs --timestamps` |

Plain-text and broken lines are kept as-is, and Java stack-trace continuation lines are grouped with
their entry. Timestamps keep full nanosecond precision for ordering.

## Using it

- **On a log page**: click the LogPane toolbar button on any plain-text log page. Click again, or use **Raw**, to switch back to the original text.
- **Open automatically**: the first time you open a Raw pod log with the toolbar button, LogPane offers to open that console's Raw logs automatically. Click **Enable…**, confirm in the small window, and allow access in Chrome's prompt. The setting is also under View ▾ and in the extension options. From then on, clicking **Raw** in the console opens the log straight in LogPane. The raw text never flashes: it stays hidden while it downloads, and pages that are not JSON logs are left alone.
- **Local files** — Click the toolbar button on any other page, then drop `.log` / `.json` / `.ndjson` files or paste text. Press Ctrl+Enter or ⌘+Enter to open text from the paste box.
- **Try the viewer** — Choose **Open sample log** for a fictional order service. Press `n` to inspect a failed checkout and click the trace ID to see the related events.
- **Without installing anything** — The standalone [`logpane.html`](#download) (or `dist/standalone/logpane.html` after a build) includes the same file viewer and sample. It has no network code, URL input, Reload or Tail.

## Install from source

Requires Node 20+.

```sh
npm ci
npm run build      # → dist/  (unpacked extension) and dist/standalone/logpane.html
```

Then go to `chrome://extensions` (Edge: `edge://extensions`), enable **Developer mode**, click
**Load unpacked**, and select `dist/`.

## Releasing

`package.json` holds the version; the build copies it into `manifest.json` and the standalone file.

1. `npm run test:all`. The release workflow runs only the typecheck and unit tests, not the end-to-end tests.
2. `npm version patch` (or `minor` / `major`). This bumps the version, commits, and creates the tag `vX.Y.Z`.
3. `git push --follow-tags`.

Pushing the tag runs [`.github/workflows/release.yml`](.github/workflows/release.yml). It checks that the tag
matches `package.json`, runs the typecheck and unit tests, builds, and publishes a GitHub release for the tag with:

- `logpane.html`, the standalone viewer;
- `logpane-extension.zip`, the extension;
- `SHA256SUMS.txt`.

The release notes list the commit subjects since the previous tag. A tag with a suffix such as `v1.2.0-beta.1`
becomes a pre-release, which the `latest/download` links skip. If the workflow fails, fix the cause and re-run
it from the Actions tab. A re-run replaces the files of a release that already exists.

For the Chrome Web Store, follow the [update checklist](store/listing.md) for the existing item.
The package version must increase with every upload. The tag identifies the source for that version.

## Development

```sh
npm run preview                # build, then open LogPane with demo logs in a separate Chromium window
npm run watch                  # rebuild on change
npm test                       # unit + edge-case tests (vitest)
npm run test:e2e               # end-to-end tests in a real Chromium with the extension loaded
npm run test:all               # typecheck + unit + end-to-end
npm run typecheck
npm run zip                    # → logpane-extension.zip for the Chrome Web Store
node scripts/dev-server.mjs some.log [more.log] [--port 8080] [--grow] [--navigation-only]
```

The dev server serves files like the Kubernetes Raw log endpoint, at
`http://localhost:8080/api/kubernetes/api/v1/namespaces/demo/pods/<file-name>/log`. It supports
`sinceTime`. `--grow` keeps appending lines so you can try Tail, and `--navigation-only` answers the
viewer's own requests with 401, like consoles that only accept page loads.

### Tests

- **Unit tests** (`test/*.test.ts`, `test/edge/`): parser, fields, time, filters, merge, stack traces, sources, tail and export. Includes seeded fuzz and property tests.
- **End-to-end tests** (`test/e2e/*.e2e.ts`): user scenarios in Chromium with the built extension.
  - opening Raw pages
  - every log format
  - search, filters and keyboard
  - details, copy and export
  - several logs at once
  - automatic opening and options
  - Reload and Tail, on normal and on "navigation-only" consoles
  - the file viewer (files, drag & drop, paste)
  - hostile content (XSS, prototype keys, huge lines)
  - themes and small screens
  - a 30 MB performance budget on a 4× slower CPU

  Each suite also fails on any page error. The tests need a Chromium: they use the newest one in the Playwright cache (`npx playwright-core install chromium`), or set `LOGPANE_CHROME`. Set `LOGPANE_SKIP_BUILD=1` to reuse an existing `dist/`.
- **Mock logs** (`test/support/mocklogs.ts`): deterministic generators for realistic services, every format and edge cases. No real data.

Test and demo data are fictional:
- `node scripts/make-fixtures.mjs` regenerates the test fixtures, and `--big 50000 <out>` creates a large file.
- `node scripts/make-demo.mjs <dir>` creates two services sharing trace IDs.
- To check a real log without committing it: `LV_REAL_LOG=/path/to/pod.log npm test`.

The bundles are intentionally not minified, so they are easy to review.

```
src/core/     parsing, field aliases, time, filters, merge, stack traces, tail (pure TS, unit-tested)
src/ui/       Preact UI, store, CSS
src/entries/  content script, background service worker, options page, file viewer page, standalone file
static/       manifest, HTML pages, icons
store/        Chrome Web Store texts and graphics
scripts/      dev server, fixture / demo / icon generators
.github/      release workflow (a GitHub release for every version tag)
```

## License

[MIT](LICENSE). Bundled third-party code: Preact (MIT), see `THIRD_PARTY_LICENSES.txt` in the build.

## Trademarks

Kubernetes is a registered trademark of The Linux Foundation. Red Hat and OpenShift are trademarks of Red Hat, Inc. Docker is a trademark of Docker, Inc. Java is a registered trademark of Oracle and/or its affiliates. Spring Boot is a trademark of Broadcom Inc. Quarkus is a trademark of Red Hat, Inc. Node.js is a trademark of the OpenJS Foundation. Chrome is a trademark of Google LLC. Other names may be trademarks of their respective owners. LogPane is an independent open-source project and is not affiliated with, endorsed by, or sponsored by any of them.
