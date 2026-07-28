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
  normaliserTexte,
} from './dsn-blocks'

/** Longueur maximale de la rubrique S20.G00.05.009 (type X, [1,15]). */
export const IDENTIFIANT_METIER_MAX = 15

export interface GenerationParams {
  entreprise: Entreprise
  etablissement: Etablissement
  contact: ContactEmetteur
  individu: IndividuNonSalarie
  numeroOrdre: number
  dateSignalement: string // JJMMAAAA - utilise pour le nom de fichier
  referenceMetier?: string // reference libre saisie ; a defaut, le SIREN est utilise
  modeTest?: boolean // true = envoi de test, false = reel
}

/**
 * Construit l'identifiant metier (S20.G00.05.009) : [prefixe]-[numero d'ordre].
 * Le prefixe est la reference saisie par l'utilisateur si elle est renseignee,
 * sinon le SIREN. Le numero d'ordre en suffixe rend l'identifiant unique par
 * etablissement, y compris si la meme reference est reutilisee.
 */
export function construireIdentifiantMetier(
  siren: string,
  numeroOrdre: number,
  referenceMetier?: string,
): string {
  const reference = (referenceMetier || '').trim()
  const prefixe = reference ? normaliserTexte(reference) : siren
  const identifiant = `${prefixe}-${String(numeroOrdre)}`

  if (identifiant.length > IDENTIFIANT_METIER_MAX) {
    throw new Error(
      `Identifiant metier trop long : "${identifiant}" fait ${identifiant.length} caracteres ` +
      `alors que la rubrique S20.G00.05.009 en accepte ${IDENTIFIANT_METIER_MAX} au maximum. ` +
      `Raccourcissez la reference.`,
    )
  }

  return identifiant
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
    referenceMetier,
    modeTest = false,
  } = params

  const dateConstitution = dateAujourdhuiJJMMAAAA()
  const identifiantMetier = construireIdentifiantMetier(entreprise.siren, numeroOrdre, referenceMetier)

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
