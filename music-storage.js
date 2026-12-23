/* Audio is private to this origin. Only an explicit Keep action writes a Blob.
   Project favourites are independent keys, so they never rewrite the music. */
(() => {
  const FAVORITE = '303-404/music/favorite/';
  const DB = '303-404/music', TAKES = 'takes';
  const favorite = (storage, id) => storage.getItem(FAVORITE + id) === '1';
  function setFavorite(storage, id, value) {
    if (value) storage.setItem(FAVORITE + id, '1');
    else storage.removeItem(FAVORITE + id);
  }

  function transact(mode, operation) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open(DB, 1);
      let blocked = false;
      open.onblocked = () => { blocked = true; reject(new Error('Storage blocked')); };
      open.onerror = () => reject(open.error);
      open.onupgradeneeded = () => {
        if (blocked) { open.transaction.abort(); return; }
        open.result.createObjectStore(TAKES, { keyPath: 'id', autoIncrement: true });
      };
      open.onsuccess = () => {
        const db = open.result;
        try {
          if (blocked) return;
          const tx = db.transaction(TAKES, mode);
          tx.onabort = () => reject(tx.error);
          const request = operation(tx.objectStore(TAKES));
          // A successful request can still be rolled back on quota failure.
          tx.oncomplete = () => resolve(request.result);
        } catch (error) { reject(error); }
        finally { db.close(); }
      };
    });
  }
  const validTake = take => take && take.blob instanceof Blob && take.blob.size > 0 &&
    ['webm', 'ogg', 'm4a'].includes(take.extension) && typeof take.name === 'string' &&
    take.name.trim() && Number.isSafeInteger(take.number) && take.number > 0 &&
    Number.isSafeInteger(take.createdAt) && Number.isFinite(new Date(take.createdAt).getTime());
  async function keepTake({ blob, extension, name, number, createdAt, source }) {
    const take = { blob, extension, name, number, createdAt, source };
    if (!validTake(take)) throw new Error('Invalid recording');
    return transact('readwrite', store => store.add(take));
  }
  async function listTakes() {
    const entries = await transact('readonly', store => store.getAll());
    const takes = entries.filter(t => validTake(t) && Number.isSafeInteger(t.id) && t.id > 0);
    takes.sort((a, b) => b.createdAt - a.createdAt || b.id - a.id);
    return { takes, damaged: entries.length - takes.length };
  }
  async function hasTake(id, createdAt) {
    const entry = await transact('readonly', store => store.get(id));
    return !!validTake(entry) && entry.createdAt === createdAt;
  }
  const removeTake = id => transact('readwrite', store => store.delete(id));
  globalThis.DCMusicStorage = { FAVORITE, favorite, setFavorite, keepTake, listTakes, hasTake, removeTake };
})();
