import { createRouter, createWebHashHistory } from 'vue-router'
import ConfigEntreprise from './pages/ConfigEntreprise.vue'
import SaisieIndividu from './pages/SaisieIndividu.vue'
import Historique from './pages/Historique.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/saisie' },
    { path: '/config', name: 'config', component: ConfigEntreprise },
    { path: '/saisie', name: 'saisie', component: SaisieIndividu },
    { path: '/historique', name: 'historique', component: Historique },
  ],
})
