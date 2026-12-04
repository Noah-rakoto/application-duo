# Générer l'APK de l'application Recettes et l'installer sur son téléphone

Ce guide part du projet `recette/` (Ionic + Vue + Capacitor 8 + Firebase + SQLite).
Toutes les commandes se lancent **depuis le dossier `recette/`**.

```bash
cd ~/itu/S5/"Mr Rojo"/application-duo/recette
```

---

## 0. Vérifier les outils (une seule fois)

| Outil | Commande de vérification | Attendu |
|---|---|---|
| Node / npm | `node -v` | **v22 ou plus** (exigé par la CLI Capacitor 8 pour `npx cap ...`) |
| Java (JDK) | `java -version` | **21** (obligatoire pour Capacitor 8) |
| SDK Android | `ls ~/Android/Sdk` | `platforms`, `build-tools`, `platform-tools` |
| adb | `adb version` | une version s'affiche |

> Avec nvm : `nvm install 24 && nvm use 24`. Sous Node 20, `npx cap sync` s'arrête avec
> `The Capacitor CLI requires NodeJS >=22.0.0`.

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

## 1 bis. Activer la connexion anonyme dans Firebase (une seule fois)

L'application se connecte en **anonyme** (`signInAnonymously`) : pas de compte Google,
donc ni `google-services.json` ni empreinte SHA-1 à déclarer.

Console Firebase → **Authentication** → onglet **Sign-in method** → **Add new provider**
→ **Anonymous** → activer **Enable** → **Save**.

> Sans ce réglage, le bouton « Continuer en anonyme » affiche « La connexion anonyme a échoué. »
> Ce réglage est fait une fois pour tout le projet Firebase, pas par téléphone ni par PC.

---

## 2. Construire la partie web

```bash
npm install      # si node_modules manque ou si package.json a changé
npm run build    # vérifie les types (vue-tsc) puis crée dist/
```

> `npm install` installe aussi `@capacitor-community/sqlite` (le thème clair / sombre
> est enregistré dans une base SQLite sur le téléphone).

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

---

## 4. Copier le build web dans Android

```bash
npx cap sync android
```

> **À refaire à chaque modification du code** : `npm run build` puis `npx cap sync android`.
> Sinon l'APK contient l'ancienne version.
>
> **À refaire aussi après l'ajout ou la suppression d'un plugin Capacitor** (ex. `@capacitor-community/sqlite`) :
> c'est `cap sync` qui met à jour le projet Android (`android/capacitor.settings.gradle`).
> La sortie doit lister `@capacitor-community/sqlite`, `@capacitor/camera` et `@capacitor/preferences`.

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
- [ ] **Continuer en anonyme** : on arrive sur la liste, la pastille affiche « Anonyme »
      (l'utilisateur apparaît dans Firebase → Authentication → Users, type « Anonymous »)
- [ ] **Thème** : le bouton lune / soleil de l'accueil passe en sombre puis en clair
- [ ] **Thème mémorisé (SQLite)** : passer en sombre, fermer complètement l'appli, la relancer → elle démarre en sombre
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
| `The Capacitor CLI requires NodeJS >=22.0.0` | Node trop ancien | `nvm use 24` (ou installer Node 22+) |
| « La connexion anonyme a échoué. » | Fournisseur Anonymous désactivé, ou pas d'internet | Étape 1 bis ; vérifier la connexion du téléphone |
| Le thème revient en clair au redémarrage | Plugin SQLite absent de l'APK | `npx cap sync android` (doit lister `@capacitor-community/sqlite`), puis rebuild |
| Une couleur modifiée dans le code ne change pas sur le téléphone | La table `themes` est déjà remplie (`INSERT OR IGNORE`) | Désinstaller l'appli puis réinstaller (efface la base SQLite) |
