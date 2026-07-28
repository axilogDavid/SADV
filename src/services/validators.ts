import type { ValidationResult, ValidationError, IndividuNonSalarie, Entreprise, Etablissement } from '../models/interfaces'

function ok(): ValidationResult {
  return { valide: true, erreurs: [] }
}

function erreur(champ: string, message: string): ValidationResult {
  return { valide: false, erreurs: [{ champ, message }] }
}

function combiner(...resultats: ValidationResult[]): ValidationResult {
  const erreurs: ValidationError[] = []
  for (const r of resultats) {
    erreurs.push(...r.erreurs)
  }
  return { valide: erreurs.length === 0, erreurs }
}

/**
 * Calcul de la cle NIR (modulo 97).
 * Gere les cas Corse (2A → 19, 2B → 18) dans le departement.
 */
export function calculerCleNIR(nir13: string): number {
  let nirNumerique = nir13
  // Gestion Corse: remplacer 2A par 19, 2B par 18
  if (nirNumerique.substring(5, 7) === '2A') {
    nirNumerique = nirNumerique.substring(0, 5) + '19' + nirNumerique.substring(7)
  } else if (nirNumerique.substring(5, 7) === '2B') {
    nirNumerique = nirNumerique.substring(0, 5) + '18' + nirNumerique.substring(7)
  }
  const n = BigInt(nirNumerique)
  return 97 - Number(n % 97n)
}

/**
 * Valide un NIR (13 chiffres) + cle (2 chiffres).
 * Gere les personnes nees en Corse (departements 2A/2B).
 */
export function validerNIR(nir: string, cle: string): ValidationResult {
  if (!nir || nir.length !== 13) {
    return erreur('nir', 'Le NIR doit contenir 13 caracteres')
  }
  // Le NIR peut contenir 2A ou 2B pour la Corse
  const nirPattern = /^[12][0-9]{2}(0[1-9]|1[0-2]|[2-9][0-9])(2[AB]|[0-9]{2})[0-9]{6}$/
  if (!nirPattern.test(nir)) {
    return erreur('nir', 'Format NIR invalide')
  }
  if (!cle || cle.length !== 2 || !/^[0-9]{2}$/.test(cle)) {
    return erreur('cleNir', 'La cle NIR doit contenir 2 chiffres')
  }
  const cleAttendue = calculerCleNIR(nir)
  if (parseInt(cle, 10) !== cleAttendue) {
    return erreur('cleNir', `Cle NIR invalide (attendue: ${String(cleAttendue).padStart(2, '0')})`)
  }
  return ok()
}

/**
 * Valide un NTT (Numero Technique Temporaire).
 * Doit etre non vide, max 20 caracteres alphanumeriques.
 */
export function validerNTT(ntt: string): ValidationResult {
  if (!ntt || ntt.trim().length === 0) {
    return erreur('ntt', 'Le NTT est obligatoire')
  }
  if (ntt.length > 20) {
    return erreur('ntt', 'Le NTT ne doit pas depasser 20 caracteres')
  }
  return ok()
}

/** Longueur maximale de la reference metier saisie par l'utilisateur. */
export const REFERENCE_METIER_MAX = 8

/**
 * Valide la reference metier (partie libre de l'identifiant metier S20.G00.05.009).
 * Facultative. Si renseignee : 8 caracteres maximum, lettres, chiffres et tirets.
 * La rubrique DSN est limitee a 15 caracteres et le numero d'ordre y est concatene,
 * d'ou la limite a 8. Les autres caracteres sont refuses car les valeurs DSN sont
 * encadrees par des apostrophes simples (une apostrophe casserait la ligne generee).
 */
export function validerReferenceMetier(reference: string): ValidationResult {
  const ref = (reference || '').trim()
  if (ref.length === 0) {
    return ok()
  }
  if (ref.length > REFERENCE_METIER_MAX) {
    return erreur('referenceMetier', `La reference ne doit pas depasser ${REFERENCE_METIER_MAX} caracteres`)
  }
  if (!/^[A-Za-z0-9-]+$/.test(ref)) {
    return erreur('referenceMetier', 'La reference ne peut contenir que des lettres, des chiffres et des tirets')
  }
  return ok()
}

/**
 * Valide un SIREN (9 chiffres).
 */
export function validerSIREN(siren: string): ValidationResult {
  if (!siren || !/^[0-9]{9}$/.test(siren)) {
    return erreur('siren', 'Le SIREN doit contenir 9 chiffres')
  }
  return ok()
}

/**
 * Valide un SIRET (14 chiffres) et sa coherence avec le SIREN de l'entreprise.
 */
export function validerSIRET(siret: string, siren: string): ValidationResult {
  if (!siret || !/^[0-9]{14}$/.test(siret)) {
    return erreur('siret', 'Le SIRET doit contenir 14 chiffres')
  }
  if (siret.substring(0, 9) !== siren) {
    return erreur('siret', 'Les 9 premiers chiffres du SIRET doivent correspondre au SIREN de l\'entreprise')
  }
  return ok()
}

/**
 * Valide un code APE/NAF (4 chiffres + 1 lettre).
 */
export function validerCodeAPE(code: string): ValidationResult {
  if (!code || !/^[0-9]{4}[A-Z]$/.test(code)) {
    return erreur('codeApe', 'Le code APE doit etre au format NNNNA (ex: 6201Z)')
  }
  return ok()
}

/**
 * Valide une date au format JJMMAAAA.
 */
export function validerDate(date: string, champ: string): ValidationResult {
  if (!date || !/^[0-9]{8}$/.test(date)) {
    return erreur(champ, 'La date doit etre au format JJMMAAAA (8 chiffres)')
  }
  const jour = parseInt(date.substring(0, 2), 10)
  const mois = parseInt(date.substring(2, 4), 10)
  const annee = parseInt(date.substring(4, 8), 10)
  if (mois < 1 || mois > 12 || jour < 1 || jour > 31) {
    return erreur(champ, 'Date invalide')
  }
  const d = new Date(annee, mois - 1, jour)
  if (d.getFullYear() !== annee || d.getMonth() !== mois - 1 || d.getDate() !== jour) {
    return erreur(champ, 'Date invalide')
  }
  return ok()
}

/**
 * Valide un email.
 */
export function validerEmail(email: string): ValidationResult {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return erreur('email', 'Adresse email invalide')
  }
  return ok()
}

function requis(valeur: string | undefined, champ: string, label: string): ValidationResult {
  if (!valeur || valeur.trim().length === 0) {
    return erreur(champ, `${label} est obligatoire`)
  }
  return ok()
}

/**
 * Valide les donnees d'un individu non salarie.
 */
export function validerIndividu(individu: IndividuNonSalarie): ValidationResult {
  const resultats: ValidationResult[] = [
    requis(individu.nomFamille, 'nomFamille', 'Le nom de famille'),
    requis(individu.prenoms, 'prenoms', 'Les prenoms'),
    requis(individu.sexe, 'sexe', 'Le sexe'),
    requis(individu.dateNaissance, 'dateNaissance', 'La date de naissance'),
    requis(individu.lieuNaissanceCommune, 'lieuNaissanceCommune', 'Le lieu de naissance'),
    requis(individu.lieuNaissanceDepartement, 'lieuNaissanceDepartement', 'Le departement de naissance'),
    requis(individu.lieuNaissancePays, 'lieuNaissancePays', 'Le pays de naissance'),
    requis(individu.codePostal, 'codePostal', 'Le code postal de residence'),
    requis(individu.commune, 'commune', 'La commune de residence'),
  ]

  if (individu.dateNaissance) {
    resultats.push(validerDate(individu.dateNaissance, 'dateNaissance'))
  }

  if (individu.typeIdentifiant === 'NIR') {
    resultats.push(validerNIR(individu.nir || '', individu.cleNir || ''))
  } else if (individu.typeIdentifiant === 'NTT') {
    resultats.push(validerNTT(individu.ntt || ''))
  } else {
    resultats.push(erreur('typeIdentifiant', 'Le type d\'identifiant doit etre NIR ou NTT'))
  }

  return combiner(...resultats)
}

/**
 * Valide les donnees d'une entreprise.
 */
export function validerEntreprise(entreprise: Partial<Entreprise>): ValidationResult {
  const resultats: ValidationResult[] = [
    requis(entreprise.raisonSociale, 'raisonSociale', 'La raison sociale'),
    requis(entreprise.adresseVoie, 'adresseVoie', 'L\'adresse'),
    requis(entreprise.codePostal, 'codePostal', 'Le code postal'),
    requis(entreprise.commune, 'commune', 'La commune'),
  ]

  if (entreprise.siren) {
    resultats.push(validerSIREN(entreprise.siren))
  } else {
    resultats.push(erreur('siren', 'Le SIREN est obligatoire'))
  }

  if (entreprise.codeApe) {
    resultats.push(validerCodeAPE(entreprise.codeApe))
  } else {
    resultats.push(erreur('codeApe', 'Le code APE est obligatoire'))
  }

  if (entreprise.codePostal && !/^[0-9]{5}$/.test(entreprise.codePostal)) {
    resultats.push(erreur('codePostal', 'Le code postal doit contenir 5 chiffres'))
  }

  return combiner(...resultats)
}

/**
 * Valide les donnees d'un etablissement par rapport a son entreprise.
 */
export function validerEtablissement(etablissement: Partial<Etablissement>, siren: string): ValidationResult {
  const resultats: ValidationResult[] = [
    requis(etablissement.adresseVoie, 'adresseVoie', 'L\'adresse'),
    requis(etablissement.codePostal, 'codePostal', 'Le code postal'),
    requis(etablissement.commune, 'commune', 'La commune'),
  ]

  if (etablissement.siret) {
    resultats.push(validerSIRET(etablissement.siret, siren))
  } else {
    resultats.push(erreur('siret', 'Le SIRET est obligatoire'))
  }

  if (etablissement.codeApe) {
    resultats.push(validerCodeAPE(etablissement.codeApe))
  } else {
    resultats.push(erreur('codeApe', 'Le code APE est obligatoire'))
  }

  if (etablissement.codePostal && !/^[0-9]{5}$/.test(etablissement.codePostal)) {
    resultats.push(erreur('codePostal', 'Le code postal doit contenir 5 chiffres'))
  }

  return combiner(...resultats)
}
