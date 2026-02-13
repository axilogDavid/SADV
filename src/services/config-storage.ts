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
