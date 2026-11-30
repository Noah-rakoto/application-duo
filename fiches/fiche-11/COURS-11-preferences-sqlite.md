**SUPPORT DE COURS · FICHE 11**

# Préférences locales en SQLite

*Projet Recettes · Ionic, Vue, TypeScript et Capacitor*

## Objectif

Enregistrer des réglages simples de l'application dans une base SQLite locale et les relire après un redémarrage.

---

## 1. Une préférence, ce n'est pas une donnée Firestore

Une préférence, comme le thème choisi ou l'activation d'un rappel, concerne l'appareil de l'utilisateur.
Elle est stockée localement : elle n'est ni envoyée à Firestore ni partagée automatiquement avec un autre téléphone.

`@capacitor/preferences` est plus simple pour quelques valeurs clé/valeur. Cette fiche choisit SQLite pour pratiquer le stockage dans une base, comme demandé.
Ne stockez pas de mot de passe, de jeton Google ou d'autre secret dans cette table.

## 2. Installer SQLite pour Capacitor 8

Dans `recette/` :

```bash
npm install @capacitor-community/sqlite@^8
npx cap sync
```

Cette fiche vise Android. Le plugin prend aussi en charge le Web, mais l'initialisation Web nécessite une configuration supplémentaire (`jeep-sqlite` et `sql.js`) : le test se fait sur Android.

## 3. Créer la base et la table

Dans `src/services/preferenceService.ts`, créer une connexion persistante et une table `preferences`.
Le plugin distingue les commandes SQL :

| Opération | Méthode |
|---|---|
| Créer la table (`CREATE TABLE`) | `execute()` |
| Ajouter ou modifier une préférence (`INSERT` / `UPDATE`) | `run()` |
| Lire une préférence (`SELECT`) | `query()` |

Pour une base locale non chiffrée, les paramètres de `createConnection` sont : nom de base, chiffrement, mode, version, lecture seule. La préférence ne contient pas de secret.

## 4. Petit service prêt à coller

Voici un service complet pour enregistrer une valeur texte par clé. Le paramètre `?` transmet la valeur séparément de la requête SQL : ne construisez pas la requête en concaténant la valeur.

```ts
import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from '@capacitor-community/sqlite';

const nomBase = 'recettes';
const sqlite = new SQLiteConnection(CapacitorSQLite);
let connexionPromise: Promise<SQLiteDBConnection> | null = null;

async function obtenirBase(): Promise<SQLiteDBConnection> {
  if (!connexionPromise) {
    connexionPromise = (async () => {
      await sqlite.checkConnectionsConsistency();
      const dejaOuverte = await sqlite.isConnection(nomBase, false);
      const db = dejaOuverte.result
        ? await sqlite.retrieveConnection(nomBase, false)
        : await sqlite.createConnection(nomBase, false, 'no-encryption', 1, false);

      await db.open();
      await db.execute(`
        CREATE TABLE IF NOT EXISTS preferences (
          cle TEXT PRIMARY KEY NOT NULL,
          valeur TEXT NOT NULL
        );
      `);
      return db;
    })().catch((erreur: unknown) => {
      connexionPromise = null;
      throw erreur;
    });
  }

  return connexionPromise;
}

export async function enregistrerPreference(cle: string, valeur: string): Promise<void> {
  const db = await obtenirBase();
  await db.run(
    'INSERT OR REPLACE INTO preferences (cle, valeur) VALUES (?, ?);',
    [cle, valeur],
  );
}

export async function lirePreference(cle: string): Promise<string | null> {
  const db = await obtenirBase();
  const resultat = await db.query(
    'SELECT valeur FROM preferences WHERE cle = ?;',
    [cle],
  );
  const valeur = resultat.values?.[0]?.valeur;
  return typeof valeur === 'string' ? valeur : null;
}
```

La base est ouverte une seule fois. La clé primaire `cle` garantit une valeur par préférence ; `INSERT OR REPLACE` remplace la valeur si la clé existe déjà.

## 5. Utiliser et tester le service

Exemple pour enregistrer le thème choisi :

```ts
await enregistrerPreference('theme', 'sombre');
const theme = await lirePreference('theme');
console.log(theme); // 'sombre'
```

Dans une vraie page, chargez la préférence au démarrage et affichez l'erreur si SQLite ne peut pas ouvrir la base. Pour les valeurs booléennes, enregistrez une chaîne (`'true'` ou `'false'`) puis convertissez-la explicitement à la lecture.

> **À RETENIR**
> | | |
> |---|---|
> | SQLite local | données propres à l'installation de l'application |
> | `execute` / `run` / `query` | créer / écrire / lire |
> | `?` + valeurs liées | évite de concaténer une valeur dans la requête SQL |
> | Mot de passe ou jeton | ne pas le ranger dans la table de préférences |

---

> **AU TP**
> **Fiche 11 — Préférences locales en SQLite** · Durée indicative : 1 h 30 · Énoncé : `fiche-11/11-preferences-sqlite.md`
> - Installer le plugin SQLite compatible avec Capacitor 8
> - Créer le service de préférences et enregistrer le thème
> - Vérifier la lecture après fermeture et relance de l'application Android · Q11.1 à Q11.3 · commit

Documentation : [Capacitor Community SQLite](https://github.com/capacitor-community/sqlite), [API de connexion SQLite](https://github.com/capacitor-community/sqlite/blob/master/docs/APIConnection.md) et [API de la base SQLite](https://github.com/capacitor-community/sqlite/blob/master/docs/APIDBConnection.md).
