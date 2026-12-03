# Générer l'APK de l'application Recettes et l'installer sur son téléphone

Ce guide part du projet `recette/` (Ionic + Vue + Capacitor 8 + Firebase).
Toutes les commandes se lancent **depuis le dossier `recette/`**.

```bash
cd ~/itu/S5/"Mr Rojo"/application-duo/recette
```

---

## 0. Vérifier les outils (une seule fois)

| Outil | Commande de vérification | Attendu |
|---|---|---|
| Node / npm | `node -v` | v20 ou plus |
| Java (JDK) | `java -version` | **21** (obligatoire pour Capacitor 8) |
| SDK Android | `ls ~/Android/Sdk` | `platforms`, `build-tools`, `platform-tools` |
| adb | `adb version` | une version s'affiche |

Si Gradle ne trouve pas le SDK, ajouter dans `~/.bashrc` puis faire `source ~/.bashrc` :

```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

---

## 1. Vérifier le fichier `.env`

L'APK embarque la config Firebase **au moment du build**. Sans `.env`, l'application s'ouvre
mais ne charge aucune recette.

Le fichier `recette/.env` doit contenir les 4 variables :

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
```

> Le `.env` n'est pas sur GitHub : le binôme doit se l'envoyer à la main.

---

## 1 bis. Récupérer `google-services.json` (connexion Google)

La connexion Google sur téléphone (`@capacitor-firebase/authentication`) a besoin du fichier
`google-services.json` du projet Firebase.

1. Console Firebase → ⚙️ **Paramètres du projet** → onglet **Général** → section « Vos applications ».
2. Choisir l'application Android **`mg.itu.recettes`** (la créer avec ce nom de package si elle n'existe pas).
3. Télécharger **`google-services.json`**. Il sera copié dans `android/app/` à l'étape 3.

> Comme le `.env`, ce fichier n'est pas sur GitHub (le dossier `android/` est ignoré).
> Le récupérer depuis la console ou se l'envoyer à la main.

---

## 2. Construire la partie web

```bash
npm install --legacy-peer-deps   # si node_modules manque ou si package.json a changé
npm run build                    # vérifie les types (vue-tsc) puis crée dist/
```

> **Pourquoi `--legacy-peer-deps` ?** `@capacitor-firebase/authentication` déclare
> `firebase@^12` alors que le projet utilise `firebase@^13`. Un simple `npm install`
> s'arrête avec `ERESOLVE ... Conflicting peer dependency: firebase`.

S'il y a une erreur TypeScript, le build s'arrête : il faut la corriger avant de continuer.

---

## 3. Créer le projet Android (une seule fois)

```bash
npx cap add android
```

Cela crée le dossier `recette/android/` (il est dans le `.gitignore`, chacun le génère chez lui).

### Permissions caméra / galerie

L'application utilise `@capacitor/camera`. Ouvrir `android/app/src/main/AndroidManifest.xml`
et vérifier qu'il y a, **avant** la balise `<application>` :

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
```

(`INTERNET` est normalement déjà présent : c'est lui qui permet de parler à Firestore.)

### Connexion Google : 3 réglages à faire

**a) Copier `google-services.json`** (récupéré à l'étape 1 bis) :

```bash
cp ~/Téléchargements/google-services.json android/app/
```

> ⚠️ Sans ce fichier, Gradle **ne plante pas** : il affiche juste
> `google-services.json not found, google-services plugin not applied` et construit l'APK quand même.
> Mais la connexion Google échouera sur le téléphone.

**b) Activer le fournisseur Google du plugin** : dans `android/variables.gradle`, ajouter
dans le bloc `ext { ... }` :

```gradle
    rgcfaIncludeGoogle = true
```

Sans cette ligne, le plugin n'embarque pas la bibliothèque Google Sign-In et
`signInWithGoogle()` échoue à l'exécution.

**c) Enregistrer l'empreinte SHA-1 de SA machine dans Firebase**

Chaque PC signe l'APK de debug avec sa propre clé (`~/.android/debug.keystore`).
Google refuse la connexion si l'empreinte de cette clé n'est pas déclarée dans Firebase.

```bash
cd android
./gradlew signingReport
cd ..
```

Copier la ligne `SHA1:` de la variante `debug`, puis dans la console Firebase :
**Paramètres du projet → application Android `mg.itu.recettes` → Ajouter une empreinte**.

> Chaque membre du binôme doit ajouter **son** SHA-1.
> Après l'ajout, **retélécharger** `google-services.json` et remplacer celui de `android/app/`.

---

## 4. Copier le build web dans Android

```bash
npx cap sync android
```

> **À refaire à chaque modification du code** : `npm run build` puis `npx cap sync android`.
> Sinon l'APK contient l'ancienne version.
>
> **À refaire aussi après l'ajout d'un plugin Capacitor** (ex. `@capacitor-firebase/authentication`) :
> c'est `cap sync` qui l'ajoute au projet Android (`android/capacitor.settings.gradle`).

---

## 5. Générer l'APK

### Méthode A : en ligne de commande (la plus rapide)

```bash
cd android
./gradlew assembleDebug
cd ..
```

L'APK se trouve ici :

```
recette/android/app/build/outputs/apk/debug/app-debug.apk
```

> Le premier `assembleDebug` est long (Gradle télécharge ses dépendances). Les suivants sont rapides.

### Méthode B : avec Android Studio

```bash
npx cap open android
```

Puis dans Android Studio : **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
Une notification « APK(s) generated » apparaît, cliquer sur **locate** pour trouver le fichier.

---

## 6. Installer l'APK sur le téléphone

### Option 1 : par câble USB avec adb (recommandé)

1. Sur le téléphone, activer le **mode développeur** :
   Paramètres → À propos du téléphone → taper **7 fois** sur « Numéro de build ».
2. Dans Paramètres → Options pour les développeurs → activer **Débogage USB**.
3. Brancher le téléphone, accepter la fenêtre « Autoriser le débogage USB ».
4. Vérifier que le téléphone est vu :

   ```bash
   adb devices
   ```

   Il doit apparaître avec l'état `device` (et pas `unauthorized`).
5. Installer :

   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

   (`-r` = remplace l'ancienne version si elle est déjà installée.)

**Raccourci** : `npx cap run android` fait le build, l'installation et le lancement d'un coup
(choisir le téléphone dans la liste).

### Option 2 : sans câble (envoyer le fichier)

1. Envoyer `app-debug.apk` sur le téléphone (Google Drive, Telegram, Bluetooth, clé USB…).
2. L'ouvrir depuis le gestionnaire de fichiers.
3. Android demande d'autoriser **« Installer des applis inconnues »** pour cette appli : accepter.
4. Installer. Si Play Protect affiche un avertissement : **Installer quand même**
   (normal, l'APK de debug n'est pas signé par un compte développeur).

---

## 7. Tester sur le téléphone

- [ ] Le téléphone a **internet** (Wi-Fi ou données) : les recettes viennent de Firestore
- [ ] **Connexion avec Google** : le sélecteur de compte s'ouvre et on arrive sur la liste
- [ ] **Continuer en invité** fonctionne aussi
- [ ] La liste des recettes s'affiche
- [ ] Créer une recette avec une photo (caméra **et** galerie) : accepter les permissions
- [ ] Modifier puis supprimer une recette
- [ ] Recherche par libellé, par catégorie, par ingrédient

---

## Résumé : la routine après chaque modification

```bash
cd recette
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug && cd ..
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Problèmes fréquents

| Problème | Cause probable | Solution |
|---|---|---|
| `SDK location not found` | Gradle ne connaît pas le SDK | Créer `android/local.properties` avec `sdk.dir=/home/<utilisateur>/Android/Sdk`, ou définir `ANDROID_HOME` |
| `Unsupported class file major version` / erreur de version Java | Mauvais JDK | Capacitor 8 veut **Java 21** : `java -version` |
| `./gradlew: Permission denied` | Script pas exécutable | `chmod +x android/gradlew` |
| L'appli s'ouvre mais la liste reste vide / erreur | `.env` absent au moment du build, pas d'internet, ou règles Firestore | Vérifier `.env`, refaire `npm run build` + `cap sync` ; vérifier les règles dans la console Firebase |
| Écran blanc au lancement | `dist/` vide ou pas synchronisé | `npm run build` puis `npx cap sync android` |
| Les anciennes modifs apparaissent encore | Oubli du `cap sync` | Refaire l'étape 4 puis 5 |
| `adb devices` affiche `unauthorized` | Débogage non accepté sur le téléphone | Débrancher / rebrancher et accepter la fenêtre sur le téléphone |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | Une version signée autrement est déjà installée | Désinstaller l'appli du téléphone, puis réinstaller |
| La caméra ne s'ouvre pas | Permission manquante ou refusée | Vérifier le `AndroidManifest.xml` (étape 3) et les autorisations de l'appli dans les paramètres du téléphone |
| `npm install` : `ERESOLVE` / `Conflicting peer dependency: firebase` | Le plugin d'auth attend firebase 12, le projet utilise firebase 13 | `npm install --legacy-peer-deps` |
| Connexion Google : `Error 10` / `DEVELOPER_ERROR` | SHA-1 de la machine absent de Firebase, ou `google-services.json` pas à jour | Ajouter le SHA-1 (étape 3c), retélécharger `google-services.json`, refaire `cap sync` + build |
| Connexion Google : erreur dès l'appui sur le bouton / plugin introuvable | `rgcfaIncludeGoogle` absent, ou `cap sync` pas refait après l'ajout du plugin | Étape 3b puis `npx cap sync android` |
| Gradle affiche `google-services.json not found` | Fichier absent de `android/app/` | Étape 3a |
