**SUPPORT DE COURS · FICHE 10**

# Notifications locales

*Projet Recettes · Ionic, Vue, TypeScript et Capacitor*

## Objectif

Demander l'autorisation de notification à l'utilisateur et programmer un rappel qui apparaît sur son appareil.

---

## 1. Locale ou push ?

Une **notification locale** est programmée par l'application et livrée par le téléphone. Elle peut apparaître sans que le serveur envoie un message.
Une **notification push** est envoyée à distance, par exemple par un serveur ou Firebase Cloud Messaging, et demande une configuration supplémentaire.

Cette fiche utilise le plugin officiel Capacitor Local Notifications :

```bash
npm install @capacitor/local-notifications
npx cap sync
```

Le plugin fonctionne sur Android et iOS, pas dans l'aperçu navigateur de la même façon que sur un téléphone. Testez la notification dans l'application Android.

## 2. Obtenir l'autorisation

Sur Android 13 et versions suivantes, le système demande l'autorisation d'afficher des notifications. Il faut vérifier son état et demander la permission avant de programmer le rappel :

```ts
import { LocalNotifications } from '@capacitor/local-notifications';

export async function demanderAutorisation() {
  let permission = await LocalNotifications.checkPermissions();
  if (permission.display !== 'granted') {
    permission = await LocalNotifications.requestPermissions();
  }
  if (permission.display !== 'granted') {
    throw new Error('Les notifications ne sont pas autorisées');
  }
}
```

Si l'utilisateur refuse, ne prétendez pas que la notification a été programmée : affichez un message explicite et laissez-le continuer à utiliser l'application.

## 3. Programmer une notification

Une notification possède un identifiant numérique, un titre, un message et une date :

```ts
export async function programmerRappel() {
  await demanderAutorisation();

  await LocalNotifications.schedule({
    notifications: [
      {
        id: 42,
        title: 'Une recette pour aujourd’hui ?',
        body: 'Ouvrez Recettes et choisissez votre prochain plat.',
        schedule: { at: new Date(Date.now() + 60_000) },
      },
    ],
  });
}
```

Ici, le rappel est prévu une minute plus tard pour faciliter le test. En production, la date doit venir du choix de l'utilisateur.
Gardez le même `id` pour pouvoir retrouver ou annuler ce rappel.

Pour l'annuler avant son affichage :

```ts
await LocalNotifications.cancel({
  notifications: [{ id: 42 }],
});
```

## 4. Exactitude de l'heure

Les systèmes Android peuvent différer ou bloquer certaines alarmes exactes selon les autorisations et les réglages de l'appareil.
Pour un rappel de recette non critique, une alarme exacte n'est pas nécessaire : ne demandez pas la permission d'alarme exacte.

## 5. Où placer le code ?

Comme pour Firebase, gardez les appels au plugin dans un service, par exemple `src/services/notificationService.ts`.
La page appelle le service depuis un bouton **Activer un rappel** et présente les erreurs avec un toast.

> **À RETENIR**
> | | |
> |---|---|
> | Notification locale | programmée sur l'appareil, sans serveur |
> | `requestPermissions()` | demande l'autorisation système |
> | `schedule()` | programme une notification |
> | Push | notification distante, hors du périmètre de cette fiche |

---

> **AU TP**
> **Fiche 10 — Notifications locales** · Durée indicative : 1 h · Énoncé : `fiche-10/10-notifications-locales.md`
> - Installer le plugin Capacitor et créer un service de notification
> - Programmer un rappel de test et permettre de l'annuler
> - Tester avec l'application Android en premier plan puis fermée · Q10.1 à Q10.3 · commit

Documentation : [Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications).
