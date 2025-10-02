// src/services/mediaStore.js
import * as FileSystem from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import localforage from 'localforage';
import { v4 as uuidv4 } from 'uuid';

const db = SQLite.openDatabase('gallery.db');

db.transaction(tx => {
  tx.executeSql(`CREATE TABLE IF NOT EXISTS images (
    id TEXT PRIMARY KEY,
    uri TEXT,
    caption TEXT,
    createdAt INTEGER
  );`);
});

// helper for mobile: copy to app document dir
async function _saveFileMobile(srcUri) {
  const id = uuidv4();
  const ext = srcUri.split('.').pop().split('?')[0] || 'jpg';
  const dest = `${FileSystem.documentDirectory}images/${id}.${ext}`;
  await FileSystem.makeDirectoryAsync(`${FileSystem.documentDirectory}images/`, { intermediates: true }).catch(()=>{});
  await FileSystem.copyAsync({ from: srcUri, to: dest });
  return dest;
}

// web: store blob in localforage and return special uri
async function _saveFileWeb(srcUri) {
  // expo-image-picker on web may return base64 or blob url; to be robust we fetch.
  const res = await fetch(srcUri);
  const blob = await res.blob();
  const id = uuidv4();
  await localforage.setItem(`image-${id}`, blob);
  // uri for web retrieval
  return `localforage://image-${id}`;
}

async function saveImage(uri) {
  if (Platform.OS === 'web') {
    const storedUri = await _saveFileWeb(uri);
    const id = uuidv4();
    const createdAt = Date.now();
    await localforage.setItem(`meta-${id}`, { id, uri: storedUri, caption: '', createdAt });
    return { id, uri: storedUri, caption: '', createdAt };
  } else {
    const dest = await _saveFileMobile(uri);
    const id = uuidv4();
    const createdAt = Date.now();
    return new Promise((res, rej) => {
      db.transaction(tx => {
        tx.executeSql('INSERT INTO images (id, uri, caption, createdAt) VALUES (?, ?, ?, ?);', [id, dest, '', createdAt],
          (_, __) => res({ id, uri: dest, caption: '', createdAt }),
          (_, error) => { rej(error); return false; }
        );
      });
    });
  }
}

function getAll() {
  if (Platform.OS === 'web') {
    // get all meta entries from localforage
    return localforage.keys().then(keys => {
      const metaKeys = keys.filter(k => k.startsWith('meta-'));
      return Promise.all(metaKeys.map(k => localforage.getItem(k)));
    }).then(results => results.sort((a,b)=>b.createdAt - a.createdAt));
  } else {
    return new Promise((res, rej) => {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM images ORDER BY createdAt DESC;', [], (_, { rows }) => {
          res(rows._array);
        }, (_, err) => { rej(err); return false; });
      });
    });
  }
}

function getById(id) {
  if (Platform.OS === 'web') {
    return localforage.getItem(`meta-${id}`);
  } else {
    return new Promise((res, rej) => {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM images WHERE id = ?;', [id], (_, { rows }) => {
          res(rows._array[0]);
        }, (_, err) => { rej(err); return false; });
      });
    });
  }
}

function updateCaption(id, caption) {
  if (Platform.OS === 'web') {
    return localforage.getItem(`meta-${id}`).then(meta => {
      if (!meta) throw new Error('not found');
      meta.caption = caption;
      return localforage.setItem(`meta-${id}`, meta);
    });
  } else {
    return new Promise((res, rej) => {
      db.transaction(tx => {
        tx.executeSql('UPDATE images SET caption = ? WHERE id = ?;', [caption, id], () => res(true), (_, err) => { rej(err); return false; });
      });
    });
  }
}

async function readWebImageBlobUri(storedUri) {
  // converts "localforage://image-<id>" -> object URL
  if (!storedUri || !storedUri.startsWith('localforage://')) return storedUri;
  const key = storedUri.replace('localforage://', '');
  const blob = await localforage.getItem(key);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}

export default {
  saveImage,
  getAll,
  getById,
  updateCaption,
  readWebImageBlobUri
};
