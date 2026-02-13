/**
 * Definitions des blocs et rubriques DSN pour SADV nature 06 (P26V01).
 * Rubriques conformes au cahier technique P26V01.
 */

import type { Entreprise, Etablissement, ContactEmetteur, IndividuNonSalarie } from '../models/interfaces'

/** Formate une ligne DSN: S[section].G[group].[field],'[valeur]' */
export function formatLigne(rubrique: string, valeur: string): string {
  return `${rubrique},'${valeur}'`
}

/**
 * Normalise un texte pour la DSN : supprime les accents et met en majuscules.
 * Les champs d'identite DSN n'acceptent pas les caracteres accentues.
 */
export function normaliserTexte(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
}

/** Retourne la date du jour au format JJMMAAAA */
export function dateAujourdhuiJJMMAAAA(): string {
  const d = new Date()
  const jj = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const aaaa = String(d.getFullYear())
  return `${jj}${mm}${aaaa}`
}

/** Retourne le 1er du mois courant au format JJMMAAAA (pour date mois principal declare) */
export function dateMoisPrincipalJJMMAAAA(): string {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const aaaa = String(d.getFullYear())
  return `01${mm}${aaaa}`
}

// === S10.G00.00 - Envoi ===

export interface EnvoiParams {
  codeEssaiReel: '01' | '02' // 01=essai, 02=reel
  pointDepot: '01' | '02'     // 01=net-entreprises.fr
  typeEnvoi: '01' | '02'      // 01=normal, 02=neant
}

export function blocEnvoi(params: EnvoiParams): string[] {
  const lignes: string[] = []
  lignes.push(formatLigne('S10.G00.00.001', 'SADV Generator'))      // Nom du logiciel
  lignes.push(formatLigne('S10.G00.00.002', 'SADV Generator'))      // Nom de l'editeur
  lignes.push(formatLigne('S10.G00.00.003', '1.0.0'))               // Version du logiciel
  lignes.push(formatLigne('S10.G00.00.005', params.codeEssaiReel))  // Code essai/reel
  lignes.push(formatLigne('S10.G00.00.006', 'P26V01'))              // Version de la norme
  lignes.push(formatLigne('S10.G00.00.007', params.pointDepot))     // Point de depot
  lignes.push(formatLigne('S10.G00.00.008', params.typeEnvoi))      // Type de l'envoi
  return lignes
}

// === S10.G00.01 - Emetteur ===

export function blocEmetteur(entreprise: Entreprise, nicEmetteur: string): string[] {
  const lignes: string[] = []
  lignes.push(formatLigne('S10.G00.01.001', entreprise.siren))
  lignes.push(formatLigne('S10.G00.01.002', nicEmetteur))
  lignes.push(formatLigne('S10.G00.01.003', normaliserTexte(entreprise.raisonSociale)))
  lignes.push(formatLigne('S10.G00.01.004', normaliserTexte(entreprise.adresseVoie)))
  lignes.push(formatLigne('S10.G00.01.005', entreprise.codePostal))
  lignes.push(formatLigne('S10.G00.01.006', normaliserTexte(entreprise.commune)))
  if (entreprise.adresseComplement) {
    lignes.push(formatLigne('S10.G00.01.009', normaliserTexte(entreprise.adresseComplement)))
  }
  return lignes
}

// === S10.G00.02 - Contact Emetteur ===
// ATTENTION: .003 n'existe pas dans P26V01. .002 = nom ET prenom combines.
// .004 = email, .005 = telephone (pas l'inverse)

export function blocContactEmetteur(contact: ContactEmetteur): string[] {
  const lignes: string[] = []
  const nomPrenom = normaliserTexte(`${contact.nom} ${contact.prenom}`)
  lignes.push(formatLigne('S10.G00.02.001', contact.civilite))       // Code civilite
  lignes.push(formatLigne('S10.G00.02.002', nomPrenom))              // Nom et prenom
  lignes.push(formatLigne('S10.G00.02.004', contact.email))          // Adresse mel
  lignes.push(formatLigne('S10.G00.02.005', contact.telephone))      // Adresse telephonique
  return lignes
}

// === S20.G00.05 - Declaration (Signal Amorcage SADV) ===

export interface SignalAmorcageParams {
  typeDeclaration: '01' | '02'   // 01=normale, 02=annule et remplace
  numeroOrdre: number
  dateConstitution: string       // JJMMAAAA
  identifiantMetier?: string     // identifiant unique (max 15 car.)
}

export function blocSignalAmorcage(params: SignalAmorcageParams): string[] {
  const lignes: string[] = []
  lignes.push(formatLigne('S20.G00.05.001', '08'))                                            // Nature: SADV
  lignes.push(formatLigne('S20.G00.05.002', params.typeDeclaration))                          // Type declaration
  lignes.push(formatLigne('S20.G00.05.003', '11'))                                            // Numero de fraction
  lignes.push(formatLigne('S20.G00.05.004', String(params.numeroOrdre)))                       // Numero d'ordre (sans zeros non significatifs)
  lignes.push(formatLigne('S20.G00.05.007', params.dateConstitution))                         // Date constitution
  if (params.identifiantMetier) {
    lignes.push(formatLigne('S20.G00.05.009', params.identifiantMetier))                      // Identifiant metier
  }
  lignes.push(formatLigne('S20.G00.05.011', '06'))                                            // Nature evenement: Appel taux PAS individu non salarie
  return lignes
}

// === S20.G00.07 - Contact chez le declare ===
// Structure: .001=nom, .002=telephone, .003=email (PAS civilite/nom/prenom)

export function blocContactDeclare(contact: ContactEmetteur): string[] {
  const lignes: string[] = []
  const nomPrenom = normaliserTexte(`${contact.nom} ${contact.prenom}`)
  lignes.push(formatLigne('S20.G00.07.001', nomPrenom))          // Nom et prenom
  lignes.push(formatLigne('S20.G00.07.002', contact.telephone))  // Telephone
  lignes.push(formatLigne('S20.G00.07.003', contact.email))      // Email
  return lignes
}

// === S21.G00.06 - Entreprise ===

export function blocEntreprise(entreprise: Entreprise, nicSiege: string): string[] {
  const lignes: string[] = []
  lignes.push(formatLigne('S21.G00.06.001', entreprise.siren))
  lignes.push(formatLigne('S21.G00.06.002', nicSiege))
  return lignes
}

// === S21.G00.11 - Etablissement ===

export function blocEtablissement(etablissement: Etablissement): string[] {
  const lignes: string[] = []
  lignes.push(formatLigne('S21.G00.11.001', etablissement.nic))
  lignes.push(formatLigne('S21.G00.11.002', etablissement.codeApe))
  lignes.push(formatLigne('S21.G00.11.003', normaliserTexte(etablissement.adresseVoie)))
  lignes.push(formatLigne('S21.G00.11.004', etablissement.codePostal))
  lignes.push(formatLigne('S21.G00.11.005', normaliserTexte(etablissement.commune)))
  if (etablissement.adresseComplement) {
    lignes.push(formatLigne('S21.G00.11.006', normaliserTexte(etablissement.adresseComplement)))
  }
  return lignes
}

// === S89.G00.91 - Individu non salarie ===
// Rubriques P26V01 corrigees:
// .001=NIR, .002=Nom famille, .003=Nom usage, .004=Prenoms, .005=Sexe,
// .006=Date naissance, .007=Lieu naissance, .008=Adresse voie, .009=CP,
// .010=Localite, .011=Code pays, .019=Dept naissance, .020=Pays naissance,
// .021=NTT (PAS de .018 pour cle NIR)

export function blocIndividuNonSalarie(individu: IndividuNonSalarie): string[] {
  const lignes: string[] = []

  // NIR (si identifiant NIR)
  if (individu.typeIdentifiant === 'NIR' && individu.nir) {
    lignes.push(formatLigne('S89.G00.91.001', individu.nir))
  }

  // Identite
  lignes.push(formatLigne('S89.G00.91.002', normaliserTexte(individu.nomFamille)))
  if (individu.nomUsage) {
    lignes.push(formatLigne('S89.G00.91.003', normaliserTexte(individu.nomUsage)))
  }
  lignes.push(formatLigne('S89.G00.91.004', normaliserTexte(individu.prenoms)))
  lignes.push(formatLigne('S89.G00.91.005', individu.sexe))
  lignes.push(formatLigne('S89.G00.91.006', individu.dateNaissance))
  lignes.push(formatLigne('S89.G00.91.007', normaliserTexte(individu.lieuNaissanceCommune)))

  // Adresse de residence (obligatoires)
  lignes.push(formatLigne('S89.G00.91.009', individu.codePostal))
  lignes.push(formatLigne('S89.G00.91.010', normaliserTexte(individu.commune)))

  // Departement et pays de naissance (obligatoires)
  lignes.push(formatLigne('S89.G00.91.019', individu.lieuNaissanceDepartement || ''))
  lignes.push(formatLigne('S89.G00.91.020', individu.lieuNaissancePays || 'FR'))

  // NTT (si identifiant NTT)
  if (individu.typeIdentifiant === 'NTT' && individu.ntt) {
    lignes.push(formatLigne('S89.G00.91.021', individu.ntt))
  }

  return lignes
}

// === S90.G00.90 - Total de l'envoi ===

export function blocTotal(nombreRubriques: number): string[] {
  const lignes: string[] = []
  lignes.push(formatLigne('S90.G00.90.001', String(nombreRubriques)))
  lignes.push(formatLigne('S90.G00.90.002', '1')) // 1 declaration pour un SADV
  return lignes
}
