<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getEntreprises, getContact } from './services/config-storage'

const router = useRouter()

onMounted(() => {
  const entreprises = getEntreprises()
  const contact = getContact()
  if (entreprises.length === 0 || !contact) {
    router.replace('/config')
  }
})
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>SADV Generator</h1>
      <p class="subtitle">Signalement d'Amorcage - Nature 06 (Appel de taux PAS)</p>
      <nav class="app-nav">
        <router-link to="/config">Configuration</router-link>
        <router-link to="/saisie">Saisie</router-link>
        <router-link to="/historique">Historique</router-link>
      </nav>
    </header>
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #333;
  background: #f5f5f5;
}

.app {
  max-width: 960px;
  margin: 0 auto;
  padding: 20px;
}

.app-header {
  text-align: center;
  margin-bottom: 30px;
}

.app-header h1 {
  font-size: 1.8rem;
  color: #1a56db;
}

.subtitle {
  font-size: 0.9rem;
  color: #666;
  margin-top: 4px;
}

.app-nav {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
}

.app-nav a {
  padding: 8px 20px;
  text-decoration: none;
  color: #1a56db;
  border: 1px solid #1a56db;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: background 0.2s, color 0.2s;
}

.app-nav a:hover {
  background: #e8effd;
}

.app-nav a.router-link-active {
  background: #1a56db;
  color: #fff;
}

.app-main {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
</style>
