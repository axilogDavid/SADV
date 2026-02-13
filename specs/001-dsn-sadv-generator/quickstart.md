# Quickstart: Generateur de fichier DSN SADV

**Feature Branch**: `001-dsn-sadv-generator`

## Prerequis

- Node.js 20+ (LTS)
- npm ou pnpm

## Installation

```bash
# Cloner le repo et aller sur la branche feature
git checkout 001-dsn-sadv-generator

# Installer les dependances
npm install

# Lancer le serveur de developpement
npm run dev
```

L'application est accessible sur `http://localhost:5173`

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| Framework | Vue 3 (Composition API) |
| Build | Vite |
| Langage | TypeScript |
| Styles | CSS natif (ou Tailwind CSS si besoin) |
| Routage | Vue Router (hash mode) |
| Stockage config | localStorage |
| Stockage historique | IndexedDB |
| Tests | Vitest (unit) + Playwright (e2e) |

## Structure du projet

```
src/
├── App.vue                  # Composant racine + layout
├── main.ts                  # Point d'entree
├── router.ts                # Configuration des routes
├── components/              # Composants reutilisables
│   ├── FormInput.vue        # Champ de formulaire avec validation
│   ├── FormSelect.vue       # Select avec validation
│   └── ValidationMessage.vue # Affichage des erreurs
├── pages/                   # Pages / vues
│   ├── ConfigEntreprise.vue # Configuration entreprise + etablissements
│   ├── SaisieIndividu.vue   # Formulaire de saisie individu
│   └── Historique.vue       # Liste des signalements generes
├── services/                # Logique metier
│   ├── dsn-generator.ts     # Generation du fichier DSN
│   ├── validators.ts        # Fonctions de validation (NIR, SIREN, etc.)
│   ├── config-storage.ts    # Stockage localStorage
│   └── historique-storage.ts # Stockage IndexedDB
├── models/                  # Types et interfaces
│   └── interfaces.ts        # Interfaces TypeScript
└── utils/                   # Utilitaires
    └── file-download.ts     # Declenchement du telechargement

tests/
├── unit/
│   ├── validators.test.ts   # Tests validation NIR, SIREN, SIRET
│   └── dsn-generator.test.ts # Tests generation DSN
└── e2e/
    └── saisie-complete.test.ts # Test parcours complet
```

## Commandes

```bash
npm run dev        # Serveur de developpement
npm run build      # Build de production
npm run preview    # Previsualiser le build
npm run test       # Lancer les tests unitaires
npm run test:e2e   # Lancer les tests e2e
npm run lint       # Linting
```

## Pages de l'application

1. **Configuration** (`#/config`) : Gestion des entreprises, etablissements et contact emetteur
2. **Saisie** (`#/saisie`) : Formulaire de saisie de l'individu non salarie + generation DSN
3. **Historique** (`#/historique`) : Liste des signalements generes + re-telechargement
