import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from '@capacitor-community/sqlite';

export type NomTheme = 'clair' | 'sombre';

/*
 * Valeurs de départ des thèmes : elles sont copiées dans la table `themes`
 * au premier lancement. Ensuite, c'est la base SQLite qui fait foi.
 * (Elles servent aussi de secours si SQLite est indisponible, par ex. dans le navigateur.)
 */
const THEMES_PAR_DEFAUT: Record<NomTheme, Record<string, string>> = {
  clair: {
    '--app-bg': '#f4f0eb',
    '--app-card': '#ffffff',
    '--app-text': '#262422',
    '--app-muted': '#8a8580',
    '--app-soft': '#ebe5dd',
    '--app-dock': '#262422',
    '--app-accent-text': '#b05a24',
    '--app-shadow': '0 6px 20px rgba(38, 36, 34, 0.07)',
  },
  sombre: {
    '--app-bg': '#171615',
    '--app-card': '#232120',
    '--app-text': '#f4f0eb',
    '--app-muted': '#a39d97',
    '--app-soft': '#2e2b29',
    '--app-dock': '#0d0c0c',
    '--app-accent-text': '#f59a5f',
    '--app-shadow': '0 6px 20px rgba(0, 0, 0, 0.35)',
  },
};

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
        CREATE TABLE IF NOT EXISTS themes (
          nom TEXT NOT NULL,
          variable TEXT NOT NULL,
          valeur TEXT NOT NULL,
          PRIMARY KEY (nom, variable)
        );
      `);

      // Remplissage initial : OR IGNORE ne touche pas aux lignes déjà présentes
      for (const [nom, variables] of Object.entries(THEMES_PAR_DEFAUT)) {
        for (const [variable, valeur] of Object.entries(variables)) {
          await db.run(
            'INSERT OR IGNORE INTO themes (nom, variable, valeur) VALUES (?, ?, ?);',
            [nom, variable, valeur],
          );
        }
      }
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

/** Lit dans SQLite les variables CSS d'un thème : { '--app-bg': '#171615', ... } */
export async function lireVariablesTheme(nom: NomTheme): Promise<Record<string, string>> {
  const db = await obtenirBase();
  const resultat = await db.query(
    'SELECT variable, valeur FROM themes WHERE nom = ?;',
    [nom],
  );
  const variables: Record<string, string> = {};
  for (const ligne of resultat.values ?? []) {
    variables[ligne.variable] = ligne.valeur;
  }
  return variables;
}

/* ---------- Thème courant ---------- */

function poserVariables(nom: NomTheme, variables: Record<string, string>): void {
  const racine = document.documentElement;
  for (const [variable, valeur] of Object.entries(variables)) {
    // Style en ligne sur <html> : il l'emporte sur les valeurs de variables.css
    racine.style.setProperty(variable, valeur);
  }
  // Palette sombre d'Ionic (dark.class.css) pour ses propres composants
  racine.classList.toggle('ion-palette-dark', nom === 'sombre');
}

/** Applique un thème en lisant ses couleurs dans SQLite, puis mémorise le choix. */
export async function appliquerTheme(nom: NomTheme): Promise<void> {
  try {
    poserVariables(nom, await lireVariablesTheme(nom));
    await enregistrerPreference('theme', nom);
  } catch (erreur) {
    // SQLite indisponible (navigateur sans jeep-sqlite...) : valeurs par défaut, non mémorisées
    console.warn('SQLite indisponible, thème par défaut utilisé', erreur);
    poserVariables(nom, THEMES_PAR_DEFAUT[nom]);
  }
}

/** Thème mémorisé dans SQLite, 'clair' si aucun choix ou si SQLite échoue. */
export async function lireThemeEnregistre(): Promise<NomTheme> {
  try {
    return (await lirePreference('theme')) === 'sombre' ? 'sombre' : 'clair';
  } catch {
    return 'clair';
  }
}
