# Fiche 10 — Notifications locales

**Durée** : 1 h · **Cours** : `COURS-10-notifications-locales.md`

## Objectif

Programmer un rappel local à partir de l'application et permettre à l'utilisateur de l'annuler.

## 1. Installer le plugin et créer le service

Dans le dossier `recette/` :

```bash
npm install @capacitor/local-notifications
npx cap sync
```

Créez `src/services/notificationService.ts` et ajoutez les fonctions du cours, parties 2 et 3 :

- `demanderAutorisation()` vérifie puis demande la permission ;
- `programmerRappel()` programme le rappel avec l'identifiant `42` ;
- `annulerRappel()` annule la notification `42`.

**Vérifiez** : `npm run typecheck` ne signale aucune erreur.

## 2. Ajouter un contrôle dans l'application

Ajoutez à une page accessible, par exemple `RecettesPage.vue` :

- un bouton **Programmer un rappel** ;
- un bouton **Annuler le rappel** ;
- un toast de succès après chaque action ;
- un toast d'erreur si l'autorisation est refusée ou si le plugin échoue.

Ne mettez pas de `try/catch` vide : une erreur doit être visible pour l'utilisateur et dans la console.

## 3. Tester sur Android

Lancez l'application sur un émulateur ou un téléphone, puis :

1. programmez le rappel et accordez l'autorisation demandée ;
2. vérifiez qu'il apparaît après la date prévue (Android peut retarder une alarme non exacte) ;
3. programmez-en un autre et annulez-le avant son affichage ;
4. recommencez en laissant l'application en arrière-plan.

Le navigateur `npm run dev` n'est pas le test de référence pour une notification native.

## Questions

- **Q10.1** Quelle différence y a-t-il entre une notification locale et une notification push ?
- **Q10.2** Pourquoi demander l'autorisation avant d'annoncer que le rappel est programmé ?
- **Q10.3** À quoi sert l'identifiant `42` lorsqu'on annule le rappel ?

**Faites un commit** : `git add . && git commit -m "fiche 10 - notifications locales"`.
