/**
 * Service de stockage de la configuration (entreprises, etablissements, contact)
 * via localStorage.
 */

import type { Entreprise, Etablissement, ContactEmetteur } from '../models/interfaces'

const KEY_ENTREPRISES = 'sadv_entreprises'
const KEY_ETABLISSEMENTS = 'sadv_etablissements'
const KEY_CONTACT = 'sadv_contact'
const KEY_COMPTEUR_PREFIX = 'sadv_compteur_'

function lire<T>(key: string, defaut: T): T {
  const raw = localStorage.getItem(key)
  if (!raw) return defaut
  try {
    return JSON.parse(raw) as T
  } catch {
    return defaut
  }
}

function ecrire<T>(key: string, valeur: T): void {
  localStorage.setItem(key, JSON.stringify(valeur))
}

// === Entreprises ===

export function getEntreprises(): Entreprise[] {
  return lire<Entreprise[]>(KEY_ENTREPRISES, [])
}

export function getEntreprise(id: string): Entreprise | null {
  return getEntreprises().find(e => e.id === id) ?? null
}

export function sauvegarderEntreprise(entreprise: Entreprise): void {
  const liste = getEntreprises()
  const index = liste.findIndex(e => e.id === entreprise.id)
  if (index >= 0) {
    liste[index] = entreprise
  } else {
    liste.push(entreprise)
  }
  ecrire(KEY_ENTREPRISES, liste)
}

export function supprimerEntreprise(id: string): void {
  const liste = getEntreprises().filter(e => e.id !== id)
  ecrire(KEY_ENTREPRISES, liste)
  // Supprimer aussi les etablissements associes
  const etabs = getEtablissements().filter(e => e.entrepriseId !== id)
  ecrire(KEY_ETABLISSEMENTS, etabs)
}

// === Etablissements ===

export function getEtablissements(): Etablissement[] {
  return lire<Etablissement[]>(KEY_ETABLISSEMENTS, [])
}

export function getEtablissementsParEntreprise(entrepriseId: string): Etablissement[] {
  return getEtablissements().filter(e => e.entrepriseId === entrepriseId)
}

export function getEtablissement(id: string): Etablissement | null {
  return getEtablissements().find(e => e.id === id) ?? null
}

export function sauvegarderEtablissement(etablissement: Etablissement): void {
  const liste = getEtablissements()
  const index = liste.findIndex(e => e.id === etablissement.id)
  if (index >= 0) {
    liste[index] = etablissement
  } else {
    liste.push(etablissement)
  }
  ecrire(KEY_ETABLISSEMENTS, liste)
}

export function supprimerEtablissement(id: string): void {
  const liste = getEtablissements().filter(e => e.id !== id)
  ecrire(KEY_ETABLISSEMENTS, liste)
}

// === Contact emetteur ===

export function getContact(): ContactEmetteur | null {
  return lire<ContactEmetteur | null>(KEY_CONTACT, null)
}

export function sauvegarderContact(contact: ContactEmetteur): void {
  ecrire(KEY_CONTACT, contact)
}

// === Compteur d'ordre ===

export function getProchainNumeroOrdre(siret: string): number {
  const key = KEY_COMPTEUR_PREFIX + siret
  const current = lire<number>(key, 0)
  return current + 1
}

export function incrementerNumeroOrdre(siret: string): void {
  const key = KEY_COMPTEUR_PREFIX + siret
  const current = lire<number>(key, 0)
  ecrire(key, current + 1)
}

// === Export / Import configuration ===

interface ConfigExport {
  version: number
  exportDate: string
  entreprises: Entreprise[]
  etablissements: Etablissement[]
  contact: ContactEmetteur | null
  compteurs: Record<string, number>
}

export function exporterConfig(): string {
  const compteurs: Record<string, number> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(KEY_COMPTEUR_PREFIX)) {
      const siret = key.substring(KEY_COMPTEUR_PREFIX.length)
      compteurs[siret] = lire<number>(key, 0)
    }
  }

  const data: ConfigExport = {
    version: 1,
    exportDate: new Date().toISOString(),
    entreprises: getEntreprises(),
    etablissements: getEtablissements(),
    contact: getContact(),
    compteurs,
  }

  return JSON.stringify(data, null, 2)
}

export function importerConfig(json: string): void {
  let data: ConfigExport
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('Le fichier n\'est pas un JSON valide.')
  }

  if (!data || data.version !== 1) {
    throw new Error('Format de fichier non reconnu (version manquante ou invalide).')
  }
  if (!Array.isArray(data.entreprises) || !Array.isArray(data.etablissements)) {
    throw new Error('Format de fichier invalide (entreprises ou etablissements manquants).')
  }

  ecrire(KEY_ENTREPRISES, data.entreprises)
  ecrire(KEY_ETABLISSEMENTS, data.etablissements)

  if (data.contact) {
    ecrire(KEY_CONTACT, data.contact)
  } else {
    localStorage.removeItem(KEY_CONTACT)
  }

  // Supprimer les anciens compteurs puis ecrire les nouveaux
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i)
    if (key && key.startsWith(KEY_COMPTEUR_PREFIX)) {
      localStorage.removeItem(key)
    }
  }
  if (data.compteurs && typeof data.compteurs === 'object') {
    for (const [siret, valeur] of Object.entries(data.compteurs)) {
      ecrire(KEY_COMPTEUR_PREFIX + siret, valeur)
    }
  }
}
