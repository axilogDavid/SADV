/**
 * Interfaces TypeScript pour le generateur DSN SADV
 * Ces interfaces definissent les contrats de donnees de l'application.
 */

// === Enums ===

export type Sexe = '01' | '02' // 01=Homme, 02=Femme
export type TypeIdentifiant = 'NIR' | 'NTT'
export type NatureEvenement = '06' // Appel de taux de PAS pour un individu non salarie

// === Entites de configuration ===

export interface Entreprise {
  id: string
  siren: string // 9 chiffres
  raisonSociale: string
  adresseNumero?: string
  adresseTypeVoie?: string
  adresseVoie: string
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
  adresseNumero?: string
  adresseTypeVoie?: string
  adresseVoie: string
  adresseComplement?: string
  codePostal: string
  commune: string
  codeApe: string
  createdAt: string
  updatedAt: string
}

export interface ContactEmetteur {
  nomPrenom: string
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
  lieuNaissanceCommune?: string
  lieuNaissanceDepartement?: string // inclut 2A/2B
  lieuNaissancePays: string // code ISO 2 lettres
  typeIdentifiant: TypeIdentifiant
  nir?: string // 13 chiffres + 2 cle (si type=NIR)
  ntt?: string // numero technique temporaire (si type=NTT)
  adresseNumero?: string
  adresseVoie: string
  adresseComplement?: string
  codePostal: string
  commune: string
  pays: string // code ISO 2 lettres
}

// === Entite generee ===

export interface SignalementSADV {
  id: string
  entrepriseId: string
  etablissementId: string
  natureEvenement: NatureEvenement
  numeroOrdre: number
  dateSignalement: string // format JJMMAAAA
  individu: IndividuNonSalarie
  fichierDsn: string // contenu brut du fichier DSN
  nomFichier: string
  createdAt: string // ISO 8601
}

// === Contrats de services ===

/** Service de generation du fichier DSN */
export interface DsnGeneratorService {
  /** Genere le contenu du fichier DSN SADV nature 06 */
  generer(params: {
    entreprise: Entreprise
    etablissement: Etablissement
    contact: ContactEmetteur
    individu: IndividuNonSalarie
    numeroOrdre: number
    dateSignalement: string
  }): string // retourne le contenu du fichier DSN

  /** Genere le nom du fichier selon les conventions DSN */
  genererNomFichier(params: {
    siret: string
    natureEvenement: NatureEvenement
    numeroOrdre: number
    date: string
  }): string
}

/** Service de validation */
export interface ValidationService {
  validerNIR(nir: string): ValidationResult
  validerNTT(ntt: string): ValidationResult
  validerSIREN(siren: string): ValidationResult
  validerSIRET(siret: string, siren: string): ValidationResult
  validerIndividu(individu: IndividuNonSalarie): ValidationResult
  validerEntreprise(entreprise: Partial<Entreprise>): ValidationResult
  validerEtablissement(etablissement: Partial<Etablissement>, siren: string): ValidationResult
}

export interface ValidationResult {
  valide: boolean
  erreurs: ValidationError[]
}

export interface ValidationError {
  champ: string
  message: string
  code: string
}

/** Service de stockage configuration */
export interface ConfigStorageService {
  // Entreprises
  getEntreprises(): Entreprise[]
  getEntreprise(id: string): Entreprise | null
  sauvegarderEntreprise(entreprise: Entreprise): void
  supprimerEntreprise(id: string): void

  // Etablissements
  getEtablissements(entrepriseId: string): Etablissement[]
  getEtablissement(id: string): Etablissement | null
  sauvegarderEtablissement(etablissement: Etablissement): void
  supprimerEtablissement(id: string): void

  // Contact emetteur
  getContact(): ContactEmetteur | null
  sauvegarderContact(contact: ContactEmetteur): void

  // Compteur d'ordre
  getProchainNumeroOrdre(siret: string): number
  incrementerNumeroOrdre(siret: string): void
}

/** Service d'historique des signalements */
export interface HistoriqueService {
  getListe(): Promise<SignalementSADV[]>
  getSignalement(id: string): Promise<SignalementSADV | null>
  sauvegarder(signalement: SignalementSADV): Promise<void>
  supprimer(id: string): Promise<void>
}
