import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Icon } from './icons';

export function AddSourceDialog(props: {
  canFetchUrls: boolean;
  onFiles: (files: File[]) => void;
  onUrls: (urls: string[]) => void;
  onPaste: (text: string) => void;
  onClose: () => void;
}) {
  const [urls, setUrls] = useState('');
  const [pasted, setPasted] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const addFiles = (files: FileList | null | undefined) => {
    if (!files?.length) return;
    props.onFiles(Array.from(files));
    props.onClose();
  };

  const submit = () => {
    const list = urls.split(/\s+/).map((u) => u.trim()).filter(Boolean);
    if (list.length) props.onUrls(list);
    if (pasted.trim()) props.onPaste(pasted);
    props.onClose();
  };

  return (
    <dialog class="lv-modal-backdrop" ref={dialogRef} aria-label="Add log" onCancel={props.onClose} onMouseDown={(e) => e.target === e.currentTarget && props.onClose()}>
      <div class="lv-modal">
        <div class="lv-modal-title">
          <h2>Add log</h2>
          <button type="button" class="lv-icon-btn" aria-label="Close dialog" onClick={props.onClose}><Icon name="close" /></button>
        </div>
        <p class="lv-dim">LogPane merges new entries with your open logs by timestamp.</p>

        <div
          class={`lv-dropzone${dragOver ? ' lv-over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragOver(false);
            addFiles(e.dataTransfer?.files);
          }}
        >
          <Icon name="folder" /> Drop log files here or
          <button type="button" class="lv-btn" onClick={() => fileRef.current?.click()}>
            Choose files
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            accept=".log,.txt,.json,.jsonl,.ndjson,text/plain,application/json"
            onChange={(e) => addFiles(e.currentTarget.files)}
          />
        </div>

        {props.canFetchUrls && (
          <label class="lv-field">
            <span>Raw log URLs</span>
            <textarea
              autoFocus
              class="lv-input"
              rows={3}
              spellcheck={false}
              placeholder="One URL per line from this domain"
              value={urls}
              onInput={(e) => setUrls((e.currentTarget as HTMLTextAreaElement).value)}
            />
            <small class="lv-dim">Console pod log links convert to Raw URLs automatically.</small>
          </label>
        )}

        <label class="lv-field">
          <span>Paste log text</span>
          <textarea
            autoFocus={!props.canFetchUrls}
            class="lv-input"
            placeholder="JSON, NDJSON, or plain text"
            rows={4}
            spellcheck={false}
            value={pasted}
            onInput={(e) => setPasted((e.currentTarget as HTMLTextAreaElement).value)}
          />
        </label>

        <div class="lv-modal-actions">
          <button type="button" class="lv-btn" onClick={props.onClose}>
            Cancel
          </button>
          <button type="button" class="lv-btn lv-primary" disabled={!urls.trim() && !pasted.trim()} onClick={submit}>
            Add
          </button>
        </div>
      </div>
    </dialog>
  );
}
