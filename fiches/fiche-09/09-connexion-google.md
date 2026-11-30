# Fiche 09 — Connexion Google

**Durée** : 2 h · **Cours** : `COURS-09-connexion-google.md` · **À faire** : à deux

## Objectif

Permettre à l'utilisateur de se connecter avec Google et vérifier que Firestore reçoit bien la session Firebase Auth.

## 1. Configurer Firebase et Android

Suivez le cours, parties 2 et 3 :

- activez le fournisseur Google dans **Authentication → Sign-in method** ;
- enregistrez l'application Android avec le nom de package `mg.itu.recettes` ;
- ajoutez le fichier `google-services.json` dans `recette/android/app/` ;
- ajoutez le SHA-1 de débogage dans les paramètres de l'application Android Firebase ;
- installez `@capacitor-firebase/authentication`, puis faites `npx cap sync` ;
- ajoutez les options du plugin dans `capacitor.config.json` et les deux variables Google dans le bloc `ext` de `android/variables.gradle` ;
- exécutez `npx cap update`, puis `npx cap sync`.

Ne remplacez pas le `capacitor.config.json` entier : conservez les propriétés déjà présentes et ajoutez `plugins`.

## 2. Créer le service d'authentification

Dans `src/firebase.ts`, exportez `auth` en suivant le cours, partie 4. Dans `src/services/authService.ts`, ajoutez les fonctions `connecterAvecGoogle` et `deconnecter`.

**Vérifiez** : `npm run typecheck` ne signale aucune erreur.

## 3. Ajouter une page de connexion

Créez `src/views/ConnexionPage.vue` avec :

- un bouton **Continuer avec Google** qui appelle `connecterAvecGoogle` ;
- un état de chargement pendant l'ouverture du sélecteur de compte ;
- un message lisible si la connexion échoue ou si l'utilisateur annule ;
- après connexion, une navigation vers `/tabs/recettes`.

Ajoutez la route `/connexion` dans `src/router/index.ts`. Dans `TabsPage.vue`, affichez le nom ou l'adresse e-mail de la personne connectée et ajoutez un bouton **Déconnexion**.

Ne confondez pas l'annulation du sélecteur Google et une connexion réussie : après annulation, restez déconnecté et affichez un retour adapté.

## 4. Vérifier la session Firestore

Sur un émulateur ou un téléphone Android :

1. connectez-vous avec un compte Google ;
2. vérifiez le nom ou l'adresse e-mail affiché ;
3. fermez et relancez l'application : l'utilisateur doit être restauré ;
4. déconnectez-vous, puis vérifiez que l'identité n'est plus affichée.

La connexion ne rend pas les recettes privées par elle-même. N'autorisez pas de nouvelles opérations Firestore basées sur `request.auth` avant d'avoir aussi adapté et testé les règles Firestore.

## Questions

- **Q9.1** Pourquoi le jeton Google doit-il également être transmis au SDK Firebase JavaScript dans cette application ?
- **Q9.2** Quelle est la différence entre l'identifiant Google, l'UID Firebase et l'adresse e-mail ?
- **Q9.3** Pourquoi le bouton de connexion ne suffit-il pas à protéger les recettes ?

**Faites un commit** : `git add . && git commit -m "fiche 09 - connexion google"`.
