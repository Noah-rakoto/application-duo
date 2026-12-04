**SUPPORT DE COURS · FICHE 09**

# Connexion Google

*Projet Recettes · Ionic, Vue, TypeScript, Capacitor et Firebase*

## Objectif

Connecter un utilisateur avec son compte Google, conserver sa session Firebase et afficher son identité dans l'application.

---

## 1. Google et Firebase Authentication

Google vérifie l'identité de la personne. **Firebase Authentication** crée et conserve ensuite une session utilisateur pour le projet Firebase.
Firestore peut ainsi recevoir l'identité authentifiée et appliquer des règles basées sur `request.auth.uid`.

La connexion seule ne protège pas les recettes : ce sont les **règles Firestore** qui décident qui peut lire ou modifier chaque document (fiche 08).

## 2. Le plugin Capacitor

Sur Android, la connexion Google passe par les composants natifs de Google, pas par une fenêtre Google intégrée dans le WebView.
Le plugin utilisé est compatible avec Capacitor 8 :

```bash
npm install @capacitor-firebase/authentication
npx cap sync
```

Le projet doit déjà avoir la plateforme Android (fiche 08). Dans la console Firebase :

1. Dans **Authentication → Sign-in method**, activer **Google**.
2. Enregistrer une application Android dont le nom de package est `mg.itu.recettes` (la valeur `appId` de `capacitor.config.json`).
3. Télécharger `google-services.json` et le placer dans `android/app/`.
4. Ajouter l'empreinte SHA-1 de l'application à la configuration Android de Firebase.

Le SHA-1 de débogage et celui utilisé pour une version publiée peuvent être différents. Une version publiée sur Google Play nécessite aussi l'empreinte du certificat de signature Play.

## 3. Déclarer le fournisseur Google

Dans `capacitor.config.json`, ajouter la configuration du plugin sans supprimer les propriétés déjà présentes :

```json
{
  "appId": "mg.itu.recettes",
  "appName": "Recettes",
  "webDir": "dist",
  "server": {
    "androidScheme": "http"
  },
  "plugins": {
    "FirebaseAuthentication": {
      "skipNativeAuth": false,
      "providers": ["google.com"]
    }
  }
}
```

Le plugin demande aussi d'activer sa dépendance Google dans `android/variables.gradle` :

```gradle
ext {
    rgcfaIncludeGoogle = true
    androidxCredentialsVersion = '1.3.0'
}
```

Ajouter ces valeurs au bloc `ext` existant, puis lancer :

```bash
npx cap update
npx cap sync
```

## 4. Le SDK Firebase JavaScript et Firestore

Sur Android, le plugin authentifie d'abord l'utilisateur dans le SDK natif. Or les services Firestore de ce projet utilisent le SDK Firebase JavaScript.
Il faut donc transmettre le jeton Google au SDK JavaScript pour que les lectures et écritures Firestore soient elles aussi authentifiées.

Dans `firebase.ts`, créer une instance Auth avec une persistance adaptée à l'application native :

```ts
import { Capacitor } from '@capacitor/core';
import {
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';

export const auth = Capacitor.isNativePlatform()
  ? initializeAuth(app, { persistence: indexedDBLocalPersistence })
  : getAuth(app);
```

Créer ensuite un service, par exemple `src/services/authService.ts` :

```ts
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { GoogleAuthProvider, signInWithCredential, signOut } from 'firebase/auth';
import { auth } from '@/firebase';

export async function connecterAvecGoogle() {
  const resultat = await FirebaseAuthentication.signInWithGoogle();
  const jeton = resultat.credential?.idToken;
  if (!jeton) throw new Error('Google n’a pas fourni de jeton d’identification');

  const identifiants = GoogleAuthProvider.credential(jeton);
  return (await signInWithCredential(auth, identifiants)).user;
}

export async function deconnecter() {
  await FirebaseAuthentication.signOut();
  await signOut(auth);
}
```

`signInWithCredential` ouvre la session du SDK JavaScript utilisée par Firestore. La persistance Firebase Auth permet de retrouver la session après le redémarrage de l'application.

## 5. Observer la session

`onAuthStateChanged` signale la connexion, la déconnexion et la restauration d'une session :

```ts
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/firebase';

onAuthStateChanged(auth, (utilisateur) => {
  console.log(utilisateur?.displayName ?? 'Aucun utilisateur connecté');
});
```

Dans une page Vue, remplacer le `console.log` par un `ref` pour afficher le nom ou l'adresse e-mail.
Ne stockez pas un mot de passe ni un jeton d'identification dans SQLite ou dans un fichier `.env`.

> **À RETENIR**
> | | |
> |---|---|
> | Google | vérifie l'identité |
> | Firebase Authentication | fournit la session et l'UID |
> | SDK natif et SDK JavaScript | deux sessions à synchroniser pour utiliser Firestore |
> | Règles Firestore | nécessaires pour restreindre réellement l'accès |

---

> **AU TP**
> **Fiche 09 — Connexion Google** · Durée indicative : 2 h · Énoncé : `fiche-09/09-connexion-google.md`
> - Activer Google dans Firebase et configurer Android
> - Créer le service d'authentification, une page de connexion et une action de déconnexion
> - Vérifier la restauration de session · Q9.1 à Q9.3 · commit

Documentation : [Capacitor Firebase Authentication](https://github.com/capawesome-team/capacitor-firebase/tree/main/packages/authentication), [configuration Google Android](https://github.com/capawesome-team/capacitor-firebase/blob/main/packages/authentication/docs/setup-google.md) et [liaison avec le SDK Firebase JavaScript](https://github.com/capawesome-team/capacitor-firebase/blob/main/packages/authentication/docs/firebase-js-sdk.md).
