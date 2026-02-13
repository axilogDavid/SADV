# Implementation Plan: Generateur de fichier DSN SADV

**Branch**: `001-dsn-sadv-generator` | **Date**: 2026-02-12 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-dsn-sadv-generator/spec.md`

## Summary

Application web client-side (Vue 3 + Vite + TypeScript) permettant a une gestionnaire de paie de saisir les informations d'un individu non salarie et de generer un fichier DSN SADV de nature 06 (Appel de taux de PAS) conforme au cahier technique P26V01, a deposer manuellement sur net-entreprises.fr. L'application gere un groupe d'entreprises avec leurs etablissements, et conserve un historique des signalements generes.

## Technical Context

**Language/Version**: TypeScript 5.x, Vue 3.4+
**Primary Dependencies**: Vue 3 (Composition API), Vue Router, Vite 5+
**Storage**: localStorage (config entreprise/etablissement), IndexedDB (historique signalements)
**Testing**: Vitest (unit), Playwright (e2e)
**Target Platform**: Navigateurs modernes (Chrome 90+, Edge 90+, Firefox 90+), Windows
**Project Type**: Single (frontend-only, pas de backend)
**Performance Goals**: Generation du fichier DSN < 100ms, chargement initial < 1s
**Constraints**: 100% client-side, pas de serveur, pas de dependance reseau, stockage local uniquement
**Scale/Scope**: 1 utilisateur, ~10 entreprises, ~50 etablissements, ~1000 signalements max

## Constitution Check

*GATE: Pas de fichier constitution.md dans le projet. Aucune contrainte architecturale imposee.*

Post-design re-check: Le design respecte les principes de simplicite (single project, pas d'abstraction inutile, pas de backend). Aucune violation detectee.

## Project Structure

### Documentation (this feature)

```text
specs/001-dsn-sadv-generator/
├── plan.md              # Ce fichier
├── spec.md              # Specification fonctionnelle
├── research.md          # Decisions techniques
├── data-model.md        # Modele de donnees
├── quickstart.md        # Guide de demarrage
├── contracts/           # Interfaces TypeScript
│   └── interfaces.ts
├── checklists/
│   └── requirements.md  # Checklist qualite spec
└── tasks.md             # Taches (genere par /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── App.vue                    # Composant racine, layout et navigation
├── main.ts                    # Point d'entree, initialisation Vue + Router
├── router.ts                  # Configuration des routes (hash mode)
├── components/                # Composants reutilisables
│   ├── FormInput.vue          # Champ texte avec label et validation
│   ├── FormSelect.vue         # Liste deroulante avec validation
│   └── ValidationMessage.vue  # Affichage inline des erreurs
├── pages/                     # Pages / vues
│   ├── ConfigEntreprise.vue   # CRUD entreprises + etablissements + contact
│   ├── SaisieIndividu.vue     # Formulaire individu + generation DSN
│   └── Historique.vue         # Liste signalements + re-telechargement
├── services/                  # Logique metier (fonctions pures + services)
│   ├── dsn-generator.ts       # Assemblage des blocs DSN
│   ├── dsn-blocks.ts          # Definition des rubriques par bloc
│   ├── validators.ts          # Validation NIR, NTT, SIREN, SIRET
│   ├── config-storage.ts      # CRUD localStorage (entreprises, etablissements)
│   ├── historique-storage.ts  # CRUD IndexedDB (signalements)
│   └── file-download.ts       # Declenchement du telechargement navigateur
├── models/                    # Types et interfaces TypeScript
│   └── interfaces.ts          # Toutes les interfaces (copie depuis contracts/)
└── __tests__/                 # Tests
    ├── validators.test.ts     # Tests unitaires validation
    ├── dsn-generator.test.ts  # Tests unitaires generation DSN
    └── dsn-blocks.test.ts     # Tests unitaires blocs DSN

index.html                     # Page HTML racine (Vite)
vite.config.ts                 # Configuration Vite
tsconfig.json                  # Configuration TypeScript
package.json                   # Dependances et scripts
```

**Structure Decision**: Projet single (frontend-only) car l'application fonctionne entierement dans le navigateur sans backend. Pas de separation frontend/backend. La logique metier (generation DSN, validation) est dans `services/`, les types dans `models/`, et l'interface dans `components/` + `pages/`.

## Complexity Tracking

> Aucune violation de constitution detectee (pas de constitution). Design simple et direct.
