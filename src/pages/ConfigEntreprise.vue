<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Entreprise, Etablissement, ContactEmetteur, Civilite } from '../models/interfaces'
import FormInput from '../components/FormInput.vue'
import FormSelect from '../components/FormSelect.vue'
import {
  getEntreprises, sauvegarderEntreprise, supprimerEntreprise,
  getEtablissementsParEntreprise, sauvegarderEtablissement, supprimerEtablissement,
  getContact, sauvegarderContact,
} from '../services/config-storage'
import { validerEntreprise, validerEtablissement, validerSIRET, validerEmail } from '../services/validators'

// === State ===
const entreprises = ref<Entreprise[]>(getEntreprises())
const selectedEntrepriseId = ref<string>('')
const mode = ref<'liste' | 'editEntreprise' | 'editEtablissement' | 'editContact'>('liste')

// --- Entreprise form ---
const entForm = ref<Partial<Entreprise>>({})
const entErreurs = ref<Record<string, string>>({})

// --- Etablissement form ---
const etabForm = ref<Partial<Etablissement>>({})
const etabErreurs = ref<Record<string, string>>({})

// --- Contact form ---
const contactForm = ref<ContactEmetteur>(getContact() || { civilite: '01' as Civilite, nom: '', prenom: '', telephone: '', email: '' })
const contactErreurs = ref<Record<string, string>>({})

const civiliteOptions = [
  { value: '01', label: 'M.' },
  { value: '02', label: 'Mme' },
]

const selectedEntreprise = computed(() =>
  entreprises.value.find(e => e.id === selectedEntrepriseId.value) ?? null
)

const etablissements = computed(() => {
  if (!selectedEntrepriseId.value) return []
  return getEtablissementsParEntreprise(selectedEntrepriseId.value)
})

// === Entreprise CRUD ===

function nouvelleEntreprise() {
  entForm.value = {}
  entErreurs.value = {}
  mode.value = 'editEntreprise'
}

function editerEntreprise(ent: Entreprise) {
  entForm.value = { ...ent }
  entErreurs.value = {}
  mode.value = 'editEntreprise'
}

function sauverEntreprise() {
  entErreurs.value = {}
  const result = validerEntreprise(entForm.value)
  if (!result.valide) {
    for (const err of result.erreurs) {
      entErreurs.value[err.champ] = err.message
    }
    return
  }

  const now = new Date().toISOString()
  const ent: Entreprise = {
    id: entForm.value.id || crypto.randomUUID(),
    siren: entForm.value.siren!,
    raisonSociale: entForm.value.raisonSociale!,
    adresseVoie: entForm.value.adresseVoie!,
    adresseComplement: entForm.value.adresseComplement,
    codePostal: entForm.value.codePostal!,
    commune: entForm.value.commune!,
    codeApe: entForm.value.codeApe!,
    createdAt: entForm.value.createdAt || now,
    updatedAt: now,
  }

  sauvegarderEntreprise(ent)
  entreprises.value = getEntreprises()
  selectedEntrepriseId.value = ent.id
  mode.value = 'liste'
}

function confirmerSupprimerEntreprise(id: string) {
  if (!confirm('Supprimer cette entreprise et tous ses etablissements ?')) return
  supprimerEntreprise(id)
  entreprises.value = getEntreprises()
  if (selectedEntrepriseId.value === id) selectedEntrepriseId.value = ''
}

// === Etablissement CRUD ===

function nouvelEtablissement() {
  etabForm.value = { entrepriseId: selectedEntrepriseId.value }
  etabErreurs.value = {}
  mode.value = 'editEtablissement'
}

function editerEtablissement(etab: Etablissement) {
  etabForm.value = { ...etab }
  etabErreurs.value = {}
  mode.value = 'editEtablissement'
}

function sauverEtablissement() {
  etabErreurs.value = {}
  const siren = selectedEntreprise.value?.siren || ''
  const result = validerEtablissement(etabForm.value, siren)
  if (!result.valide) {
    for (const err of result.erreurs) {
      etabErreurs.value[err.champ] = err.message
    }
    return
  }

  // Verifier SIRET coherence
  if (etabForm.value.siret) {
    const siretResult = validerSIRET(etabForm.value.siret, siren)
    if (!siretResult.valide) {
      for (const err of siretResult.erreurs) {
        etabErreurs.value[err.champ] = err.message
      }
      return
    }
  }

  const now = new Date().toISOString()
  const siret = etabForm.value.siret!
  const etab: Etablissement = {
    id: etabForm.value.id || crypto.randomUUID(),
    entrepriseId: selectedEntrepriseId.value,
    siret,
    nic: siret.substring(9, 14),
    enseigne: etabForm.value.enseigne,
    adresseVoie: etabForm.value.adresseVoie!,
    adresseComplement: etabForm.value.adresseComplement,
    codePostal: etabForm.value.codePostal!,
    commune: etabForm.value.commune!,
    codeApe: etabForm.value.codeApe!,
    createdAt: etabForm.value.createdAt || now,
    updatedAt: now,
  }

  sauvegarderEtablissement(etab)
  mode.value = 'liste'
}

function confirmerSupprimerEtablissement(id: string) {
  if (!confirm('Supprimer cet etablissement ?')) return
  supprimerEtablissement(id)
}

// === Contact ===

function editerContact() {
  contactForm.value = getContact() || { civilite: '01' as Civilite, nom: '', prenom: '', telephone: '', email: '' }
  contactErreurs.value = {}
  mode.value = 'editContact'
}

function sauverContact() {
  contactErreurs.value = {}
  if (!contactForm.value.nom.trim()) contactErreurs.value['nom'] = 'Le nom est obligatoire'
  if (!contactForm.value.prenom.trim()) contactErreurs.value['prenom'] = 'Le prenom est obligatoire'
  if (!contactForm.value.telephone.trim()) contactErreurs.value['telephone'] = 'Le telephone est obligatoire'
  const emailResult = validerEmail(contactForm.value.email)
  if (!emailResult.valide) contactErreurs.value['email'] = emailResult.erreurs[0].message

  if (Object.keys(contactErreurs.value).length > 0) return

  sauvegarderContact(contactForm.value)
  mode.value = 'liste'
}

function annuler() {
  mode.value = 'liste'
}
</script>

<template>
  <div>
    <h2>Configuration</h2>

    <!-- Mode Liste -->
    <template v-if="mode === 'liste'">
      <!-- Contact emetteur -->
      <section class="section">
        <div class="section-header">
          <h3>Contact emetteur</h3>
          <button class="btn btn-sm" @click="editerContact">Modifier</button>
        </div>
        <div v-if="getContact()" class="info-card">
          <p>{{ getContact()!.civilite === '01' ? 'M.' : 'Mme' }} {{ getContact()!.prenom }} {{ getContact()!.nom }}</p>
          <p>{{ getContact()!.telephone }} - {{ getContact()!.email }}</p>
        </div>
        <div v-else class="alert alert-warning">
          Contact emetteur non configure.
          <button class="btn-link" @click="editerContact">Configurer</button>
        </div>
      </section>

      <!-- Entreprises -->
      <section class="section">
        <div class="section-header">
          <h3>Entreprises</h3>
          <button class="btn btn-sm btn-primary" @click="nouvelleEntreprise">+ Ajouter</button>
        </div>

        <div v-if="entreprises.length === 0" class="alert alert-info">
          Aucune entreprise configuree.
        </div>

        <div v-for="ent in entreprises" :key="ent.id" class="card" :class="{ 'card-selected': selectedEntrepriseId === ent.id }">
          <div class="card-header" @click="selectedEntrepriseId = selectedEntrepriseId === ent.id ? '' : ent.id">
            <strong>{{ ent.raisonSociale }}</strong>
            <span class="siren">SIREN {{ ent.siren }}</span>
          </div>
          <div class="card-actions">
            <button class="btn-link" @click="editerEntreprise(ent)">Modifier</button>
            <button class="btn-link btn-danger" @click="confirmerSupprimerEntreprise(ent.id)">Supprimer</button>
          </div>

          <!-- Etablissements de l'entreprise selectionnee -->
          <div v-if="selectedEntrepriseId === ent.id" class="etab-section">
            <div class="section-header">
              <h4>Etablissements</h4>
              <button class="btn btn-sm" @click="nouvelEtablissement">+ Ajouter</button>
            </div>

            <div v-if="etablissements.length === 0" class="alert alert-info">
              Aucun etablissement pour cette entreprise.
            </div>

            <div v-for="etab in etablissements" :key="etab.id" class="etab-card">
              <div>
                <strong>{{ etab.enseigne || 'Etablissement' }}</strong>
                <span class="siret">SIRET {{ etab.siret }}</span>
              </div>
              <div class="card-actions">
                <button class="btn-link" @click="editerEtablissement(etab)">Modifier</button>
                <button class="btn-link btn-danger" @click="confirmerSupprimerEtablissement(etab.id)">Supprimer</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- Formulaire Entreprise -->
    <template v-if="mode === 'editEntreprise'">
      <h3>{{ entForm.id ? 'Modifier' : 'Nouvelle' }} entreprise</h3>
      <fieldset class="fieldset">
        <FormInput label="SIREN (9 chiffres)" v-model="entForm.siren!" :required="true" :maxlength="9" :error="entErreurs['siren']" />
        <FormInput label="Raison sociale" v-model="entForm.raisonSociale!" :required="true" :maxlength="80" :error="entErreurs['raisonSociale']" />
        <FormInput label="Adresse (numero et voie)" v-model="entForm.adresseVoie!" :required="true" :maxlength="50" :error="entErreurs['adresseVoie']" />
        <FormInput label="Complement d'adresse" v-model="entForm.adresseComplement!" :maxlength="50" />
        <div class="form-row">
          <FormInput label="Code postal" v-model="entForm.codePostal!" :required="true" :maxlength="5" :error="entErreurs['codePostal']" />
          <FormInput label="Commune" v-model="entForm.commune!" :required="true" :maxlength="50" :error="entErreurs['commune']" />
        </div>
        <FormInput label="Code APE/NAF (ex: 6201Z)" v-model="entForm.codeApe!" :required="true" :maxlength="5" :error="entErreurs['codeApe']" />
      </fieldset>
      <div class="actions">
        <button class="btn btn-primary" @click="sauverEntreprise">Enregistrer</button>
        <button class="btn" @click="annuler">Annuler</button>
      </div>
    </template>

    <!-- Formulaire Etablissement -->
    <template v-if="mode === 'editEtablissement'">
      <h3>{{ etabForm.id ? 'Modifier' : 'Nouvel' }} etablissement</h3>
      <p class="subtitle" v-if="selectedEntreprise">Entreprise : {{ selectedEntreprise.raisonSociale }} (SIREN {{ selectedEntreprise.siren }})</p>
      <fieldset class="fieldset">
        <FormInput label="SIRET (14 chiffres)" v-model="etabForm.siret!" :required="true" :maxlength="14" :error="etabErreurs['siret']" />
        <FormInput label="Enseigne" v-model="etabForm.enseigne!" :maxlength="80" />
        <FormInput label="Adresse (numero et voie)" v-model="etabForm.adresseVoie!" :required="true" :maxlength="50" :error="etabErreurs['adresseVoie']" />
        <FormInput label="Complement d'adresse" v-model="etabForm.adresseComplement!" :maxlength="50" />
        <div class="form-row">
          <FormInput label="Code postal" v-model="etabForm.codePostal!" :required="true" :maxlength="5" :error="etabErreurs['codePostal']" />
          <FormInput label="Commune" v-model="etabForm.commune!" :required="true" :maxlength="50" :error="etabErreurs['commune']" />
        </div>
        <FormInput label="Code APE/NAF (ex: 6201Z)" v-model="etabForm.codeApe!" :required="true" :maxlength="5" :error="etabErreurs['codeApe']" />
      </fieldset>
      <div class="actions">
        <button class="btn btn-primary" @click="sauverEtablissement">Enregistrer</button>
        <button class="btn" @click="annuler">Annuler</button>
      </div>
    </template>

    <!-- Formulaire Contact -->
    <template v-if="mode === 'editContact'">
      <h3>Contact emetteur</h3>
      <fieldset class="fieldset">
        <FormSelect label="Civilite" v-model="contactForm.civilite" :options="civiliteOptions" :required="true" />
        <div class="form-row">
          <FormInput label="Nom" v-model="contactForm.nom" :required="true" :maxlength="80" :error="contactErreurs['nom']" />
          <FormInput label="Prenom" v-model="contactForm.prenom" :required="true" :maxlength="80" :error="contactErreurs['prenom']" />
        </div>
        <FormInput label="Telephone" v-model="contactForm.telephone" :required="true" :maxlength="20" :error="contactErreurs['telephone']" />
        <FormInput label="Email" v-model="contactForm.email" :required="true" :maxlength="100" :error="contactErreurs['email']" />
      </fieldset>
      <div class="actions">
        <button class="btn btn-primary" @click="sauverContact">Enregistrer</button>
        <button class="btn" @click="annuler">Annuler</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-header h3, .section-header h4 {
  margin: 0;
}

.card {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 8px;
  transition: border-color 0.2s;
}

.card-selected {
  border-color: #1a56db;
  background: #f8faff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.card-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.siren, .siret {
  font-size: 0.85rem;
  color: #666;
  font-family: monospace;
}

.etab-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}

.etab-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f9fafb;
  border-radius: 4px;
  margin-bottom: 4px;
}

.info-card {
  padding: 12px;
  background: #f9fafb;
  border-radius: 6px;
  font-size: 0.9rem;
}

.info-card p {
  margin: 2px 0;
}

.fieldset {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.subtitle {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 12px;
}

.actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.btn {
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  background: #fff;
  transition: background 0.2s;
}

.btn:hover {
  background: #f3f4f6;
}

.btn-primary {
  background: #1a56db;
  color: #fff;
  border-color: #1a56db;
}

.btn-primary:hover {
  background: #1545b5;
}

.btn-sm {
  padding: 4px 12px;
  font-size: 0.85rem;
}

.btn-link {
  background: none;
  border: none;
  color: #1a56db;
  cursor: pointer;
  text-decoration: underline;
  font-size: 0.85rem;
  padding: 0;
}

.btn-danger {
  color: #dc2626;
}

.alert {
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 0.9rem;
}

.alert-warning {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fcd34d;
}

.alert-info {
  background: #e0f2fe;
  color: #0c4a6e;
  border: 1px solid #7dd3fc;
}
</style>
