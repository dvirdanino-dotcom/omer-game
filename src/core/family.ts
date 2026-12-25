/** Family voice recordings. They stay on this device, in the browser's own storage. */
const DB = 'omer-family-voice';
const STORE = 'takes';

const urls = new Map<string, string>();

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('storage unavailable'));
  });
}

function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = work(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error('storage failed'));
      }),
  );
}

function remember(key: string, blob: Blob): void {
  const old = urls.get(key);
  if (old) URL.revokeObjectURL(old);
  urls.set(key, URL.createObjectURL(blob));
}

export async function loadFamily(): Promise<void> {
  try {
    const keys = await run('readonly', (s) => s.getAllKeys());
    const blobs = await run<Blob[]>('readonly', (s) => s.getAll());
    keys.forEach((k, i) => {
      const blob = blobs[i];
      if (blob) remember(String(k), blob);
    });
  } catch {
    // Without storage the game uses the built-in voice.
  }
}

export const familyUrl = (key: string): string | undefined => urls.get(key);

export async function saveTake(key: string, blob: Blob): Promise<void> {
  await run('readwrite', (s) => s.put(blob, key));
  remember(key, blob);
}

export async function deleteTake(key: string): Promise<void> {
  await run('readwrite', (s) => s.delete(key));
  const old = urls.get(key);
  if (old) URL.revokeObjectURL(old);
  urls.delete(key);
}
