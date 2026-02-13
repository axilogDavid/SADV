# DSN Blocks Reference: SADV Nature 06 (P26V01)

**Caveat**: Ces rubriques sont basees sur la connaissance du cahier technique DSN. A valider contre le cahier technique officiel P26V01 telechargeable sur net-entreprises.fr.

## Format general

- Encodage : UTF-8
- Format de ligne : `S[section].G[group].[field],'[valeur]'`
- Separateur de ligne : CR+LF (`\r\n`)
- Valeurs entre apostrophes simples
- Dates au format `JJMMAAAA` (8 caracteres, sans separateur)

## S10.G00.00 - Envoi (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S10.G00.00.001 | Norme utilisee | X | 20 | O | Version du cahier technique : `P26V01` |
| S10.G00.00.002 | Nature de l'envoi | X | 2 | O | `01` = reel, `02` = test |
| S10.G00.00.003 | Type de l'envoi | X | 2 | O | `01` = premier envoi, `02` = annule et remplace |
| S10.G00.00.004 | Numero d'ordre de l'envoi | N | 6 | O | Sequentiel, zero-padded |
| S10.G00.00.005 | Date de creation du fichier | D | 8 | O | Format JJMMAAAA |
| S10.G00.00.006 | Heure de creation du fichier | X | 6 | O | Format HHMMSS |
| S10.G00.00.007 | Point de depot | X | 2 | O | `01` = net-entreprises.fr, `02` = MSA |
| S10.G00.00.008 | Code envoi essai ou reel | X | 2 | O | `01` = test, `02` = reel |

## S10.G00.01 - Emetteur (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S10.G00.01.001 | SIREN de l'emetteur | X | 9 | O | 9 chiffres |
| S10.G00.01.002 | NIC de l'emetteur | X | 5 | O | 5 chiffres |
| S10.G00.01.003 | Nom ou raison sociale | X | 80 | O | Raison sociale emetteur |
| S10.G00.01.004 | Adresse - Numero, voie | X | 50 | O | Adresse complete |
| S10.G00.01.005 | Adresse - Code postal | X | 5 | O | Code postal |
| S10.G00.01.006 | Adresse - Localite | X | 50 | O | Commune |
| S10.G00.01.007 | Editeur du logiciel | X | 80 | O | Nom de l'editeur |
| S10.G00.01.008 | Nom du logiciel | X | 80 | O | Nom du logiciel de paie |
| S10.G00.01.009 | Version du logiciel | X | 20 | O | Version |
| S10.G00.01.010 | Code du logiciel | X | 20 | F | Code GIP-MDS (facultatif) |
| S10.G00.01.011 | Complement de localite | X | 50 | F | Complement adresse |
| S10.G00.01.012 | Code pays | X | 2 | F | ISO pays (defaut: FR) |

## S10.G00.02 - Contact Emetteur (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S10.G00.02.001 | Code civilite | X | 2 | O | `01` = M., `02` = Mme |
| S10.G00.02.002 | Nom du contact | X | 80 | O | Nom |
| S10.G00.02.003 | Prenom du contact | X | 80 | O | Prenom |
| S10.G00.02.004 | Telephone du contact | X | 20 | O | Telephone |
| S10.G00.02.005 | Email du contact | X | 100 | O | Adresse email |

## S20.G00.05 - DSN Signal Amorcage (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S20.G00.05.001 | Nature de l'evenement | X | 2 | O | **`06`** pour appel taux PAS |
| S20.G00.05.002 | Identifiant unique du signalement | X | 50 | O | Unique par SIRET declarant |
| S20.G00.05.003 | Date du signalement | D | 8 | O | Format JJMMAAAA |
| S20.G00.05.004 | SIRET de l'etablissement | X | 14 | O | SIRET 14 chiffres |
| S20.G00.05.005 | Numero d'ordre de la declaration | N | 6 | O | Sequentiel |
| S20.G00.05.006 | Date de constitution du signalement | D | 8 | O | Date de generation |
| S20.G00.05.007 | Numero de fraction | N | 3 | O | Typiquement `001` |

## S20.G00.07 - Contact chez le declare (0,*)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S20.G00.07.001 | Code civilite | X | 2 | O | `01` = M., `02` = Mme |
| S20.G00.07.002 | Nom | X | 80 | O | Nom |
| S20.G00.07.003 | Prenom | X | 80 | O | Prenom |
| S20.G00.07.004 | Telephone | X | 20 | O | Telephone |
| S20.G00.07.005 | Email | X | 100 | O | Adresse email |

*Bloc optionnel. Si present, toutes les rubriques O sont obligatoires.*

## S21.G00.06 - Entreprise (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S21.G00.06.001 | SIREN | X | 9 | O | 9 chiffres |
| S21.G00.06.002 | NIC du siege | X | 5 | O | NIC du siege social |
| S21.G00.06.003 | Code APET | X | 5 | O | Code APE/NAF |
| S21.G00.06.004 | Adresse - Numero, voie | X | 50 | O | Adresse |
| S21.G00.06.005 | Code postal | X | 5 | O | Code postal |
| S21.G00.06.006 | Localite | X | 50 | O | Commune |
| S21.G00.06.007 | Complement de localite | X | 50 | F | Complement |
| S21.G00.06.008 | Code pays | X | 2 | F | ISO pays |
| S21.G00.06.009 | Code distribution etranger | X | 50 | F | Distribution etranger |
| S21.G00.06.010 | Raison sociale | X | 80 | O | Raison sociale |
| S21.G00.06.011 | Effectif moyen | N | 10 | F | Effectif (optionnel pour signalements) |

## S21.G00.11 - Etablissement (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S21.G00.11.001 | NIC | X | 5 | O | NIC de l'etablissement |
| S21.G00.11.002 | Code APET | X | 5 | O | Code APE/NAF |
| S21.G00.11.003 | Adresse - Numero, voie | X | 50 | O | Adresse |
| S21.G00.11.004 | Code postal | X | 5 | O | Code postal |
| S21.G00.11.005 | Localite | X | 50 | O | Commune |
| S21.G00.11.006 | Complement de localite | X | 50 | F | Complement |
| S21.G00.11.007 | Code pays | X | 2 | F | ISO pays |
| S21.G00.11.008 | Code distribution etranger | X | 50 | F | Distribution etranger |
| S21.G00.11.009 | Complement de l'adresse | X | 50 | F | Complement adresse |
| S21.G00.11.015 | Enseigne | X | 80 | F | Enseigne de l'etablissement |

## S89.G00.91 - Individu non salarie (0,1 - obligatoire pour nature 06)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S89.G00.91.001 | NIR | X | 13 | O* | 13 chiffres (sans cle). *Conditionnel avec NTT |
| S89.G00.91.002 | Nom de famille | X | 80 | O | Nom de naissance |
| S89.G00.91.003 | Prenoms | X | 80 | O | Prenoms |
| S89.G00.91.004 | Date de naissance | D | 8 | O | Format JJMMAAAA |
| S89.G00.91.005 | Sexe | X | 2 | O | `01` = Homme, `02` = Femme |
| S89.G00.91.006 | Lieu de naissance | X | 30 | O | Commune de naissance |
| S89.G00.91.007 | Code departement de naissance | X | 3 | F | 2 chiffres (metro), 2A/2B (Corse), 3 chiffres (DOM-TOM) |
| S89.G00.91.008 | Code pays de naissance | X | 2 | F | Code ISO pays |
| S89.G00.91.009 | Complement de nom | X | 80 | F | Nom d'usage |
| S89.G00.91.010 | Code commune de naissance | X | 5 | F | Code INSEE commune |
| S89.G00.91.011 | Adresse - Numero, voie | X | 50 | F | Adresse |
| S89.G00.91.012 | Code postal | X | 5 | F | Code postal |
| S89.G00.91.013 | Localite | X | 50 | F | Commune |
| S89.G00.91.014 | Code pays | X | 2 | F | Code ISO pays residence |
| S89.G00.91.015 | Code distribution etranger | X | 50 | F | Distribution etranger |
| S89.G00.91.016 | Complement de l'adresse | X | 50 | F | Complement adresse |
| S89.G00.91.017 | NTT | X | 20 | C | Numero Technique Temporaire. *Conditionnel: obligatoire si NIR absent |
| S89.G00.91.018 | Cle du NIR | X | 2 | O* | Cle modulo 97. *Conditionnel avec NIR |

**Regle NIR/NTT** : Soit NIR (001) + Cle (018), soit NTT (017). Mutuellement exclusifs.

## S90.G00.90 - Total de l'envoi (1,1)

| Rubrique | Nom | Type | Long. | Oblig. | Description |
|----------|-----|------|-------|--------|-------------|
| S90.G00.90.001 | Nombre de rubriques | N | 10 | O | Nombre total de lignes de rubriques (hors ce bloc) |
| S90.G00.90.002 | Nombre de declarations | N | 6 | O | Nombre de declarations (`1` pour un SADV) |

## Regles de validation specifiques nature 06

1. **Ordre des blocs** : S10 → S20 → S21 → S89 → S90 (strict)
2. **Ordre des rubriques** : numerique croissant dans chaque bloc
3. **Coherence SIREN/SIRET** : S20.G00.05.004[0..9] = S21.G00.06.001
4. **Coherence NIC** : S20.G00.05.004[9..14] = S21.G00.11.001
5. **Nature** : S20.G00.05.001 doit etre `06`
6. **Blocs interdits** : S21.G00.30, S21.G00.40, S21.G00.15, S21.G00.70
7. **Un seul individu** : un seul bloc S89.G00.91 par fichier

## Types de donnees

| Code | Description |
|------|-------------|
| X | Alphanumerique |
| N | Numerique |
| D | Date (JJMMAAAA) |
| O | Obligatoire |
| F | Facultatif |
| C | Conditionnel |
