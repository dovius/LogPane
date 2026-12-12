# LogPane on the Chrome Web Store

## Update the existing item

1. Select [LogPane](https://chromewebstore.google.com/detail/bciocgikmopgpdcdmbeicpoipgmblmai) in the [Developer Dashboard](https://chrome.google.com/webstore/devconsole/). Check the item ID `bciocgikmopgpdcdmbeicpoipgmblmai` and the latest package version, including any pending draft.
2. Verify `logpane-extension.zip` against the matching `SHA256SUMS.txt`. Under **Package → Upload new package**, choose that ZIP. Check that the dashboard shows the new version. Keep the standalone HTML and store graphics outside the ZIP.
3. Under **Store listing**, paste the description below and replace the five screenshots in numbered order. Keep the existing icon and promotional artwork.
4. Check **Privacy practices** against the permissions below. Keep the existing distribution settings. Use the test instructions below for the reviewer.
5. Preview the changes and check the publishing options before submitting for review. The [Google update guide](https://developer.chrome.com/docs/webstore/update) explains how to defer publication.

## Reviewer test instructions

```text
No account, private server or log files are required.

1. Open a new tab and click the LogPane extension button. Choose Open sample log.
2. Select ERROR and click the failed checkout for ORD-48216. The details show a payment exception and its stack trace.
3. Clear the filters, search for ORD-48216 and open Export to see the copy and download options.
4. Remove sample.log and paste a few lines of text into the file viewer. Press Ctrl+Enter or Command+Enter to open them.

The sample is fictional and bundled with the extension. Automatic opening on individual domains is optional and disabled by default.
```

## Store listing

**Name** (from manifest): `LogPane – JSON & NDJSON Log Viewer`

**Summary** (manifest `description`, max 132 characters):

> A fast, private JSON and NDJSON log viewer. Search, filter and inspect structured logs directly in your browser.

**Category:** Developer Tools
**Language:** English

**Description:**

```text
Open a JSON, NDJSON or plain-text log in your browser and jump straight to the error. LogPane shows the message, stack trace and structured fields alongside the surrounding entries.

Click the LogPane button on a raw log page to inspect it in place. On other pages, the button opens the file viewer. Drop in one or more files, paste text or choose Open sample log to explore a fictional checkout failure.

Investigate a request
• Search messages and fields, then filter by severity, logger or time.
• Merge files by timestamp and select a trace ID to follow a request across services.
• Inspect nested JSON and expand hidden stack frames.
• Copy an entry with its surrounding lines or export the filtered results.
• Reload or follow supported Kubernetes and OpenShift pod logs as they change.

Press / to search, n for the next error or w for the next warning. In narrow windows, the message gets its own line. The viewer follows your system’s light or dark theme.

LogPane processes logs locally in the browser. It has no accounts, analytics or tracking. When you use Reload, Tail or Add log with a URL, LogPane requests logs from the same site. You choose which sites can open supported log pages automatically.

Free and open source.

All product names mentioned are trademarks of their respective owners. LogPane is an independent open-source project.
```

> **Lesson from review (rejected for "keyword spam", ref. Yellow Argon):**
> - Don't put lists of platforms or brands in the description. "Works with logs from Kubernetes, OpenShift, Docker, Java, …" was flagged.
> - Don't use a trademark notice that repeats brand names.
> - Mention a platform only where a feature needs it.

Supported formats, for reference:
- Quarkus / JBoss JSON
- logstash-logback-encoder
- Elastic ECS
- GELF (Spring Boot structured logging)
- pino, bunyan, winston
- Docker json-file
- `<timestamp> {json}` lines
- Plain-text lines (shown as-is)

### Store graphics

The screenshots use fictional data from `scripts/make-demo.mjs`. See [Google’s image specifications](https://developer.chrome.com/docs/webstore/images).

| File | Use | Size |
| --- | --- | --- |
| `../static/icons/icon128.png` | Store icon (96×96 artwork, 16 px transparent padding) | 128×128 |
| `screenshot-1-stack-trace.png` | Error with a readable stack trace | 1280×800 |
| `screenshot-2-trace-across-services.png` | One trace across two services, JSON payload (dark) | 1280×800 |
| `screenshot-3-search-filter.png` | Search + ERROR/WARN filter across two logs | 1280×800 |
| `screenshot-4-add-log.png` | Adding another log (file / URL / paste) | 1280×800 |
| `screenshot-5-file-viewer.png` | Local file viewer | 1280×800 |
| `promo-small-440x280.png` | Small promo tile (required for good placement) | 440×280 |
| `promo-marquee-1400x560.png` | Marquee promo tile (optional, needed for marquee features) | 1400×560 |

Screenshots are rendered at 10/9 from a 1152×720 layout, so text stays readable when the store shows them at 640×400. To make them again after UI changes:

```sh
npm run build && LOGPANE_STORE_SHOTS=1 LOGPANE_SKIP_BUILD=1 npx vitest run --config vitest.e2e.config.ts test/e2e/store-shots.e2e.ts
```

## Privacy practices

**Single purpose**

> LogPane lets users read, search and filter logs from a browser tab, selected files or pasted text.

**Permission justifications**

| Permission | Why LogPane needs it |
| --- | --- |
| `activeTab` | Clicking the toolbar button lets LogPane read the current tab’s log text and display it in that tab. |
| `scripting` | LogPane inserts the viewer into the current tab on request or into supported log pages on sites the user has enabled. |
| `storage` | LogPane saves display preferences and site choices locally. When Reload or Tail requires a page reload, it temporarily keeps the URL, search, filters and selection in memory to restore the view. It does not save log files. |
| Optional host access | The user can enable automatic opening of Raw pod logs on individual HTTPS hosts. The extension requests access to each chosen host at runtime. HTTP is limited to localhost and 127.0.0.1. |

**Remote code** — All JavaScript ships in the extension package.

**Data usage** — The existing listing declares **Website content**. LogPane processes log text in the browser to display, search and filter it. Check the [User Data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) and confirm that the three dashboard certifications still apply before submitting.

- [Privacy policy](https://github.com/dovius/LogPane/blob/main/PRIVACY.md)
- [Homepage](https://github.com/dovius/LogPane)
- [Support](https://github.com/dovius/LogPane/issues)

## Package checks

- Follow the [release steps](../README.md#releasing). The build copies the version from `package.json` into `manifest.json`.
- Check that the ZIP has `manifest.json`, `LICENSE` and `THIRD_PARTY_LICENSES.txt` at its root.
- Extract the ZIP, use **Load unpacked** in a clean Chrome profile and run the reviewer steps above. Also check the toolbar button on a Raw page and the optional site settings.
- Compare permissions and data handling with the last store version before reusing the text above.
