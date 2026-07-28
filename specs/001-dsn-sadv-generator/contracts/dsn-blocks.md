# DSN Blocks Reference: SADV appel de taux PAS individu non salarie (P26V01)

**Statut** : ce document decrit les rubriques **reellement generees** par
`src/services/dsn-blocks.ts` / `src/services/dsn-generator.ts`. Il a ete corrige le
2026-07-28 : la version initiale (redigee avant implementation) contenait plusieurs
erreurs de numerotation et une mauvaise valeur de nature de declaration.
Reference : cahier technique DSN P26V01 (net-entreprises.fr).

## Identification du signalement

Un SADV n'est **pas** une nature de declaration `06`. Deux rubriques distinctes :

| Rubrique | Valeur | Signification |
|----------|--------|---------------|
| S20.G00.05.001 | `08` | Nature de la declaration = Signalement d'Amorcage des Donnees Variables |
| S20.G00.05.011 | `06` | Nature de l'evenement declencheur = Appel de taux PAS pour un individu non salarie |

C'est la valeur `06` en **.011** qui rend obligatoire le bloc `S89.G00.91` et exclut le
bloc `S21.G00.30`. Les SADV salaries (evenement `01`, `02`, `07`) utilisent au contraire
`S21.G00.30` et interdisent `S89.G00.91`.

## Format general

- Encodage : UTF-8
- Format de ligne : `S[section].G[groupe].[bloc].[rubrique],'[valeur]'`
- Separateur de ligne : CR+LF (`\r\n`), y compris apres la derniere ligne
- Valeurs entre apostrophes simples
- Dates au format `JJMMAAAA` (8 caracteres, sans separateur)
- Textes d'identite : accents supprimes et mise en majuscules (`normaliserTexte`)

## Ordre des blocs generes

```text
S10.G00.00  Envoi
S10.G00.01  Emetteur
S10.G00.02  Contact emetteur
S20.G00.05  Declaration (SADV)
S21.G00.06  Entreprise
S21.G00.11  Etablissement
S89.G00.91  Individu non salarie
S90.G00.90  Total de l'envoi
```

`S20.G00.07` (contact chez le declare) est implemente mais volontairement non inclus
(`dsn-generator.ts:71`).

## S10.G00.00 - Envoi (1,1)

| Rubrique | Nom | Valeur generee |
|----------|-----|----------------|
| S10.G00.00.001 | Nom du logiciel | `SADV Generator` |
| S10.G00.00.002 | Nom de l'editeur | `SADV Generator` |
| S10.G00.00.003 | Version du logiciel | `1.0.0` |
| S10.G00.00.005 | Code envoi essai ou reel | `01` = essai, `02` = reel (selon `modeTest`) |
| S10.G00.00.006 | Version de la norme | `P26V01` |
| S10.G00.00.007 | Point de depot | `01` = net-entreprises.fr |
| S10.G00.00.008 | Type de l'envoi | `01` = envoi normal |

`.004` n'est pas emis.

## S10.G00.01 - Emetteur (1,1)

| Rubrique | Nom | Source |
|----------|-----|--------|
| S10.G00.01.001 | SIREN de l'emetteur | `entreprise.siren` |
| S10.G00.01.002 | NIC de l'emetteur | NIC de l'etablissement declarant |
| S10.G00.01.003 | Nom ou raison sociale | `entreprise.raisonSociale` |
| S10.G00.01.004 | Adresse - Numero, voie | `entreprise.adresseVoie` |
| S10.G00.01.005 | Code postal | `entreprise.codePostal` |
| S10.G00.01.006 | Localite | `entreprise.commune` |
| S10.G00.01.009 | Complement de la localisation | `entreprise.adresseComplement` (emis si renseigne) |

## S10.G00.02 - Contact Emetteur (1,1)

| Rubrique | Nom | Source |
|----------|-----|--------|
| S10.G00.02.001 | Code civilite | `01` = M., `02` = Mme |
| S10.G00.02.002 | Nom et prenom | `nom` + espace + `prenom` (une seule rubrique) |
| S10.G00.02.004 | Adresse mel | `contact.email` |
| S10.G00.02.005 | Adresse telephonique | `contact.telephone` |

**Attention** : `.003` n'existe pas en P26V01, nom et prenom sont concatenes en `.002`.
`.004` est l'email et `.005` le telephone (et non l'inverse).

## S20.G00.05 - Declaration (1,1)

| Rubrique | Nom | Valeur generee |
|----------|-----|----------------|
| S20.G00.05.001 | Nature de la declaration | `08` (SADV) |
| S20.G00.05.002 | Type de la declaration | `01` = normale, `02` = annule et remplace |
| S20.G00.05.003 | Numero de fraction | `11` |
| S20.G00.05.004 | Numero d'ordre de la declaration | sequentiel, **sans zeros non significatifs** |
| S20.G00.05.007 | Date de constitution | date du jour, `JJMMAAAA` |
| S20.G00.05.009 | Identifiant metier | `[REFERENCE]-[numeroOrdre]`, ou `[SIREN]-[numeroOrdre]` a defaut |
| S20.G00.05.011 | Nature de l'evenement declencheur | `06` |

### Identifiant metier (S20.G00.05.009)

Definition du cahier technique : type `X`, longueur `[1,15]`, contenu libre — aucune
structure n'est imposee. Contrainte CCH-11 : la valeur doit differer du
`Numero d'inscription au repertoire - S21.G00.30.001` si celui-ci est renseigne, ce qui
n'est jamais le cas ici (le bloc `S21.G00.30` est absent des SADV individu non salarie).

C'est la seule rubrique du signalement dont le contenu est libre. Le generateur la
construit en `construireIdentifiantMetier` (`dsn-generator.ts`) :

| Cas | Valeur generee | Exemple |
|-----|----------------|---------|
| Reference saisie | `[REFERENCE]-[numeroOrdre]` | `DOSSIER1-7` |
| Champ laisse vide | `[SIREN]-[numeroOrdre]` | `123456789-7` |

La reference est saisie dans le formulaire (champ facultatif), limitee a **8 caracteres**
alphanumeriques et tirets. Cette limite laisse 6 caracteres au numero d'ordre et garantit
donc le respect des 15 caracteres jusqu'au signalement n°999999. Elle exclut aussi
l'apostrophe, qui casserait la ligne generee puisque les valeurs DSN sont encadrees par
des apostrophes simples.

Le numero d'ordre en suffixe rend l'identifiant unique par etablissement meme si la meme
reference est reutilisee. Si la concatenation depassait malgre tout 15 caracteres, la
generation echoue avec un message explicite plutot que de tronquer silencieusement.

La reference saisie est conservee dans l'historique (`SignalementSADV.referenceMetier`)
et affichee dans le tableau, pour permettre le rapprochement avec le compte rendu metier.

## S20.G00.07 - Contact chez le declare (0,*) - non genere

| Rubrique | Nom |
|----------|-----|
| S20.G00.07.001 | Nom et prenom |
| S20.G00.07.002 | Telephone |
| S20.G00.07.003 | Email |

Pas de rubrique civilite dans ce bloc. Bloc implemente (`blocContactDeclare`) mais non
appele par le generateur.

## S21.G00.06 - Entreprise (1,1)

| Rubrique | Nom | Source |
|----------|-----|--------|
| S21.G00.06.001 | SIREN | `entreprise.siren` |
| S21.G00.06.002 | NIC du siege | NIC de l'etablissement |

Seules ces deux rubriques sont attendues pour un SADV : l'adresse et la raison sociale
de l'entreprise ne sont pas redemandees ici.

## S21.G00.11 - Etablissement (1,1)

| Rubrique | Nom | Source |
|----------|-----|--------|
| S21.G00.11.001 | NIC | `etablissement.nic` |
| S21.G00.11.002 | Code APET | `etablissement.codeApe` |
| S21.G00.11.003 | Adresse - Numero, voie | `etablissement.adresseVoie` |
| S21.G00.11.004 | Code postal | `etablissement.codePostal` |
| S21.G00.11.005 | Localite | `etablissement.commune` |
| S21.G00.11.006 | Complement de la localisation | `etablissement.adresseComplement` (emis si renseigne) |

## S89.G00.91 - Individu non salarie (1,1 pour l'evenement 06)

| Rubrique | Nom | Emise ? |
|----------|-----|---------|
| S89.G00.91.001 | NIR | si `typeIdentifiant = NIR` |
| S89.G00.91.002 | Nom de famille | toujours |
| S89.G00.91.003 | Nom d'usage | si renseigne |
| S89.G00.91.004 | Prenoms | toujours |
| S89.G00.91.005 | Sexe (`01` = homme, `02` = femme) | toujours |
| S89.G00.91.006 | Date de naissance (`JJMMAAAA`) | toujours |
| S89.G00.91.007 | Lieu de naissance (commune) | toujours |
| S89.G00.91.008 | Adresse - Numero, voie | **non emise** (voir note) |
| S89.G00.91.009 | Code postal | toujours |
| S89.G00.91.010 | Localite | toujours |
| S89.G00.91.011 | Code pays | **non emise** (voir note) |
| S89.G00.91.019 | Code departement de naissance (2A/2B admis) | toujours |
| S89.G00.91.020 | Code pays de naissance | toujours (defaut `FR`) |
| S89.G00.91.021 | NTT | si `typeIdentifiant = NTT` |

**Regle NIR/NTT** : soit le NIR (`.001`), soit le NTT (`.021`), jamais les deux. Il n'y a
**pas** de rubrique separee pour la cle du NIR dans ce bloc (contrairement a une `.018`
supposee dans la premiere version de ce document) ; `cleNir` sert uniquement a la
validation cote saisie.

**Note** : `IndividuNonSalarie` porte les champs optionnels `adresseVoie` et `pays`, mais
le generateur ne produit ni `.008` ni `.011`. Ecart connu, non corrige a ce jour.

### Pas de matricule dans ce bloc

Le matricule est la rubrique **S21.G00.30.019 « Matricule de l'individu dans
l'entreprise »**, qui appartient au bloc *Individu (salarie)* `S21.G00.30`. Ce bloc n'est
pas utilise pour un appel de taux PAS d'individu non salarie : le bloc `S89.G00.91` ne
comporte aucune rubrique matricule. Il n'y a donc rien a renseigner, ni a ajouter.
Pour vehiculer une reference interne, utiliser `S20.G00.05.009`.

## S90.G00.90 - Total de l'envoi (1,1)

| Rubrique | Nom | Valeur generee |
|----------|-----|----------------|
| S90.G00.90.001 | Nombre de rubriques | total des lignes du fichier, **y compris les 2 lignes du bloc S90** |
| S90.G00.90.002 | Nombre de declarations | `1` |

## Nom du fichier

`[SIRET]-06-[numeroOrdre sur 6 chiffres]-[date JJMMAAAA].dsn`
(`genererNomFichier`, `dsn-generator.ts:96`)

## Regles de validation

1. **Ordre des blocs** : S10 → S20 → S21 → S89 → S90 (strict)
2. **Ordre des rubriques** : numerique croissant a l'interieur de chaque bloc
3. **Coherence SIREN** : S10.G00.01.001 = S21.G00.06.001
4. **Coherence NIC** : S10.G00.01.002 = S21.G00.06.002 = S21.G00.11.001
5. **Nature** : S20.G00.05.001 = `08` et S20.G00.05.011 = `06`
6. **Blocs interdits** : S21.G00.30 (Individu salarie), S21.G00.40, S21.G00.15, S21.G00.70
7. **Un seul individu** : un seul bloc S89.G00.91 par fichier
