import { useRef, useState } from 'preact/hooks';
import { Brand, Icon } from './icons';

function LogFolder() {
  return (
    <svg class="lv-folder" viewBox="0 0 196 118" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="lv-cover" x2="0" y2="1">
          <stop stop-color="#ff7451" />
          <stop offset="1" stop-color="#e94229" />
        </linearGradient>
      </defs>
      <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <path d="M22 43h8m-4-4v8m136-24h6m-3-3v6m4 53h10m-5-5v10" />
        <path d="M35 86h-9m4 7h-5m137-40h12" />
      </g>
      <path d="M49 94 41 35q-1-8 7-8h28q4 0 7 4l5 6h55q7 0 7 7v50z" fill="#c63722" stroke="#ae2e1c" />
      <g stroke="#c7cbd2">
        <rect x="54" y="21" width="79" height="73" rx="5" fill="#f3f4f6" transform="rotate(-9 54 21)" />
        <g transform="rotate(7 109 56)">
          <rect x="69" y="12" width="77" height="78" rx="5" fill="white" />
          <path d="M82 25h34m-34 9h52m-52 9h43m-43 9h48" stroke-width="3" stroke-linecap="round" />
          <path d="M82 25h11" stroke="#ed4a30" stroke-width="3" stroke-linecap="round" />
        </g>
      </g>
      <path d="M49 105q-5 0-5-6l-5-38q-1-7 6-7h105q7 0 6 7l-6 38q-1 6-6 6z" fill="url(#lv-cover)" stroke="#d33b21" />
      <path d="M43 56h109" stroke="#ffac81" stroke-linecap="round" />
      <path d="m85 71 8 8-8 8m13 0h12" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function EmptyState(props: { onFiles: (files: File[]) => void; onPaste: (text: string) => void; onSample: () => void }) {
  const [text, setText] = useState('');
  const canOpen = Boolean(text.trim());
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div class="lv-empty">
      <header class="lv-header">
        <Brand />
        <span class="lv-privacy"><Icon name="shield" /> Nothing is uploaded anywhere.</span>
      </header>
      <main class="lv-open">
        <div class="lv-dropzone" onClick={() => fileRef.current?.click()}>
          <LogFolder />
          <h1>Drop log files here</h1>
          <p>JSON, NDJSON, or plain text. Multiple files merge by timestamp.</p>
          <div class="lv-open-actions">
            <button type="button" class="lv-btn lv-primary"><Icon name="folder" /> Choose files</button>
            <button type="button" class="lv-btn" onClick={(e) => { e.stopPropagation(); props.onSample(); }}>
              <Icon name="file" /> Open sample log
            </button>
          </div>
        </div>
        <input ref={fileRef} type="file" multiple hidden onChange={(e) => props.onFiles(Array.from(e.currentTarget.files ?? []))} />
        <div class="lv-or">or</div>
        <label class="lv-paste-label" for="lv-paste">Paste log text</label>
        <div class="lv-paste">
          <textarea
            id="lv-paste"
            rows={4}
            spellcheck={false}
            placeholder={'{"level":"INFO","message":"Service started"}\n{"level":"WARN","message":"Retrying request"}'}
            value={text}
            onInput={(e) => setText(e.currentTarget.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && canOpen) props.onPaste(text);
            }}
          />
          <div class="lv-paste-actions">
            <span class="lv-dim">
              <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>{canOpen ? 'Enter' : 'V'}</kbd> {canOpen ? 'to open' : 'to paste anywhere'}
            </span>
            <button type="button" class="lv-btn lv-primary" disabled={!canOpen} onClick={() => props.onPaste(text)}>
              Open pasted text <Icon name="enter" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
