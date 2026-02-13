/**
 * Generateur de fichier DSN SADV nature 06.
 * Assemble les 9 blocs dans l'ordre impose : S10 → S20 → S21 → S89 → S90
 */

import type { Entreprise, Etablissement, ContactEmetteur, IndividuNonSalarie } from '../models/interfaces'
import {
  blocEnvoi,
  blocEmetteur,
  blocContactEmetteur,
  blocSignalAmorcage,
  blocEntreprise,
  blocEtablissement,
  blocIndividuNonSalarie,
  blocTotal,
  dateAujourdhuiJJMMAAAA,
} from './dsn-blocks'

export interface GenerationParams {
  entreprise: Entreprise
  etablissement: Etablissement
  contact: ContactEmetteur
  individu: IndividuNonSalarie
  numeroOrdre: number
  dateSignalement: string // JJMMAAAA - utilise pour le nom de fichier
  modeTest?: boolean // true = envoi de test, false = reel
}

/**
 * Genere le contenu complet du fichier DSN SADV nature 06.
 * Retourne le contenu en UTF-8 avec terminaisons CRLF.
 */
export function genererDSN(params: GenerationParams): string {
  const {
    entreprise,
    etablissement,
    contact,
    individu,
    numeroOrdre,
    modeTest = false,
  } = params

  const dateConstitution = dateAujourdhuiJJMMAAAA()
  // Identifiant metier : SIREN (9 car.) + tiret + numero ordre sans zeros = max 15 car.
  const identifiantMetier = `${entreprise.siren}-${String(numeroOrdre)}`

  // Assembler tous les blocs dans l'ordre
  const lignes: string[] = []

  // S10.G00.00 - Envoi
  lignes.push(...blocEnvoi({
    codeEssaiReel: modeTest ? '01' : '02',
    pointDepot: '01', // net-entreprises.fr
    typeEnvoi: '01',  // envoi normal
  }))

  // S10.G00.01 - Emetteur
  lignes.push(...blocEmetteur(entreprise, etablissement.nic))

  // S10.G00.02 - Contact Emetteur
  lignes.push(...blocContactEmetteur(contact))

  // S20.G00.05 - Declaration (Signal Amorcage SADV)
  lignes.push(...blocSignalAmorcage({
    typeDeclaration: '01', // declaration normale
    numeroOrdre,
    dateConstitution,
    identifiantMetier,
  }))

  // S20.G00.07 - Contact chez le declare : bloc facultatif, non inclus

  // S21.G00.06 - Entreprise
  const nicSiege = etablissement.nic
  lignes.push(...blocEntreprise(entreprise, nicSiege))

  // S21.G00.11 - Etablissement
  lignes.push(...blocEtablissement(etablissement))

  // S89.G00.91 - Individu non salarie
  lignes.push(...blocIndividuNonSalarie(individu))

  // Le nombre total de rubriques inclut les 2 lignes du bloc S90 lui-meme
  const nombreRubriques = lignes.length + 2

  // S90.G00.90 - Total de l'envoi
  lignes.push(...blocTotal(nombreRubriques))

  // Joindre avec CRLF
  return lignes.join('\r\n') + '\r\n'
}

/**
 * Genere le nom du fichier DSN selon les conventions.
 */
export function genererNomFichier(
  siret: string,
  numeroOrdre: number,
  date: string,
): string {
  const num = String(numeroOrdre).padStart(6, '0')
  return `${siret}-06-${num}-${date}.dsn`
}
