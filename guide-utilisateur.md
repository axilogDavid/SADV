# SADV Generator - Guide utilisateur

## Presentation

SADV Generator permet de generer des fichiers DSN de nature 06 (Signalement d'Amorcage pour les individus non salaries - Appel de taux de Prelevement A la Source).

L'application fonctionne entierement dans le navigateur. Les donnees sont stockees localement (localStorage et IndexedDB).

---

## 1. Configuration (premier onglet)

Avant de pouvoir generer un fichier DSN, vous devez configurer trois elements.

### Contact emetteur

Renseignez les coordonnees de la personne responsable de l'envoi :
- Civilite, nom, prenom
- Telephone
- Email

### Entreprise

Ajoutez au moins une entreprise avec :
- **SIREN** (9 chiffres)
- Raison sociale
- Adresse complete (voie, code postal, commune)
- Code APE/NAF (ex : 6201Z)

### Etablissement

Pour chaque entreprise, ajoutez au moins un etablissement avec :
- **SIRET** (14 chiffres, doit commencer par le SIREN de l'entreprise)
- Enseigne (optionnel)
- Adresse complete
- Code APE/NAF

### Sauvegarde de la configuration

Les donnees sont stockees dans le navigateur. **Un vidage du cache les efface.**

Pour eviter toute perte :
- Cliquez sur **Exporter la configuration** pour telecharger un fichier JSON contenant toutes vos donnees (entreprises, etablissements, contact, compteurs).
- Pour restaurer, cliquez sur **Importer une configuration** et selectionnez le fichier JSON precedemment exporte.

---

## 2. Saisie (deuxieme onglet)

### Etape 1 - Selectionner l'entreprise et l'etablissement

Choisissez dans les listes deroulantes l'entreprise puis l'etablissement concerne.

### Etape 2 - Renseigner l'identite de l'individu

- Nom de famille, prenoms
- Nom d'usage (optionnel)
- Sexe
- Date de naissance au format **JJMMAAAA** (ex : 15031985)

### Etape 3 - Lieu de naissance

- Commune de naissance
- Departement (ex : 75, 2A, 971)
- Code pays (defaut : FR)

### Etape 4 - Identifiant social

Deux options :
- **NIR** (numero de securite sociale) : 13 chiffres + cle de 2 chiffres. La coherence de la cle est verifiee automatiquement.
- **NTT** (numero technique temporaire) : si le NIR n'est pas encore connu.

### Etape 5 - Adresse de residence

- Adresse (optionnel)
- Code postal (obligatoire)
- Commune (obligatoire)

### Etape 6 - Options

- **Reference** (facultatif) : votre propre reference de dossier, reportee dans la declaration. Voir ci-dessous.
- Cochez **Mode test** si le fichier ne doit pas etre traite comme une declaration reelle.

### La reference

Ce champ permet de retrouver vos propres dossiers a partir de la declaration. La valeur
saisie est reportee dans la rubrique **Identifiant metier (S20.G00.05.009)** du fichier,
suivie du numero d'ordre du signalement :

| Ce que vous saisissez | Ce qui part dans le fichier |
|-----------------------|-----------------------------|
| `DOSSIER1` (7e signalement de l'etablissement) | `DOSSIER1-7` |
| `dos-2026` (42e signalement) | `DOS-2026-42` |
| champ laisse vide | `123456789-7` (le SIREN remplace la reference) |

Regles de saisie :

- **8 caracteres maximum**. La rubrique DSN en accepte 15 au total et le numero d'ordre,
  ajoute automatiquement, consomme la difference.
- Uniquement des **lettres, des chiffres et des tirets**. Les accents, les espaces, les
  apostrophes et la ponctuation sont refuses.
- La saisie est automatiquement mise en **majuscules**.

Le numero d'ordre ajoute a la fin garantit que deux signalements n'auront jamais le meme
identifiant, meme si vous reutilisez la meme reference : vous pouvez donc saisir un
matricule ou un numero de dossier sans craindre les doublons.

**A noter** : la DSN de nature 06 ne comporte aucune rubrique matricule. Le bloc qui la
contient (Individu salarie) n'existe pas dans ce type de signalement. La reference decrite
ici est le seul endroit du fichier ou une information de votre choix peut etre transmise.

### Generation

Cliquez sur **Generer le fichier DSN**. Le fichier se telecharge automatiquement.

Le nom du fichier suit le format : `{SIRET}-06-{numero}-{date}.dsn`

Le numero d'ordre s'incremente automatiquement pour chaque etablissement.

---

## 3. Historique (troisieme onglet)

Cette page liste tous les signalements generes avec :
- Date, individu, entreprise, etablissement
- Reference saisie (un tiret si le champ etait vide)
- Numero d'ordre
- Nom du fichier

Vous pouvez :
- **Retelecharger** un fichier deja genere
- **Supprimer** un signalement de l'historique

---

## Bonnes pratiques

1. **Exportez regulierement votre configuration** pour eviter toute perte en cas de vidage du cache navigateur.
2. Verifiez toujours le **SIRET** : il doit commencer par le SIREN de l'entreprise associee.
3. Utilisez le **mode test** pour vos essais avant envoi reel.
4. Consultez l'**historique** pour eviter les doublons et retrouver les fichiers deja generes.
5. Adoptez un **format de reference constant** (par exemple les 8 premiers caracteres de
   votre numero de dossier) : le rapprochement avec vos propres dossiers en sera d'autant
   plus simple.
