# Data Model: Generateur de fichier DSN SADV

**Feature Branch**: `001-dsn-sadv-generator`
**Date**: 2026-02-12

## Entites

### Entreprise

Entite juridique declarante. Stockee en localStorage.

| Champ | Type | Obligatoire | Validation | Description |
|-------|------|-------------|------------|-------------|
| id | string (UUID) | oui | auto-genere | Identifiant interne |
| siren | string(9) | oui | 9 chiffres, cle Luhn | Numero SIREN |
| raisonSociale | string | oui | max 80 caracteres | Raison sociale |
| adresseNumero | string | non | max 5 caracteres | Numero de voie |
| adresseTypeVoie | string | non | max 4 caracteres | Extension (bis, ter) |
| adresseVoie | string | oui | max 50 caracteres | Libelle de voie |
| adresseComplement | string | non | max 50 caracteres | Complement d'adresse |
| codePostal | string(5) | oui | 5 chiffres | Code postal |
| commune | string | oui | max 50 caracteres | Localite |
| codeApe | string(5) | oui | format NNNNA | Code APE/NAF |
| createdAt | datetime | oui | auto | Date de creation |
| updatedAt | datetime | oui | auto | Date de mise a jour |

### Etablissement

Lieu de rattachement, lie a une entreprise. Stocke en localStorage.

| Champ | Type | Obligatoire | Validation | Description |
|-------|------|-------------|------------|-------------|
| id | string (UUID) | oui | auto-genere | Identifiant interne |
| entrepriseId | string (UUID) | oui | ref Entreprise | Entreprise parente |
| siret | string(14) | oui | 14 chiffres, SIREN coherent | Numero SIRET |
| nic | string(5) | oui | derive de SIRET[9..14] | NIC (extrait du SIRET) |
| enseigne | string | non | max 50 caracteres | Enseigne de l'etablissement |
| adresseNumero | string | non | max 5 caracteres | Numero de voie |
| adresseTypeVoie | string | non | max 4 caracteres | Extension |
| adresseVoie | string | oui | max 50 caracteres | Libelle de voie |
| adresseComplement | string | non | max 50 caracteres | Complement |
| codePostal | string(5) | oui | 5 chiffres | Code postal |
| commune | string | oui | max 50 caracteres | Localite |
| codeApe | string(5) | oui | format NNNNA | Code APE/NAF |
| createdAt | datetime | oui | auto | Date de creation |
| updatedAt | datetime | oui | auto | Date de mise a jour |

**Contraintes** :
- SIRET[0..9] doit etre egal au SIREN de l'entreprise parente
- NIC est automatiquement derive du SIRET

### IndividuNonSalarie

Personne physique faisant l'objet de l'appel de taux PAS. Saisie lors de la creation d'un signalement (pas de stockage permanent hors historique).

| Champ | Type | Obligatoire | Validation | Description |
|-------|------|-------------|------------|-------------|
| nomFamille | string | oui | max 80 car., lettres/espaces/tirets | Nom de famille |
| nomUsage | string | non | max 80 car. | Nom d'usage |
| prenoms | string | oui | max 80 car. | Prenoms |
| sexe | enum('01','02') | oui | 01=Homme, 02=Femme | Sexe |
| dateNaissance | date | oui | format JJMMAAAA, date passee | Date de naissance |
| lieuNaissanceCommune | string | non | max 50 car. | Commune de naissance |
| lieuNaissanceDepartement | string | non | 2-3 car. (incl. 2A/2B) | Departement de naissance |
| lieuNaissancePays | string(2) | oui | code ISO pays | Pays de naissance |
| typeIdentifiant | enum('NIR','NTT') | oui | | Type d'identifiant social |
| nir | string(13+2) | conditionnel | 13 chiffres + 2 cle, modulo 97 | NIR (si type=NIR) |
| ntt | string | conditionnel | format NTT specifique | NTT (si type=NTT) |
| adresseNumero | string | non | max 5 car. | Numero de voie |
| adresseVoie | string | oui | max 50 car. | Libelle de voie |
| adresseComplement | string | non | max 50 car. | Complement |
| codePostal | string(5) | oui | 5 chiffres | Code postal |
| commune | string | oui | max 50 car. | Localite |
| pays | string(2) | oui | code ISO pays | Pays de residence |

### SignalementSADV

Declaration generee, stockee dans l'historique (IndexedDB).

| Champ | Type | Obligatoire | Validation | Description |
|-------|------|-------------|------------|-------------|
| id | string (UUID) | oui | auto-genere | Identifiant interne |
| entrepriseId | string (UUID) | oui | ref Entreprise | Entreprise du signalement |
| etablissementId | string (UUID) | oui | ref Etablissement | Etablissement du signalement |
| natureEvenement | string(2) | oui | '06' | Nature de l'evenement |
| numeroOrdre | number | oui | auto-increment par etablissement | Numero d'ordre |
| dateSignalement | date | oui | date du jour de generation | Date du signalement |
| individu | IndividuNonSalarie | oui | objet complet | Copie des donnees individu |
| fichierDsn | string | oui | contenu du fichier genere | Contenu DSN brut |
| nomFichier | string | oui | convention de nommage DSN | Nom du fichier genere |
| createdAt | datetime | oui | auto | Date de creation |

### ContactEmetteur

Informations du contact emetteur, stockees avec la configuration entreprise.

| Champ | Type | Obligatoire | Validation | Description |
|-------|------|-------------|------------|-------------|
| nomPrenom | string | oui | max 80 car. | Nom et prenom du contact |
| telephone | string | oui | format telephone FR | Telephone |
| email | string | oui | format email valide | Adresse email |

## Relations

```
Entreprise 1 --- * Etablissement
Entreprise 1 --- 1 ContactEmetteur
Etablissement 1 --- * SignalementSADV
SignalementSADV 1 --- 1 IndividuNonSalarie (embarque)
```

## Etats / Transitions

L'application n'a pas de workflow complexe. Un signalement est genere en une seule etape :

```
[Saisie en cours] --> [Validation OK] --> [Fichier genere / Telecharge]
```

Pas de brouillon, pas de statut intermediaire. Le signalement est cree et archive en une operation atomique.

## Stockage

| Entite | Stockage | Cle | Volume estime |
|--------|----------|-----|---------------|
| Entreprise | localStorage | `sadv_entreprises` | < 10 Ko |
| Etablissement | localStorage | `sadv_etablissements` | < 10 Ko |
| ContactEmetteur | localStorage | `sadv_contact` | < 1 Ko |
| SignalementSADV | IndexedDB | `sadv_signalements` | ~5 Ko / signalement |
| Compteur ordre | localStorage | `sadv_compteur_[siret]` | < 1 Ko / etablissement |
