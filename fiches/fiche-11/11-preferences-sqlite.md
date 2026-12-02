# Fiche 11 — Préférences locales en SQLite

**Durée** : 1 h 30 · **Cours** : `COURS-11-preferences-sqlite.md`

## Objectif

Enregistrer et relire le réglage de thème de l'application dans SQLite sur Android.

## 1. Installer le plugin

Dans le dossier `recette/` :

```bash
npm install @capacitor-community/sqlite@^8
npx cap sync
```

Le numéro majeur `8` correspond à Capacitor 8. Suivez le cours, partie 4, et collez le service dans `src/services/preferenceService.ts`.

**Vérifiez** : `npm run typecheck` ne signale aucune erreur.

## 2. Enregistrer le thème

Dans une page existante, ajoutez temporairement deux boutons :

- **Thème clair** appelle `enregistrerPreference('theme', 'clair')` ;
- **Thème sombre** appelle `enregistrerPreference('theme', 'sombre')`.

Ajoutez un bouton **Lire le thème** qui appelle `lirePreference('theme')` et affiche la valeur dans un toast.
Affichez aussi un message d'erreur si une opération SQLite échoue.

## 3. Vérifier que la valeur persiste

Sur l'émulateur ou le téléphone Android :

1. sélectionnez le thème sombre et lisez la valeur ;
2. fermez complètement l'application ;
3. relancez-la et lisez à nouveau la préférence ;
4. sélectionnez le thème clair et vérifiez que la valeur existante a été mise à jour.

Vérifiez également le comportement d'une clé qui n'existe pas : `lirePreference` doit renvoyer `null`.

## Questions

- **Q11.1** Où est stockée la valeur et est-elle automatiquement disponible sur un deuxième téléphone ?
- **Q11.2** Pourquoi la requête utilise-t-elle des `?` et un tableau de valeurs ?
- **Q11.3** Quelle différence y a-t-il entre SQLite et Firestore dans ce projet ?

**Faites un commit** : `git add . && git commit -m "fiche 11 - preferences sqlite"`.
