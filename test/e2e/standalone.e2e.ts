// The file viewer: extension page (toolbar button on other pages) and the single-file logpane.html.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright-core';
import { ordersService, paymentsService } from '../support/mocklogs';
import { DIST, clickRow, launch, levelChips, search, waitLoaded, waitReady, type Harness } from './harness';

let h: Harness;
const orders = ordersService(50);
const payments = paymentsService();
const dir = mkdtempSync(join(tmpdir(), 'logpane-standalone-'));
const ordersFile = join(dir, 'orders-6f7c9d8b4-x2k4p-orders.log');
const paymentsFile = join(dir, 'payments.log');

beforeAll(async () => {
  h = await launch();
  writeFileSync(ordersFile, orders.text);
  writeFileSync(paymentsFile, payments.text);
});
afterAll(async () => {
  await h?.close();
});

const pages = () => [
  ['extension page', `chrome-extension://${h.extId}/viewer.html`],
  ['single file', `file://${join(DIST, 'standalone/logpane.html')}`],
] as const;

async function dropFiles(page: Page, files: { name: string; text: string }[]): Promise<void> {
  const transfer = await page.evaluateHandle((fs) => {
    const dt = new DataTransfer();
    for (const f of fs) dt.items.add(new File([f.text], f.name, { type: 'text/plain' }));
    return dt;
  }, files);
  await page.dispatchEvent('.lv-app', 'dragover', { dataTransfer: transfer });
  expect(await page.isVisible('.lv-drop-overlay')).toBe(true);
  await page.dispatchEvent('.lv-app', 'drop', { dataTransfer: transfer });
}

describe.each([0, 1])('file viewer (%s)', (i) => {
  const name = () => pages()[i][0];
  const url = () => pages()[i][1];

  it('shows the empty state with a privacy note and no toolbars', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.waitForSelector('.lv-empty');
    expect(await page.textContent('.lv-empty')).toContain('Nothing is uploaded anywhere');
    expect(await page.$('.lv-filterbar')).toBeNull();
    await page.close();
  });

  it('opens chosen files and merges them', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.setInputFiles('.lv-empty input[type=file]', [ordersFile, paymentsFile]);
    await waitLoaded(page, orders.total + payments.total);
    expect(await page.$$eval('.lv-src-label', (els) => els.map((e) => e.textContent))).toEqual(['orders-6f7c9d8b4-x2k4p-orders', 'payments']);
    expect(await levelChips(page)).toMatchObject({ ERROR: orders.counts.ERROR + 1 });
    await page.close();
  });

  it('gives plain text the full row when there is no metadata', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.fill('.lv-empty textarea', 'worker started\njob completed');
    await page.click('button:text("Open pasted text")');
    await waitLoaded(page, 2);
    expect(await page.textContent('.lv-head')).toBe('Message');
    await page.close();
  });

  it('opens dropped files, then more dropped onto the viewer', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.waitForSelector('.lv-empty');
    await dropFiles(page, [{ name: 'a.log', text: orders.text }]);
    await waitLoaded(page, orders.total);
    await dropFiles(page, [{ name: 'b.log', text: payments.text }]);
    await waitLoaded(page, orders.total + payments.total);
    expect(await page.isVisible('.lv-drop-overlay')).toBe(false);
    await page.close();
  });

  it('opens pasted text from the box and from Ctrl+V anywhere', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.fill('.lv-empty textarea', payments.text);
    await page.click('button:text("Open pasted text")');
    await waitLoaded(page, payments.total);
    await page.evaluate((text) => {
      const dt = new DataTransfer();
      dt.setData('text/plain', text);
      document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true }));
    }, orders.text);
    await waitLoaded(page, payments.total + orders.total);
    expect(await page.$$eval('.lv-src-label', (els) => els.map((e) => e.textContent))).toEqual(['pasted 1', 'pasted 2']);
    await page.close();
  });

  it('cannot reach the network (CSP) but can still download', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.setInputFiles('.lv-empty input[type=file]', [paymentsFile]);
    await waitLoaded(page, payments.total);
    const blocked = await page.evaluate(
      () =>
        new Promise<string>((resolve) => {
          document.addEventListener('securitypolicyviolation', (e) => resolve(`blocked ${e.violatedDirective}`), { once: true });
          fetch('https://example.com/collect').then(() => resolve('allowed'), () => setTimeout(() => resolve('failed'), 300));
        }),
    );
    expect(blocked, name()).toMatch(/^blocked connect-src/);
    await page.click('button:text("Export ▾")');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('button:text("Download shown (.log)")')]);
    expect(download.suggestedFilename()).toBe('payments-all.log');
    await page.close();
  });

  it('makes no request besides its own files, even for links and markup in the log', async () => {
    const page = await h.newPage();
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto(url());
    const hostile = [
      { level: 'ERROR', message: '<img src="https://example.com/x.png" onerror="fetch(\'https://example.com/s\')"><a href="https://example.com/a">a</a>' },
      { level: 'WARN', message: 'docs at https://example.com/docs', url: 'https://example.com/track?id=1', 'trace.id': 'abc' },
    ].map((o) => JSON.stringify(o));
    await page.fill('.lv-empty textarea', hostile.join('\n'));
    await page.click('button:text("Open pasted text")');
    await waitLoaded(page, 2);
    await clickRow(page, 'docs at');
    await clickRow(page, 'img src');
    expect(await page.$$('.lv-app img, .lv-app a[href^="http"]')).toHaveLength(0);
    await page.click('button:text("+ Add log")');
    await page.waitForSelector('.lv-modal');
    expect(await page.$('.lv-modal [placeholder^="https://"]'), 'no URL field').toBeNull();
    await page.keyboard.press('Escape');
    expect(await page.$$('button:text-matches("^(Reload|Tail)")'), 'no Reload / Tail').toHaveLength(0);
    const own = url().slice(0, url().lastIndexOf('/') + 1);
    expect(requests.filter((u) => !u.startsWith(own) && !/^(blob|data):/.test(u)), name()).toEqual([]);
    await page.close();
  });

  it('opens the sample, then opens pasted text without carrying over the sample filters', async () => {
    const page = await h.newPage();
    await page.goto(url());
    await page.click('button:text("Open sample log")');
    await waitReady(page);
    await search(page, 'checkout failed');
    await clickRow(page, 'Checkout failed');
    expect(await page.textContent('.lv-stack')).toContain('PaymentDeclinedException');
    await page.click('.lv-src-chip .lv-chip-x');
    await page.waitForSelector('.lv-empty');
    expect(await page.$('.lv-count')).toBeNull();
    await page.fill('.lv-empty textarea', payments.text);
    await page.keyboard.press('Control+Enter');
    await waitLoaded(page, payments.total);
    expect(await page.inputValue('.lv-search-input')).toBe('');
    await page.close();
  });
});

describe('health', () => {
  it('no page errors (CSP reports from the deliberate network test are expected)', () => {
    expect(h.errors.filter((e) => !/Content Security Policy|example\.com\/collect/.test(e))).toEqual([]);
  });
});
