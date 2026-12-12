import type { RefObject } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { mayContainJson } from '../core/embedded';
import { alignRows, entryToCells, rowsToHtml } from '../core/exportText';
import { highlightPieces } from '../core/filter';
import { escapeControls, visibleControls } from '../core/safeText';
import { formatTime, type TimeMode } from '../core/time';
import type { LogEntry, SourceInfo } from '../core/types';
import { abbreviateLogger, listText } from './format';
import { Pieces } from './widgets';

export interface Columns {
  time: boolean;
  level: boolean;
  source: boolean;
  logger: boolean;
  thread: boolean;
}

export interface ListApi {
  scrollToPos(pos: number, align: 'nearest' | 'center'): void;
  scrollToEdge(edge: 'top' | 'bottom'): void;
  /** First and last fully visible positions. */
  visibleRange(): [number, number];
  scrollState(): { top: number; atBottom: boolean };
  setScrollTop(top: number): void;
}

const OVERSCAN = 12;

/** On narrow panes the message gets a full second line beneath the metadata. */
function gridTemplate(cols: Columns, withDate: boolean, compact: boolean): string {
  const tracks: string[] = [];
  if (cols.time) tracks.push(withDate ? 'min(46%, 19ch)' : '13ch');
  if (cols.level) tracks.push('7ch');
  if (cols.source) tracks.push(compact ? 'minmax(0, 1fr)' : 'minmax(9ch, 27ch)');
  if (cols.logger) tracks.push(compact ? 'minmax(0, 1fr)' : 'minmax(10ch, 28ch)');
  if (cols.thread) tracks.push(compact ? 'minmax(0, 1fr)' : 'minmax(8ch, 20ch)');
  if (!compact) tracks.push('minmax(24ch, 1fr)');
  else if (!(cols.source || cols.logger || cols.thread)) tracks.push('1fr');
  return tracks.join(' ');
}

function ColumnHeader({ cols, timeMode, grid, width }: { cols: Columns; timeMode: TimeMode; grid: string; width: number }) {
  return (
    <div class="lv-row lv-head" role="row" style={{ '--lv-cols': grid, width: width || undefined }}>
      {cols.time && (
        <span>Time <span class="lv-head-note">{timeMode === 'utc' ? 'UTC' : 'local'}</span></span>
      )}
      {cols.level && <span>Level</span>}
      {cols.source && <span>Source</span>}
      {cols.logger && <span>Logger</span>}
      {cols.thread && <span>Thread</span>}
      <span>Message</span>
    </div>
  );
}

export function LogList(props: {
  entries: readonly LogEntry[];
  indices: readonly number[];
  selectedPos: number;
  flash: LogEntry | null;
  onSelect: (e: LogEntry | null) => void;
  fontSize: number;
  highlight: RegExp | null;
  highlightMax?: number;
  timeMode: TimeMode;
  withDate: boolean;
  cols: Columns;
  sources: ReadonlyMap<number, SourceInfo>;
  apiRef: RefObject<ListApi>;
}) {
  const { entries, indices, fontSize, cols } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [{ width, height }, setSize] = useState({ width: window.innerWidth, height: 600 });
  const columnCount = Object.values(cols).filter(Boolean).length;
  // Allow roughly 12em per metadata column, plus room for a useful message preview.
  const compact = columnCount > 0 && width < (14 + columnCount * 12 + (props.withDate ? 4 : 0)) * fontSize;
  const grid = gridTemplate(cols, props.withDate, compact);
  const rowH = (Math.round(fontSize * 1.5) + 10) * (compact ? 2 : 1);
  const atBottom = useRef(true);
  const total = indices.length;

  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize({ width: el.clientWidth, height: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Grid cells copy badly (glued or one per line), so a selection over several cells or rows is copied
  // as one line per entry with the columns lined up by spaces, plus an HTML table for spreadsheets.
  // A selection inside a single cell copies as usual.
  const copyState = useRef(props);
  copyState.current = props;
  useEffect(() => {
    const onCopy = (ev: ClipboardEvent) => {
      const list = ref.current;
      const sel = document.getSelection();
      if (!list || !sel || sel.isCollapsed || !sel.rangeCount) return;
      const range = sel.getRangeAt(0);
      if (!range.intersectsNode(list)) return;
      const cell = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest('.lv-row[data-pos] > span');
      const anchorCell = cell(sel.anchorNode);
      if (anchorCell && anchorCell === cell(sel.focusNode)) return;
      // A row counts only if some of its text is selected (a triple-click ends at the next row's start).
      const touches = (row: Element) => {
        if (!range.intersectsNode(row)) return false;
        const part = document.createRange();
        part.selectNodeContents(row);
        if (range.compareBoundaryPoints(Range.START_TO_START, part) > 0) part.setStart(range.startContainer, range.startOffset);
        if (range.compareBoundaryPoints(Range.END_TO_END, part) < 0) part.setEnd(range.endContainer, range.endOffset);
        return part.toString().trim() !== '';
      };
      const positions = [...list.querySelectorAll<HTMLElement>('.lv-row[data-pos]')]
        .filter(touches)
        .map((row) => Number(row.dataset.pos));
      if (!positions.length) return;
      const { entries, indices, cols, timeMode, withDate, sources } = copyState.current;
      const rows: string[][] = [];
      for (let pos = Math.min(...positions); pos <= Math.max(...positions); pos++) {
        const e = entries[indices[pos]];
        rows.push(entryToCells(e, { ...cols, timeMode, withDate, source: cols.source ? sources.get(e.sourceId)?.label ?? '' : undefined }));
      }
      const safe = rows.map((row) => row.map(escapeControls));
      ev.clipboardData?.setData('text/plain', alignRows(safe));
      ev.clipboardData?.setData('text/html', rowsToHtml(safe));
      ev.preventDefault();
    };
    document.addEventListener('copy', onCopy);
    return () => document.removeEventListener('copy', onCopy);
  }, []);

  props.apiRef.current = {
    scrollToPos(pos, align) {
      const el = ref.current;
      if (!el || pos < 0) return;
      const top = pos * rowH;
      if (align === 'center') el.scrollTop = Math.max(0, top - (el.clientHeight - rowH) / 2);
      else if (top < el.scrollTop) el.scrollTop = top;
      else if (top + rowH > el.scrollTop + el.clientHeight) el.scrollTop = top + rowH - el.clientHeight;
    },
    scrollToEdge(edge) {
      const el = ref.current;
      if (el) el.scrollTop = edge === 'top' ? 0 : el.scrollHeight;
    },
    scrollState() {
      return { top: ref.current?.scrollTop ?? 0, atBottom: atBottom.current };
    },
    setScrollTop(top) {
      const el = ref.current;
      if (el) el.scrollTop = top;
    },
    visibleRange() {
      const el = ref.current;
      if (!el || total === 0) return [0, total - 1];
      const first = Math.min(total - 1, Math.ceil(el.scrollTop / rowH));
      const last = Math.max(first, Math.min(total - 1, Math.floor((el.scrollTop + el.clientHeight) / rowH) - 1));
      return [first, last];
    },
  };

  // Keep the same line in view when changing font size or switching to two-line rows.
  const oldHeight = useRef(rowH);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (atBottom.current) el.scrollTop = el.scrollHeight;
    else if (oldHeight.current !== rowH) el.scrollTop *= rowH / oldHeight.current;
    oldHeight.current = rowH;
  }, [total, rowH]);

  useLayoutEffect(() => {
    props.apiRef.current?.scrollToPos(props.selectedPos, 'nearest');
  }, [props.selectedPos, height, rowH]);

  const onScroll = (e: Event) => {
    const el = e.currentTarget as HTMLDivElement;
    atBottom.current = el.scrollTop + el.clientHeight >= el.scrollHeight - rowH;
    setScrollTop(el.scrollTop);
  };

  const start = Math.max(0, Math.floor(scrollTop / rowH) - OVERSCAN);
  const end = Math.min(total, Math.ceil((scrollTop + height) / rowH) + OVERSCAN);
  const rows = [];
  for (let pos = start; pos < end; pos++) {
    const e = entries[indices[pos]];
    rows.push(
      <Row
        key={`${e.sourceId}:${e.lineNo}`}
        pos={pos}
        e={e}
        selected={pos === props.selectedPos}
        flash={e === props.flash}
        onSelect={props.onSelect}
        highlight={props.highlight}
        highlightMax={props.highlightMax}
        timeMode={props.timeMode}
        withDate={props.withDate}
        cols={props.cols}
        source={props.sources.get(e.sourceId)}
      />,
    );
  }

  return (
    <>
      {!compact && <ColumnHeader cols={cols} timeMode={props.timeMode} grid={grid} width={width} />}
      <div
        class={compact ? 'lv-list lv-compact' : 'lv-list'}
        style={{ '--lv-cols': grid, '--lv-row-h': `${rowH}px` }}
        ref={ref}
        onScroll={onScroll}
        tabIndex={0}
        role="grid"
        aria-label="Log entries"
      >
        <div class="lv-list-inner" style={{ height: `${total * rowH}px` }}>
          <div class="lv-list-rows" style={{ transform: `translateY(${start * rowH}px)` }}>{rows}</div>
        </div>
      </div>
    </>
  );
}

function Row(props: {
  pos: number;
  e: LogEntry;
  selected: boolean;
  flash: boolean;
  onSelect: (e: LogEntry | null) => void;
  highlight: RegExp | null;
  highlightMax?: number;
  timeMode: TimeMode;
  withDate: boolean;
  cols: Columns;
  source?: SourceInfo;
}) {
  const { e, cols } = props;
  const cls = `lv-row lv-l-${e.level}${props.selected ? ' lv-sel' : ''}${props.flash ? ' lv-flash' : ''}`;
  const hasError = Boolean(e.exception || e.stackText);
  return (
    <div
      class={cls}
      role="row"
      aria-selected={props.selected}
      data-pos={props.pos}
      onClick={() => {
        // Selecting text inside a row should not open or close the details panel.
        if (!document.getSelection()?.isCollapsed) return;
        props.onSelect(props.selected ? null : e);
      }}
    >
      {cols.time && (
        <span class={`lv-c-time${e.tsInherited ? ' lv-dim' : ''}`} title={e.tsText}>
          {formatTime(e.tsMs, props.timeMode, props.withDate)}
        </span>
      )}
      {cols.level && <span class="lv-c-level">{e.level !== 'OTHER' && <span class={`lv-lvl lv-lvl-${e.level}`}>{e.level}</span>}</span>}
      {cols.source && (
        <span class="lv-c-src" title={props.source?.label}>
          <i class="lv-dot" style={{ background: props.source?.color }} />
          {props.source?.label}
        </span>
      )}
      {cols.logger && (
        <span class="lv-c-logger" title={e.logger}>
          {visibleControls(abbreviateLogger(e.logger))}
        </span>
      )}
      {cols.thread && (
        <span class="lv-c-thread" title={e.thread}>
          {visibleControls(e.thread)}
        </span>
      )}
      <span class="lv-c-msg">
        {hasError && <span class="lv-badge lv-badge-exc" title="Has stack trace">EXC</span>}
        {e.json && mayContainJson(e.message) && <span class="lv-badge" title="Message contains JSON">{'{}'}</span>}
        <Pieces pieces={highlightPieces(listText(e.message), props.highlight, props.highlightMax ?? 20)} />
      </span>
    </div>
  );
}
