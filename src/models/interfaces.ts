/**
 * Interfaces TypeScript pour le generateur DSN SADV
 */

// === Enums ===

export type Sexe = '01' | '02' // 01=Homme, 02=Femme
export type Civilite = '01' | '02' // 01=M., 02=Mme
export type TypeIdentifiant = 'NIR' | 'NTT'
export type NatureEvenement = '06' // Appel de taux de PAS pour un individu non salarie

// === Entites de configuration ===

export interface Entreprise {
  id: string
  siren: string // 9 chiffres
  raisonSociale: string
  adresseVoie: string // numero + voie
  adresseComplement?: string
  codePostal: string // 5 chiffres
  commune: string
  codeApe: string // format NNNNA (ex: 6201Z)
  createdAt: string // ISO 8601
  updatedAt: string // ISO 8601
}

export interface Etablissement {
  id: string
  entrepriseId: string
  siret: string // 14 chiffres
  nic: string // 5 chiffres (derive du SIRET)
  enseigne?: string
  adresseVoie: string
  adresseComplement?: string
  codePostal: string
  commune: string
  codeApe: string
  createdAt: string
  updatedAt: string
}

export interface ContactEmetteur {
  civilite: Civilite
  nom: string
  prenom: string
  telephone: string
  email: string
}

// === Entites de saisie ===

export interface IndividuNonSalarie {
  nomFamille: string
  nomUsage?: string
  prenoms: string
  sexe: Sexe
  dateNaissance: string // format JJMMAAAA
  lieuNaissanceCommune: string
  lieuNaissanceDepartement: string // inclut 2A/2B, obligatoire
  lieuNaissancePays: string // code ISO 2 ou 3 lettres, obligatoire (defaut FR)
  typeIdentifiant: TypeIdentifiant
  nir?: string // 13 chiffres (si type=NIR)
  cleNir?: string // 2 chiffres cle (si type=NIR)
  ntt?: string // numero technique temporaire (si type=NTT)
  adresseVoie?: string
  adresseComplement?: string
  codePostal: string // obligatoire (S89.G00.91.009)
  commune: string // obligatoire (S89.G00.91.010)
  pays?: string // code ISO 2 lettres
}

// === Entite generee ===

export interface SignalementSADV {
  id: string
  entrepriseId: string
  etablissementId: string
  entrepriseRaisonSociale: string
  etablissementEnseigne: string
  natureEvenement: NatureEvenement
  numeroOrdre: number
  referenceMetier?: string // partie libre de l'identifiant metier (S20.G00.05.009)
  dateSignalement: string // format JJMMAAAA
  individu: IndividuNonSalarie
  fichierDsn: string // contenu brut du fichier DSN
  nomFichier: string
  createdAt: string // ISO 8601
}

// === Validation ===

export interface ValidationResult {
  valide: boolean
  erreurs: ValidationError[]
}

export interface ValidationError {
  champ: string
  message: string
}
