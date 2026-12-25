import { deleteTake, familyUrl, saveTake } from './core/family';
import { linesToRecord } from './core/voice';

const BTN = 'font:700 16px Heebo,Arial,sans-serif;border:0;border-radius:12px;padding:10px 14px;margin-left:8px;color:#fff;cursor:pointer;';

function button(text: string, color: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.textContent = text;
  b.style.cssText = `${BTN}background:${color};`;
  b.addEventListener('click', onClick);
  return b;
}

/** A screen for grown-ups: record any fixed line in a family voice. A recording replaces the narrator for that line. */
export function openParents(): void {
  if (document.getElementById('parents')) return;
  const root = document.createElement('div');
  root.id = 'parents';
  root.style.cssText = 'position:fixed;inset:0;z-index:20;background:#2b2150;color:#fff;font:400 17px/1.5 Heebo,Arial,sans-serif;overflow:auto;padding:20px 24px;';
  let recorder: MediaRecorder | null = null;

  const head = document.createElement('div');
  head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;';
  const title = document.createElement('h2');
  title.textContent = 'Family voices';
  title.style.cssText = 'margin:0;font-size:26px;';
  head.append(title, button('Close', '#7a5cc4', () => {
    recorder?.stop();
    root.remove();
  }));
  const info = document.createElement('p');
  info.textContent = 'Record a line in your own voice and Omer will hear you instead of the narrator. Recordings stay on this device.';
  info.style.cssText = 'margin:0 0 14px;opacity:0.85;';
  root.append(head, info);

  for (const [key, text] of linesToRecord()) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,0.15);';
    const line = document.createElement('div');
    line.textContent = text;
    line.style.cssText = 'flex:1;';
    const play = button('Play', '#3fb5d9', () => {
      const url = familyUrl(key);
      if (url) void new Audio(url).play();
    });
    const del = button('Delete', '#c4566a', () => {
      void deleteTake(key).then(refresh);
    });
    const rec = button('Record', '#2f9e7e', () => {
      if (recorder) {
        recorder.stop();
        return;
      }
      if (!navigator.mediaDevices) {
        info.textContent = 'The microphone is not available here. Open the game on this computer, or over a secure address.';
        return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        const chunks: Blob[] = [];
        const active = new MediaRecorder(stream);
        recorder = active;
        rec.textContent = 'Stop';
        active.ondataavailable = (e) => chunks.push(e.data);
        active.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          recorder = null;
          rec.textContent = 'Record';
          void saveTake(key, new Blob(chunks, { type: active.mimeType })).then(refresh);
        };
        active.start();
      }, () => {
        info.textContent = 'The microphone was not allowed. Allow it in the browser and try again.';
      });
    });
    const refresh = (): void => {
      const has = familyUrl(key) !== undefined;
      play.style.display = has ? '' : 'none';
      del.style.display = has ? '' : 'none';
    };
    refresh();
    row.append(line, rec, play, del);
    root.append(row);
  }
  document.body.append(root);
}
