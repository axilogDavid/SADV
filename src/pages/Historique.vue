<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { SignalementSADV } from '../models/interfaces'
import { getListe, supprimer } from '../services/historique-storage'
import { telechargerFichier } from '../services/file-download'

const signalements = ref<SignalementSADV[]>([])
const chargement = ref(true)

onMounted(async () => {
  signalements.value = await getListe()
  chargement.value = false
})

function reTelecharger(s: SignalementSADV) {
  telechargerFichier(s.fichierDsn, s.nomFichier)
}

async function confirmerSupprimer(id: string) {
  if (!confirm('Supprimer ce signalement de l\'historique ?')) return
  await supprimer(id)
  signalements.value = await getListe()
}

function formaterDate(dateJJMMAAAA: string): string {
  if (dateJJMMAAAA.length !== 8) return dateJJMMAAAA
  return `${dateJJMMAAAA.substring(0, 2)}/${dateJJMMAAAA.substring(2, 4)}/${dateJJMMAAAA.substring(4, 8)}`
}
</script>

<template>
  <div>
    <h2>Historique des signalements</h2>

    <div v-if="chargement" class="loading">Chargement...</div>

    <div v-else-if="signalements.length === 0" class="alert alert-info">
      Aucun signalement genere pour le moment.
    </div>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Individu</th>
          <th>Entreprise</th>
          <th>Etablissement</th>
          <th>Reference</th>
          <th>N° ordre</th>
          <th>Fichier</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in signalements" :key="s.id">
          <td>{{ formaterDate(s.dateSignalement) }}</td>
          <td>{{ s.individu.nomFamille }} {{ s.individu.prenoms }}</td>
          <td>{{ s.entrepriseRaisonSociale }}</td>
          <td>{{ s.etablissementEnseigne }}</td>
          <td class="mono">{{ s.referenceMetier || '-' }}</td>
          <td class="mono">{{ String(s.numeroOrdre).padStart(6, '0') }}</td>
          <td class="mono">{{ s.nomFichier }}</td>
          <td class="actions-cell">
            <button class="btn-link" @click="reTelecharger(s)">Telecharger</button>
            <button class="btn-link btn-danger" @click="confirmerSupprimer(s.id)">Supprimer</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.loading {
  text-align: center;
  color: #666;
  padding: 40px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.table th {
  text-align: left;
  padding: 8px 12px;
  background: #f3f4f6;
  border-bottom: 2px solid #e5e7eb;
  font-weight: 600;
  font-size: 0.85rem;
  color: #374151;
}

.table td {
  padding: 8px 12px;
  border-bottom: 1px solid #e5e7eb;
}

.table tbody tr:hover {
  background: #f9fafb;
}

.mono {
  font-family: monospace;
  font-size: 0.85rem;
}

.actions-cell {
  display: flex;
  gap: 12px;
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

.alert-info {
  background: #e0f2fe;
  color: #0c4a6e;
  border: 1px solid #7dd3fc;
}
</style>
