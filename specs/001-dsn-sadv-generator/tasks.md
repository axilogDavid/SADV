# Tasks: Generateur de fichier DSN SADV

**Input**: Design documents from `/specs/001-dsn-sadv-generator/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/interfaces.ts, contracts/dsn-blocks.md, quickstart.md

**Tests**: Non demandes dans la specification. Pas de taches de tests dediees.

**Organization**: Taches groupees par user story pour permettre une implementation et une validation independantes de chaque story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Peut s'executer en parallele (fichiers differents, pas de dependances)
- **[Story]**: User story concernee (US1, US2, US3)
- Chemins exacts dans les descriptions

---

## Phase 1: Setup (Infrastructure partagee)

**Purpose**: Initialisation du projet Vue 3 + Vite + TypeScript et structure de base

- [x] T001 Initialize Vite + Vue 3 + TypeScript project with vue-router dependency in package.json, vite.config.ts, tsconfig.json, index.html
- [x] T002 [P] Create application entry point in src/main.ts (Vue app + router initialization)
- [x] T003 [P] Configure Vue Router with hash mode and 3 routes (config, saisie, historique) in src/router.ts
- [x] T004 [P] Create App.vue root component with navigation links and router-view in src/App.vue

**Checkpoint**: Le projet demarre avec `npm run dev` et affiche les 3 routes vides

---

## Phase 2: Foundational (Prerequis bloquants)

**Purpose**: Types, validation, composants reutilisables et services de base necessaires a TOUTES les user stories

**⚠️ CRITICAL**: Aucune user story ne peut commencer avant la fin de cette phase

- [x] T005 [P] Create TypeScript interfaces and types (Entreprise, Etablissement, ContactEmetteur, IndividuNonSalarie, SignalementSADV, ValidationResult, enums) in src/models/interfaces.ts from contracts/interfaces.ts
- [x] T006 [P] Implement validation functions (validerNIR with Corse 2A/2B and modulo 97, validerNTT, validerSIREN, validerSIRET with SIREN coherence, validerIndividu, validerEntreprise, validerEtablissement) in src/services/validators.ts
- [x] T007 [P] Define DSN block rubric definitions and line formatting function (format `S[section].G[group].[field],'[value]'` with CRLF) for all 9 blocks (S10.G00.00 through S90.G00.90) in src/services/dsn-blocks.ts
- [x] T008 [P] Implement config-storage service (CRUD localStorage for entreprises key `sadv_entreprises`, etablissements key `sadv_etablissements`, contact key `sadv_contact`, compteur ordre key `sadv_compteur_[siret]`) in src/services/config-storage.ts
- [x] T009 [P] Implement file download trigger utility (Blob creation + anchor click + auto-revoke) in src/services/file-download.ts
- [x] T010 [P] Create FormInput.vue reusable component (label, text input, maxlength, required, error display) in src/components/FormInput.vue
- [x] T011 [P] Create FormSelect.vue reusable component (label, select options, required, error display) in src/components/FormSelect.vue
- [x] T012 [P] Create ValidationMessage.vue reusable component (inline error message display) in src/components/ValidationMessage.vue

**Checkpoint**: Toutes les briques de base sont pretes — l'implementation des user stories peut commencer

---

## Phase 3: User Story 1 - Saisie des informations et generation du fichier DSN SADV nature 06 (Priority: P1) 🎯 MVP

**Goal**: Permettre la saisie des informations d'un individu non salarie et generer un fichier DSN SADV nature 06 conforme au cahier technique P26V01, telechargeable par l'utilisateur

**Independent Test**: Remplir le formulaire avec un individu fictif (NIR valide, adresse complete), selectionner une entreprise/etablissement configure, cliquer sur Generer et verifier que le fichier telecharge contient les 9 blocs DSN dans l'ordre correct avec la nature 06

### Implementation for User Story 1

- [x] T013 [US1] Implement DSN generator service: assemble 9 blocks in order (S10→S20→S21→S89→S90), format all rubrics per dsn-blocks.ts definitions, compute S90.G00.90 rubric count, generate file name (SIRET + nature + numero ordre + date), return UTF-8 content with CRLF line endings in src/services/dsn-generator.ts
- [x] T014 [US1] Create SaisieIndividu page: enterprise/establishment dropdown selection (from config-storage), individu identity form (nom, prenoms, sexe, date naissance, lieu naissance with departement 2A/2B support), NIR/NTT toggle with conditional fields and validation, address form, real-time validation display, generate button (disabled until valid), trigger DSN generation + file download in src/pages/SaisieIndividu.vue

**Checkpoint**: Un utilisateur peut saisir un individu, generer et telecharger un fichier DSN SADV nature 06 valide

---

## Phase 4: User Story 2 - Configuration de l'entreprise et de l'etablissement (Priority: P2)

**Goal**: Permettre la configuration persistante des entreprises du groupe et de leurs etablissements, ainsi que du contact emetteur, pour eviter la re-saisie a chaque signalement

**Independent Test**: Creer une entreprise avec SIREN, ajouter 2 etablissements avec SIRET coherents, configurer le contact emetteur, recharger la page et verifier que toutes les donnees sont conservees et apparaissent dans les selections de la page Saisie

### Implementation for User Story 2

- [x] T015 [US2] Create ConfigEntreprise page: entreprise CRUD form (SIREN validated, raison sociale, adresse, code APE), etablissement CRUD form per entreprise (SIRET validated against parent SIREN, enseigne, adresse, code APE, NIC auto-derived), contact emetteur form (civilite, nom, prenom, telephone, email), list display with edit/delete, localStorage persistence via config-storage service in src/pages/ConfigEntreprise.vue

**Checkpoint**: Les informations entreprise/etablissement sont persistees et disponibles dans la page Saisie

---

## Phase 5: User Story 3 - Historique des signalements generes (Priority: P3)

**Goal**: Conserver un historique des signalements SADV generes en IndexedDB et permettre la consultation et le re-telechargement des fichiers

**Independent Test**: Generer 3 signalements pour des individus differents, acceder a la page Historique, verifier que les 3 apparaissent avec date/nom/etablissement, cliquer sur Re-telecharger et verifier que le fichier est identique a l'original

### Implementation for User Story 3

- [x] T016 [P] [US3] Implement historique-storage service (IndexedDB database `sadv_signalements`, store CRUD: getListe sorted by createdAt desc, getSignalement by id, sauvegarder, supprimer) in src/services/historique-storage.ts
- [x] T017 [US3] Create Historique page: list of signalements (date, nom individu, entreprise, etablissement), re-download button per signalement triggering file-download with stored fichierDsn content, delete button with confirmation in src/pages/Historique.vue
- [x] T018 [US3] Integrate historique save into SaisieIndividu: after successful DSN generation and download, create SignalementSADV record and save to historique-storage in src/pages/SaisieIndividu.vue

**Checkpoint**: Tous les signalements generes sont archives et re-telechargeables depuis l'historique

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Ameliorations transversales et validation finale

- [x] T019 Add first-visit redirect: if no entreprise configured, redirect to config page with guidance message in src/App.vue
- [x] T020 Validate generated DSN file structure against cahier technique P26V01 rules (block order, rubric order, SIREN/SIRET coherence, nature 06, no forbidden blocks)
- [x] T021 Run quickstart.md validation (npm run dev, npm run build, all 3 pages functional)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Aucune dependance - peut demarrer immediatement
- **Foundational (Phase 2)**: Depend de la fin du Setup - **BLOQUE toutes les user stories**
- **User Stories (Phase 3+)**: Toutes dependent de la fin de la phase Foundational
  - US1 et US2 peuvent theoriquement avancer en parallele
  - US3 depend de US1 (besoin de la generation pour sauvegarder)
- **Polish (Phase 6)**: Depend de toutes les user stories terminees

### User Story Dependencies

- **User Story 1 (P1)**: Peut commencer apres Phase 2 - Depend de config-storage (T008) pour lire les entreprises/etablissements. Pour un test MVP pur, des donnees de config doivent etre saisies via US2 d'abord ou pre-chargees.
- **User Story 2 (P2)**: Peut commencer apres Phase 2 - Independante de US1. Fournit les donnees de configuration que US1 consomme.
- **User Story 3 (P3)**: Peut commencer apres Phase 2 pour T016/T017 - T018 depend de US1 (integration dans SaisieIndividu)

### Within Each User Story

- Services avant pages
- Core implementation avant integration
- Story complete avant passage a la suivante (en mode sequentiel)

### Parallel Opportunities

- Toutes les taches [P] du Setup (T002, T003, T004) en parallele
- Toutes les taches [P] de Foundational (T005-T012) en parallele (8 fichiers independants)
- US1 et US2 peuvent progresser en parallele apres Foundational
- T016 (historique-storage) peut demarrer en parallele avec US1/US2

---

## Parallel Example: Phase 2 (Foundational)

```bash
# Lancer toutes les taches Foundational en parallele (8 fichiers differents):
Task: "Create interfaces in src/models/interfaces.ts"          # T005
Task: "Implement validators in src/services/validators.ts"      # T006
Task: "Define DSN blocks in src/services/dsn-blocks.ts"         # T007
Task: "Implement config-storage in src/services/config-storage.ts" # T008
Task: "Implement file-download in src/services/file-download.ts" # T009
Task: "Create FormInput.vue in src/components/FormInput.vue"     # T010
Task: "Create FormSelect.vue in src/components/FormSelect.vue"   # T011
Task: "Create ValidationMessage.vue in src/components/ValidationMessage.vue" # T012
```

## Parallel Example: User Story 1

```bash
# T013 et T014 sont sequentiels (la page depend du service)
Task: "Implement DSN generator in src/services/dsn-generator.ts" # T013 d'abord
Task: "Create SaisieIndividu page in src/pages/SaisieIndividu.vue" # T014 ensuite
```

---

## Implementation Strategy

### MVP First (User Story 1 + prerequis US2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - bloque tout)
3. Complete Phase 4: US2 (configurer au moins 1 entreprise + 1 etablissement)
4. Complete Phase 3: US1 (saisie + generation)
5. **STOP et VALIDATION**: Tester la generation d'un fichier DSN complet
6. Deposer le fichier sur net-entreprises.fr pour validation reelle

### Incremental Delivery

1. Setup + Foundational → Infrastructure prete
2. US2 (Config) → Entreprises configurees
3. US1 (Saisie + Generation) → **MVP fonctionnel !** Generation de fichiers DSN
4. US3 (Historique) → Confort d'utilisation, re-telechargement
5. Polish → Redirections, validations finales

### Note sur l'ordre recommande

Bien que US1 soit priorite P1 et US2 priorite P2, il est recommande d'implementer **US2 avant US1** car la page de saisie (US1) a besoin d'entreprises/etablissements configures pour fonctionner. L'alternative serait d'implementer US1 avec des champs de saisie directe pour l'entreprise, puis de les remplacer par des selections depuis la config.

---

## Notes

- [P] = fichiers differents, pas de dependances
- [Story] = rattachement a la user story pour tracabilite
- Pas de tests dedies (non demandes dans la spec)
- Le fichier DSN doit utiliser UTF-8 avec terminaisons CRLF (\r\n)
- Le NIR Corse (2A/2B) necessite un traitement special dans le calcul modulo 97
- Le bloc S89.G00.91 est specifique a la nature 06 (individu non salarie)
- Commit apres chaque tache ou groupe logique
