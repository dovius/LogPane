// Small line icons drawn on a 24-unit grid (stroke and size come from .lv-icon in viewer.css). Inline SVG instead of
// text symbols like ⟳ or ⧉, which every system font draws differently, often tiny or not at all.

const PATHS = {
  reload: ['M20 12a8 8 0 1 1-2.34-5.66', 'M20 4v5h-5'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  up: ['M6 15l6-6 6 6'],
  down: ['M6 9l6 6 6-6'],
  copy: ['M9 9h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M4 15V5a2 2 0 0 1 2-2h10'],
  search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z', 'M20 20l-4.8-4.8'],
  folder: ['M3 19V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v2', 'M3 19l2.5-8H22l-2.5 8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z'],
  file: ['M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z', 'M14 3v5h5M9 12h6m-6 4h4'],
  shield: ['M12 2c2 2 5 3 8 3.5V12c0 4-4 8-8 10-4-2-8-6-8-10V5.5C7 5 10 4 12 2z', 'M8.5 12l2.5 2.5 4.5-5'],
  enter: ['M20 5v10H4m5 5-5-5 5-5'],
  clock: ['M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0z', 'M12 7v5l3 2'],
  layers: ['M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'],
  view: ['M3 7h3m5 0h10M3 17h10m5 0h3', 'M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
  download: ['M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4'],
  code: ['m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16'],
  context: ['M4 4h16M4 20h16M3 9h18v6H3z'],
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, class: extra }: { name: IconName; class?: string }) {
  return (
    <svg class={extra ? `lv-icon ${extra}` : 'lv-icon'} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {PATHS[name].map((d) => (
        <path d={d} />
      ))}
    </svg>
  );
}

/** The toolbar mark is also used on pages without access to the extension's icons. */
export function Brand() {
  return (
    <div class="lv-brand">
      <svg class="lv-icon lv-brand-mark" viewBox="0 0 16 16" aria-hidden="true">
        <rect width="16" height="16" rx="3.5" fill="#17181b" />
        <rect x="2.5" y="2.5" width="11" height="2.2" rx="0.6" fill="#ec4935" />
        <rect x="2.5" y="6" width="11" height="7.5" rx="0.8" fill="#f6f5f0" />
        <path d="M4.6 8.4h5.3m-5.3 2.7h3.3" stroke="#17181b" stroke-width="1.25" />
      </svg>
      <span>LogPane</span>
    </div>
  );
}
