# Feature Specification: Generateur de fichier DSN SADV

**Feature Branch**: `001-dsn-sadv-generator`
**Created**: 2026-02-12
**Status**: Draft
**Input**: User description: "Application web de saisie des informations d'un individu pour generer un fichier DSN SADV (Signalement d'Amorcage de Donnees Variables) de nature 06 (Appel de taux de PAS pour un individu non salarie) a deposer sur net-entreprise.fr, en remplacement du service Topaze arrete fin 2025."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Saisie des informations et generation du fichier DSN SADV nature 06 (Priority: P1)

En tant que gestionnaire de paie, je souhaite saisir les informations d'identite d'un individu (nom, prenom, NIR, date de naissance) et generer un fichier DSN SADV de nature 06 (Appel de taux de PAS), afin de recuperer son taux personnalise de prelevement a la source aupres de la DGFIP avant sa premiere paie, en remplacement du service Topaze desormais arrete.

**Why this priority**: C'est la raison d'etre de l'application. Sans cette fonctionnalite, l'outil n'a aucune valeur. Depuis l'arret du service Topaze fin 2025, le signalement SADV de nature 06 est le seul moyen de recuperer le taux PAS d'un individu avant la DSN mensuelle.

**Independent Test**: Peut etre teste en remplissant le formulaire avec les donnees d'un individu fictif et en verifiant que le fichier DSN genere est conforme a la norme DSN (structure des blocs, format des rubriques, nature d'evenement 06).

**Acceptance Scenarios**:

1. **Given** le formulaire de saisie est affiche, **When** l'utilisateur remplit toutes les informations obligatoires de l'individu (nom, prenom, NIR, date de naissance, lieu de naissance) et selectionne l'etablissement, **Then** le bouton de generation devient actif.
2. **Given** toutes les informations obligatoires sont remplies, **When** l'utilisateur clique sur "Generer le fichier DSN", **Then** un fichier DSN au format texte est telecharge, contenant les blocs obligatoires (Envoi, Emetteur, Contact Emetteur, Declaration, Entreprise, Etablissement, Individu non salarie, Total de l'envoi) avec la nature d'evenement "06".
3. **Given** un champ obligatoire est manquant ou invalide, **When** l'utilisateur tente de generer le fichier, **Then** les champs en erreur sont mis en evidence avec un message explicatif et aucun fichier n'est genere.
4. **Given** le numero de securite sociale saisi est invalide (cle de controle incorrecte), **When** l'utilisateur quitte le champ, **Then** un message d'erreur specifique indique que le NIR est invalide.

---

### User Story 2 - Configuration de l'entreprise et de l'etablissement (Priority: P2)

En tant que gestionnaire de paie, je souhaite configurer une fois les informations de mon entreprise (SIREN, raison sociale, adresse) et de mes etablissements (SIRET, adresse, code APE), afin de ne pas avoir a les re-saisir a chaque nouveau signalement SADV.

**Why this priority**: La saisie repetitive des informations entreprise/etablissement est fastidieuse et source d'erreurs. Cette fonctionnalite ameliore significativement l'experience utilisateur et la fiabilite des declarations.

**Independent Test**: Peut etre teste en configurant une entreprise avec deux etablissements, puis en verifiant que ces informations sont persistees et pre-remplies lors de la creation d'un nouveau signalement.

**Acceptance Scenarios**:

1. **Given** aucune entreprise n'est configuree, **When** l'utilisateur accede a l'application pour la premiere fois, **Then** il est guide vers la configuration d'une premiere entreprise et d'au moins un etablissement.
2. **Given** plusieurs entreprises sont configurees, **When** l'utilisateur cree un nouveau signalement SADV, **Then** il selectionne d'abord l'entreprise, puis l'etablissement rattache, et les informations sont pre-remplies.
3. **Given** l'utilisateur saisit un SIRET, **When** le SIRET est valide, **Then** le systeme verifie la coherence entre le SIREN de l'entreprise et les 9 premiers chiffres du SIRET de l'etablissement.

---

### User Story 3 - Historique des signalements generes (Priority: P3)

En tant que gestionnaire de paie, je souhaite consulter l'historique des signalements SADV generes, afin de pouvoir retrouver et re-telecharger un fichier si necessaire.

**Why this priority**: Fonctionnalite de confort qui permet d'eviter de perdre un fichier genere et de garder une trace des appels de taux PAS effectues. Utile en utilisation quotidienne.

**Independent Test**: Peut etre teste en generant plusieurs signalements puis en verifiant que la liste d'historique affiche les bonnes informations et permet le re-telechargement.

**Acceptance Scenarios**:

1. **Given** des signalements ont ete generes precedemment, **When** l'utilisateur accede a l'historique, **Then** la liste affiche la date, le nom de l'individu et l'etablissement concerne.
2. **Given** un signalement est affiche dans l'historique, **When** l'utilisateur clique sur "Re-telecharger", **Then** le fichier DSN identique a celui genere initialement est telecharge.

---

### Edge Cases

- Que se passe-t-il si l'individu est ne en Corse (departements 2A/2B) ? Le calcul de la cle NIR doit gerer ces cas particuliers.
- Que se passe-t-il si l'individu est ne a l'etranger (NIR commencant par un code pays) ?
- L'individu sans NIR definitif peut etre declare avec un NTT (Numero Technique Temporaire). La validation de format est differente (pas de cle modulo 97). Le formulaire propose un choix NIR / NTT.
- Que se passe-t-il si l'utilisateur tente de generer un fichier avec des caracteres speciaux (accents, caracteres non-ASCII) dans les champs texte ? Le fichier DSN doit respecter l'encodage impose par la norme.
- Comment gerer un SIRET d'etablissement dont le SIREN ne correspond pas a l'entreprise configuree ?
- Que se passe-t-il si l'utilisateur genere deux signalements pour le meme individu le meme jour ?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le systeme DOIT permettre la saisie de l'identite d'un individu : nom de famille, nom d'usage, prenoms, sexe, date de naissance, lieu de naissance (commune, departement, pays), NIR (numero de securite sociale)
- **FR-002**: Le systeme DOIT valider le NIR en verifiant la cle de controle (modulo 97), y compris pour les personnes nees en Corse (2A/2B) et a l'etranger
- **FR-002b**: Le systeme DOIT supporter la saisie d'un NTT (Numero Technique Temporaire) comme alternative au NIR, avec une validation de format distincte (le NTT n'utilise pas la meme cle de controle que le NIR)
- **FR-003**: Le systeme DOIT permettre la saisie de l'adresse de l'individu (numero, voie, complement, code postal, commune, pays)
- **FR-004**: Le systeme DOIT permettre de configurer plusieurs entreprises (groupe), chacune identifiee par son SIREN, raison sociale, adresse du siege, code APE/NAF
- **FR-005**: Le systeme DOIT permettre de configurer un ou plusieurs etablissements par entreprise : SIRET, enseigne, adresse, code APE/NAF
- **FR-005b**: Le systeme DOIT permettre de selectionner l'entreprise puis l'etablissement lors de la creation d'un signalement
- **FR-006**: Le systeme DOIT generer un fichier DSN conforme au cahier technique DSN version P26V01, contenant les blocs suivants pour un signalement SADV de nature 06 :
  - S10.G00.00 - Envoi (1,1) - obligatoire
  - S10.G00.01 - Emetteur (1,1) - obligatoire
  - S10.G00.02 - Contact Emetteur (1,1) - obligatoire
  - S20.G00.05 - DSN Signal Amorcage (1,1) - obligatoire
  - S20.G00.07 - Contact chez le declare (0,*) - optionnel
  - S21.G00.06 - Entreprise (1,1) - obligatoire
  - S21.G00.11 - Etablissement (1,1) - obligatoire
  - S89.G00.91 - Individu non salarie (0,1) - obligatoire pour la nature 06
  - S90.G00.90 - Total de l'envoi (1,1) - obligatoire
- **FR-007**: Le systeme DOIT renseigner la nature de l'evenement avec la valeur "06" dans le bloc Declaration (S20.G00.05)
- **FR-008**: Le systeme DOIT nommer le fichier genere selon les conventions DSN (incluant le SIRET, la nature du signalement et un identifiant unique)
- **FR-009**: Le systeme DOIT valider la coherence des donnees saisies avant generation (SIREN/SIRET coherents, dates logiques, champs obligatoires remplis)
- **FR-010**: Le systeme DOIT persister les informations de l'entreprise et des etablissements pour reutilisation entre les sessions
- **FR-011**: Le systeme DOIT conserver un historique des signalements generes avec possibilite de re-telechargement
- **FR-012**: Le systeme DOIT generer les fichiers DSN en encodage UTF-8
- **FR-013**: Le systeme DOIT generer un numero d'ordre de declaration unique et incrementale pour chaque signalement

### Key Entities

- **Entreprise** : Entite juridique declarante, identifiee par son SIREN. Possede une raison sociale, une adresse de siege, un code APE. Une entreprise peut avoir un ou plusieurs etablissements.
- **Etablissement** : Lieu de rattachement pour la declaration, identifie par son SIRET (SIREN + NIC). Possede une enseigne, une adresse, un code APE. Rattache a une entreprise.
- **Individu non salarie** : Personne physique faisant l'objet de l'appel de taux PAS (bloc S89.G00.91). Identifie par son NIR, son nom, ses prenoms, sa date et lieu de naissance, son adresse.
- **Signalement SADV** : Declaration generee, regroupant l'ensemble des blocs DSN pour un individu. Possede la nature d'evenement 06, une date de generation, un numero d'ordre.

## Clarifications

### Session 2026-02-12

- Q: L'application doit-elle gerer une seule entreprise ou plusieurs ? → A: Plusieurs entreprises (groupe d'entreprises gere par une meme utilisatrice)
- Q: L'application doit-elle supporter la saisie d'un NTT en plus du NIR ? → A: Oui, supporter NIR et NTT avec validation differente pour chaque
- Q: Quel niveau de protection pour les donnees individuelles (NIR) stockees localement ? → A: Pas de protection particuliere, donnees en clair dans le navigateur (usage interne sur poste securise)
- Q: Quelle version du cahier technique DSN cibler ? → A: P26V01
- Q: Quel encodage pour les fichiers DSN generes ? → A: UTF-8

## Assumptions

- L'application cible un usage interne par une gestionnaire de paie gerant un groupe d'entreprises. Elle doit permettre de configurer et basculer entre plusieurs entreprises, chacune avec ses propres etablissements.
- L'application fonctionne en local dans le navigateur, sans necessiter de serveur distant. Les donnees (entreprises, etablissements, historique des signalements avec donnees individuelles) sont stockees en clair dans le navigateur. L'application est destinee a un usage sur poste securise ; aucun chiffrement local n'est requis.
- Le fichier DSN genere sera depose manuellement par l'utilisateur sur net-entreprises.fr. L'application ne gere pas le depot automatique.
- La version du cahier technique DSN ciblee est la **P26V01** (norme 2026 version 1). Les references de blocs et rubriques suivent cette version specifique.
- Seule la nature 06 (Appel de taux de PAS pour un individu non salarie) est implementee. Les autres natures (01-05, 07) pourront etre ajoutees ulterieurement si necessaire.
- L'application ne gere pas la reception ni le traitement des CRM (Comptes Rendus Metier) retournes par la DGFIP. La consultation des CRM se fait directement sur net-entreprises.fr.
- Pour la nature 06, le bloc individu utilise est S89.G00.91 (Individu non salarie), et non S21.G00.30 (Individu salarie). Les blocs Contrat (S21.G00.40) et Prevoyance (S21.G00.15, S21.G00.70) ne sont pas inclus.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un gestionnaire de paie peut saisir les informations d'un individu et generer un fichier DSN SADV nature 06 valide en moins de 3 minutes
- **SC-002**: 100% des fichiers generes passent avec succes le controle de conformite de net-entreprises.fr (aucun rejet pour erreur de format)
- **SC-003**: Les informations entreprise/etablissement saisies une premiere fois sont retrouvees automatiquement lors des sessions suivantes
- **SC-004**: La validation du NIR detecte 100% des numeros de securite sociale invalides avant generation du fichier
- **SC-005**: L'utilisateur peut retrouver et re-telecharger n'importe quel signalement genere precedemment en moins de 30 secondes
