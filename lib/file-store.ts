/**
 * Keeps the real bytes of uploaded files in the browser's IndexedDB, so they survive a refresh and
 * can be previewed and downloaded later. Without a backend this is the only place a file can live:
 * it stays on this device and browser, and clearing site data removes it.
 */

const DB_NAME = "planwise-files";
const STORE_NAME = "files";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Runs one request on the file store and resolves with its result. */
async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const database = await openDatabase();

  return new Promise<T>((resolve, reject) => {
    const request = action(database.transaction(STORE_NAME, mode).objectStore(STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).finally(() => database.close());
}

/** Saves a file under an id. Rejects when the browser has no room or blocks storage. */
export function putFile(id: string, file: Blob): Promise<IDBValidKey> {
  return run("readwrite", (store) => store.put(file, id));
}

/** The saved file, or `null` when nothing is stored under that id. */
export async function getFile(id: string): Promise<Blob | null> {
  return (await run<Blob | undefined>("readonly", (store) => store.get(id))) ?? null;
}

export function deleteFile(id: string): Promise<undefined> {
  return run("readwrite", (store) => store.delete(id));
}

/** Removes every saved file at once by deleting the whole database. Resolves when it is gone or when the browser is still closing connections. */
export function deleteAllFiles(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onblocked = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
