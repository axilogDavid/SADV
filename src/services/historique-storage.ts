/**
 * Service de stockage de l'historique des signalements via IndexedDB.
 */

import type { SignalementSADV } from '../models/interfaces'

const DB_NAME = 'sadv_db'
const DB_VERSION = 1
const STORE_NAME = 'signalements'

function ouvrirDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('createdAt', 'createdAt', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function getListe(): Promise<SignalementSADV[]> {
  const db = await ouvrirDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const index = store.index('createdAt')
    const request = index.openCursor(null, 'prev') // desc par createdAt
    const results: SignalementSADV[] = []

    request.onsuccess = () => {
      const cursor = request.result
      if (cursor) {
        results.push(cursor.value as SignalementSADV)
        cursor.continue()
      } else {
        resolve(results)
      }
    }
    request.onerror = () => reject(request.error)
  })
}

export async function getSignalement(id: string): Promise<SignalementSADV | null> {
  const db = await ouvrirDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.get(id)

    request.onsuccess = () => resolve((request.result as SignalementSADV) ?? null)
    request.onerror = () => reject(request.error)
  })
}

export async function sauvegarder(signalement: SignalementSADV): Promise<void> {
  const db = await ouvrirDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = store.put(signalement)

    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function supprimer(id: string): Promise<void> {
  const db = await ouvrirDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = store.delete(id)

    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}
