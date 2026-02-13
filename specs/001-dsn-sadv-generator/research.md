# Research: Generateur de fichier DSN SADV

**Feature Branch**: `001-dsn-sadv-generator`
**Date**: 2026-02-12

## Decision 1: Stack technique frontend

**Decision**: Vue 3 + Vite + TypeScript

**Rationale**:
- Application 100% client-side (pas de backend), orientee formulaires
- Vue 3 offre un excellent binding bidirectionnel (`v-model`) ideal pour les formulaires complexes
- TypeScript apporte la securite de typage necessaire pour les structures DSN strictes
- Vite fournit un tooling rapide (HMR, build)
- Bundle leger (~50-60KB gzipped pour le runtime Vue)
- Ecosysteme mature avec de bonnes librairies de validation (VeeValidate ou validation custom)
- Tres repandu en France, facilite la maintenance future

**Alternatives considerees**:
- Svelte + Vite : plus leger (~20-30KB), syntaxe tres propre, mais ecosysteme plus petit et moins familier pour la plupart des developpeurs
- React + Vite : plus verbeux pour les formulaires (controlled components), bundle plus lourd (~80-100KB), surdimensionne pour cette appli
- Vanilla JS : trop de boilerplate pour gerer les formulaires, la validation, et la reactivite

## Decision 2: Stockage local

**Decision**: localStorage pour la configuration (entreprises/etablissements), IndexedDB pour l'historique des signalements

**Rationale**:
- localStorage est simple pour les donnees de configuration (quelques dizaines de Ko)
- IndexedDB est prefere pour l'historique car il supporte de plus gros volumes et des requetes structurees
- Pas de serveur ni de base de donnees externe (spec: application locale dans le navigateur)

**Alternatives considerees**:
- localStorage uniquement : simple mais limite a ~5MB, pas de requetes structurees
- IndexedDB uniquement : plus complexe pour les donnees simples de config
- SQLite via WASM : surdimensionne pour ce besoin

## Decision 3: Validation des formulaires

**Decision**: Validation custom en TypeScript, sans librairie externe

**Rationale**:
- Les regles de validation sont specifiques au domaine DSN (NIR, NTT, SIREN, SIRET)
- Ces validateurs n'existent dans aucune librairie standard
- Ecrire des fonctions de validation pures en TypeScript est testable et maintenable
- Evite une dependance supplementaire

**Alternatives considerees**:
- VeeValidate + Zod : puissant mais ajoute de la complexite pour des regles 100% custom
- Yup : meme constat
- HTML5 native validation : insuffisant pour NIR/SIREN

## Decision 4: Generation du fichier DSN

**Decision**: Module TypeScript dedie (`dsn-generator.ts`) qui assemble les blocs DSN ligne par ligne

**Rationale**:
- Le format DSN est un fichier texte plat avec des lignes au format `S[xx].G[xx].[xx].[xxx],'valeur'`
- Chaque bloc est une suite ordonnee de rubriques
- Un generateur modulaire (un module par bloc) facilite les tests unitaires et l'ajout futur d'autres natures SADV

**Alternatives considerees**:
- Template string statique : fragile, difficile a tester
- Librairie DSN existante : aucune librairie open-source connue pour la generation DSN en JavaScript

## Decision 5: Routage

**Decision**: Vue Router avec hash mode

**Rationale**:
- 3-4 pages (config, saisie, historique, eventuellement detail)
- Hash mode (`#/config`, `#/saisie`) fonctionne sans serveur web
- L'application peut etre ouverte directement depuis le systeme de fichiers ou un serveur statique simple

**Alternatives considerees**:
- Pas de routeur (rendering conditionnel) : suffisant mais moins propre pour la navigation
- History mode : necessite un serveur web configure

## Decision 6: Format du fichier DSN

**Decision**: Format texte plat, encodage UTF-8, selon le cahier technique P26V01

**Rationale**:
- Chaque ligne suit le format : `S[section].G[group].[block].[rubric],'valeur'`
- Les valeurs sont encadrees par des apostrophes simples
- Le fichier commence par le bloc Envoi (S10.G00.00) et se termine par le Total de l'envoi (S90.G00.90)
- Encodage UTF-8 (confirme en clarification)
- Fin de ligne : CR+LF (convention Windows, standard DSN)

**Structure du fichier pour SADV nature 06**:
```
S10.G00.00.001,'SADV-GENERATOR'
S10.G00.00.002,'...'
... (bloc Envoi)
S10.G00.01.001,'...'
... (bloc Emetteur)
S10.G00.02.001,'...'
... (bloc Contact Emetteur)
S20.G00.05.001,'...'
... (bloc Declaration SADV)
S21.G00.06.001,'...'
... (bloc Entreprise)
S21.G00.11.001,'...'
... (bloc Etablissement)
S89.G00.91.001,'...'
... (bloc Individu non salarie)
S90.G00.90.001,'...'
... (bloc Total)
```

## Decision 7: Conventions de nommage du fichier DSN

**Decision**: `[SIRET]-[nature]-[numero_ordre]-[date]-[identifiant].dsn`

**Rationale**:
- Le cahier technique DSN impose un format normalise pour le nom de fichier
- Le SIRET identifie l'etablissement declarant
- La nature identifie le type de signalement (06)
- Le numero d'ordre assure l'unicite
