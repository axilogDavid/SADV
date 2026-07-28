<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { IndividuNonSalarie, Sexe, TypeIdentifiant, SignalementSADV } from '../models/interfaces'
import FormInput from '../components/FormInput.vue'
import FormSelect from '../components/FormSelect.vue'
import { getEntreprises, getEtablissementsParEntreprise, getContact, getProchainNumeroOrdre, incrementerNumeroOrdre } from '../services/config-storage'
import { validerIndividu, validerReferenceMetier, REFERENCE_METIER_MAX } from '../services/validators'
import { genererDSN, genererNomFichier, construireIdentifiantMetier } from '../services/dsn-generator'
import { telechargerFichier } from '../services/file-download'
import { dateAujourdhuiJJMMAAAA } from '../services/dsn-blocks'
import { sauvegarder as sauvegarderHistorique } from '../services/historique-storage'
import { generateId } from '../services/generate-id'

// --- Config selection ---
const entreprises = ref(getEntreprises())
const selectedEntrepriseId = ref('')
const selectedEtablissementId = ref('')

const etablissements = computed(() => {
  if (!selectedEntrepriseId.value) return []
  return getEtablissementsParEntreprise(selectedEntrepriseId.value)
})

const entrepriseOptions = computed(() =>
  entreprises.value.map(e => ({ value: e.id, label: `${e.raisonSociale} (${e.siren})` }))
)

const etablissementOptions = computed(() =>
  etablissements.value.map(e => ({
    value: e.id,
    label: `${e.enseigne || e.siret} (${e.siret})`,
  }))
)

watch(selectedEntrepriseId, () => {
  selectedEtablissementId.value = ''
})

// --- Individu form ---
const nomFamille = ref('')
const nomUsage = ref('')
const prenoms = ref('')
const sexe = ref<string>('')
const dateNaissance = ref('')
const lieuNaissanceCommune = ref('')
const lieuNaissanceDepartement = ref('')
const lieuNaissancePays = ref('FR')
const typeIdentifiant = ref<string>('NIR')
const nir = ref('')
const cleNir = ref('')
const ntt = ref('')
const adresseVoie = ref('')
const adresseComplement = ref('')
const codePostal = ref('')
const commune = ref('')
const pays = ref('FR')

const referenceMetier = ref('')
const modeTest = ref(false)

/** Apercu de l'identifiant metier (S20.G00.05.009) tel qu'il sera genere. */
const apercuIdentifiantMetier = computed(() => {
  const entreprise = entreprises.value.find(e => e.id === selectedEntrepriseId.value)
  const etablissement = etablissements.value.find(e => e.id === selectedEtablissementId.value)
  if (!entreprise || !etablissement) return ''
  try {
    return construireIdentifiantMetier(
      entreprise.siren,
      getProchainNumeroOrdre(etablissement.siret),
      referenceMetier.value,
    )
  } catch {
    return ''
  }
})

const sexeOptions = [
  { value: '01', label: 'Homme' },
  { value: '02', label: 'Femme' },
]

const typeIdOptions = [
  { value: 'NIR', label: 'NIR (Numero de securite sociale)' },
  { value: 'NTT', label: 'NTT (Numero Technique Temporaire)' },
]

// --- Validation ---
const erreurs = ref<Record<string, string>>({})
const messageSucces = ref('')
const messageErreur = ref('')

function construireIndividu(): IndividuNonSalarie {
  return {
    nomFamille: nomFamille.value.trim(),
    nomUsage: nomUsage.value.trim() || undefined,
    prenoms: prenoms.value.trim(),
    sexe: sexe.value as Sexe,
    dateNaissance: dateNaissance.value.trim(),
    lieuNaissanceCommune: lieuNaissanceCommune.value.trim(),
    lieuNaissanceDepartement: lieuNaissanceDepartement.value.trim(),
    lieuNaissancePays: lieuNaissancePays.value.trim() || 'FR',
    typeIdentifiant: typeIdentifiant.value as TypeIdentifiant,
    nir: typeIdentifiant.value === 'NIR' ? nir.value.trim() : undefined,
    cleNir: typeIdentifiant.value === 'NIR' ? cleNir.value.trim() : undefined,
    ntt: typeIdentifiant.value === 'NTT' ? ntt.value.trim() : undefined,
    adresseVoie: adresseVoie.value.trim() || undefined,
    adresseComplement: adresseComplement.value.trim() || undefined,
    codePostal: codePostal.value.trim(),
    commune: commune.value.trim(),
    pays: pays.value.trim() || undefined,
  }
}

function valider(): boolean {
  erreurs.value = {}
  messageSucces.value = ''
  messageErreur.value = ''

  if (!selectedEntrepriseId.value) {
    erreurs.value['entreprise'] = 'Veuillez selectionner une entreprise'
  }
  if (!selectedEtablissementId.value) {
    erreurs.value['etablissement'] = 'Veuillez selectionner un etablissement'
  }

  const contact = getContact()
  if (!contact) {
    erreurs.value['contact'] = 'Le contact emetteur n\'est pas configure. Allez dans Configuration.'
  }

  const individu = construireIndividu()
  const result = validerIndividu(individu)
  if (!result.valide) {
    for (const err of result.erreurs) {
      erreurs.value[err.champ] = err.message
    }
  }

  const resultReference = validerReferenceMetier(referenceMetier.value)
  if (!resultReference.valide) {
    for (const err of resultReference.erreurs) {
      erreurs.value[err.champ] = err.message
    }
  }

  return Object.keys(erreurs.value).length === 0
}

async function generer() {
  if (!valider()) return

  const entreprise = entreprises.value.find(e => e.id === selectedEntrepriseId.value)!
  const etablissement = etablissements.value.find(e => e.id === selectedEtablissementId.value)!
  const contact = getContact()!
  const individu = construireIndividu()
  const dateSignalement = dateAujourdhuiJJMMAAAA()
  const numeroOrdre = getProchainNumeroOrdre(etablissement.siret)
  // Majuscules : c'est la forme qui part dans le fichier DSN, l'historique doit
  // afficher la meme valeur que celle restituee dans le compte rendu metier.
  const reference = referenceMetier.value.trim().toUpperCase() || undefined

  let contenu: string
  try {
    contenu = genererDSN({
      entreprise,
      etablissement,
      contact,
      individu,
      numeroOrdre,
      dateSignalement,
      referenceMetier: reference,
      modeTest: modeTest.value,
    })
  } catch (e) {
    messageErreur.value = e instanceof Error ? e.message : String(e)
    return
  }

  const nomFichier = genererNomFichier(etablissement.siret, numeroOrdre, dateSignalement)

  telechargerFichier(contenu, nomFichier)
  incrementerNumeroOrdre(etablissement.siret)

  // Sauvegarder dans l'historique (IndexedDB)
  const signalement: SignalementSADV = {
    id: generateId(),
    entrepriseId: entreprise.id,
    etablissementId: etablissement.id,
    entrepriseRaisonSociale: entreprise.raisonSociale,
    etablissementEnseigne: etablissement.enseigne || etablissement.siret,
    natureEvenement: '06',
    numeroOrdre,
    referenceMetier: reference,
    dateSignalement,
    individu,
    fichierDsn: contenu,
    nomFichier,
    createdAt: new Date().toISOString(),
  }
  await sauvegarderHistorique(signalement)

  messageSucces.value = `Fichier DSN genere avec succes : ${nomFichier}`
}

function rechargerConfig() {
  entreprises.value = getEntreprises()
}
</script>

<template>
  <div>
    <h2>Saisie individu non salarie</h2>
    <p class="description">Remplissez les informations de l'individu pour generer un fichier DSN SADV nature 06 (Appel de taux PAS).</p>

    <div v-if="entreprises.length === 0" class="alert alert-warning">
      Aucune entreprise configuree.
      <router-link to="/config">Configurer une entreprise</router-link> d'abord.
      <button class="btn-link" @click="rechargerConfig">Recharger</button>
    </div>

    <template v-else>
      <!-- Selection entreprise / etablissement -->
      <fieldset class="fieldset">
        <legend>Entreprise et etablissement</legend>
        <FormSelect
          label="Entreprise"
          v-model="selectedEntrepriseId"
          :options="entrepriseOptions"
          :required="true"
          :error="erreurs['entreprise']"
        />
        <FormSelect
          v-if="selectedEntrepriseId"
          label="Etablissement"
          v-model="selectedEtablissementId"
          :options="etablissementOptions"
          :required="true"
          :error="erreurs['etablissement']"
        />
        <span v-if="erreurs['contact']" class="validation-error">{{ erreurs['contact'] }}</span>
      </fieldset>

      <!-- Identite -->
      <fieldset class="fieldset">
        <legend>Identite de l'individu</legend>
        <div class="form-row">
          <FormInput label="Nom de famille" v-model="nomFamille" :required="true" :maxlength="80" :error="erreurs['nomFamille']" />
          <FormInput label="Nom d'usage" v-model="nomUsage" :maxlength="80" />
        </div>
        <FormInput label="Prenoms" v-model="prenoms" :required="true" :maxlength="80" :error="erreurs['prenoms']" />
        <div class="form-row">
          <FormSelect label="Sexe" v-model="sexe" :options="sexeOptions" :required="true" :error="erreurs['sexe']" />
          <FormInput label="Date de naissance (JJMMAAAA)" v-model="dateNaissance" :required="true" :maxlength="8" placeholder="01011990" :error="erreurs['dateNaissance']" />
        </div>
      </fieldset>

      <!-- Lieu de naissance -->
      <fieldset class="fieldset">
        <legend>Lieu de naissance</legend>
        <div class="form-row">
          <FormInput label="Commune de naissance" v-model="lieuNaissanceCommune" :required="true" :maxlength="30" :error="erreurs['lieuNaissanceCommune']" />
          <FormInput label="Departement (2A, 2B, 01-99, 971-976)" v-model="lieuNaissanceDepartement" :required="true" :maxlength="3" :error="erreurs['lieuNaissanceDepartement']" />
        </div>
        <FormInput label="Code pays de naissance (ISO)" v-model="lieuNaissancePays" :required="true" :maxlength="3" placeholder="FR" :error="erreurs['lieuNaissancePays']" />
      </fieldset>

      <!-- Identifiant social -->
      <fieldset class="fieldset">
        <legend>Identifiant social</legend>
        <FormSelect label="Type d'identifiant" v-model="typeIdentifiant" :options="typeIdOptions" :required="true" :error="erreurs['typeIdentifiant']" />
        <template v-if="typeIdentifiant === 'NIR'">
          <div class="form-row">
            <FormInput label="NIR (13 chiffres)" v-model="nir" :required="true" :maxlength="13" placeholder="1234567890123" :error="erreurs['nir']" />
            <FormInput label="Cle NIR (2 chiffres)" v-model="cleNir" :required="true" :maxlength="2" placeholder="45" :error="erreurs['cleNir']" />
          </div>
        </template>
        <template v-else>
          <FormInput label="NTT (Sexe+AnneeNais+MoisNais+Dept99+Sequence)" v-model="ntt" :required="true" :maxlength="14" placeholder="18503990000001" :error="erreurs['ntt']" />
        </template>
      </fieldset>

      <!-- Adresse individu -->
      <fieldset class="fieldset">
        <legend>Adresse de residence</legend>
        <FormInput label="Numero et voie" v-model="adresseVoie" :maxlength="50" />
        <FormInput label="Complement d'adresse" v-model="adresseComplement" :maxlength="50" />
        <div class="form-row">
          <FormInput label="Code postal" v-model="codePostal" :required="true" :maxlength="5" :error="erreurs['codePostal']" />
          <FormInput label="Commune" v-model="commune" :required="true" :maxlength="50" :error="erreurs['commune']" />
        </div>
      </fieldset>

      <!-- Options et generation -->
      <fieldset class="fieldset">
        <legend>Options</legend>
        <FormInput
          label="Reference (facultative)"
          v-model="referenceMetier"
          :maxlength="REFERENCE_METIER_MAX"
          placeholder="DOSSIER1"
          :error="erreurs['referenceMetier']"
        />
        <p class="field-hint">
          Reportee dans l'identifiant metier du signalement (S20.G00.05.009), suivie du numero d'ordre.
          {{ REFERENCE_METIER_MAX }} caracteres maximum, lettres, chiffres et tirets.
          Si le champ est vide, le SIREN est utilise.
          <template v-if="apercuIdentifiantMetier">
            Valeur generee : <span class="mono">{{ apercuIdentifiantMetier }}</span>
          </template>
        </p>
        <label class="checkbox-label">
          <input type="checkbox" v-model="modeTest" />
          Mode test (fichier de test, pas de depot reel)
        </label>
      </fieldset>

      <div class="actions">
        <button class="btn btn-primary" @click="generer">
          Generer le fichier DSN
        </button>
      </div>

      <div v-if="messageSucces" class="alert alert-success">
        {{ messageSucces }}
      </div>

      <div v-if="messageErreur" class="alert alert-danger">
        {{ messageErreur }}
      </div>
    </template>
  </div>
</template>

<style scoped>
.description {
  color: #666;
  margin-bottom: 20px;
}

.fieldset {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
}

.fieldset legend {
  font-weight: 600;
  color: #1a56db;
  padding: 0 8px;
  font-size: 0.95rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 0.9rem;
}

.actions {
  margin-top: 20px;
  text-align: center;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary {
  background: #1a56db;
  color: #fff;
}

.btn-primary:hover {
  background: #1545b5;
}

.btn-link {
  background: none;
  border: none;
  color: #1a56db;
  cursor: pointer;
  text-decoration: underline;
  font-size: inherit;
  margin-left: 8px;
}

.alert {
  padding: 12px 16px;
  border-radius: 6px;
  margin-top: 12px;
  font-size: 0.9rem;
}

.alert-warning {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fcd34d;
}

.alert-success {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #6ee7b7;
}

.alert-danger {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.field-hint {
  color: #6b7280;
  font-size: 0.8rem;
  margin: -4px 0 12px;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: #374151;
}

.validation-error {
  display: block;
  color: #dc2626;
  font-size: 0.8rem;
  margin-top: 4px;
}
</style>
