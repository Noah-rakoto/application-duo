<template>
  <ion-page class="connexion-page">
    <ion-content class="ion-padding">
      <main class="connexion-contenu">
        <div class="marque" aria-hidden="true">
          <ion-icon :icon="restaurantOutline" />
        </div>
        <p class="sur-titre">Bienvenue dans votre cuisine</p>
        <h1>Vos recettes,<br />toujours à portée de main.</h1>
        <p class="description">
          Connectez-vous pour retrouver et partager vos idées gourmandes.
          Vous pouvez aussi découvrir l’application en mode invité.
        </p>

        <section class="carte-connexion" aria-label="Choisir un mode de connexion">
          <ion-button expand="block" class="bouton-google" @click="seConnecter" :disabled="chargement">
            <ion-spinner v-if="chargement" name="crescent" />
            <template v-else>
              <ion-icon slot="start" :icon="logoGoogle" />
              Continuer avec Google
            </template>
          </ion-button>

          <div class="separateur"><span>ou</span></div>

          <ion-button expand="block" fill="outline" class="bouton-invite" @click="entrerEnInvite" :disabled="chargement">
            Continuer en tant qu’invité
          </ion-button>

          <ion-text v-if="erreur" color="danger" class="message-erreur">
            <p>{{ erreur }}</p>
          </ion-text>
        </section>
        <p class="note">Vous pourrez vous connecter à tout moment.</p>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonPage, IonContent, IonButton, IonSpinner, IonText, IonIcon } from '@ionic/vue';
import { logoGoogle, restaurantOutline } from 'ionicons/icons';
import { authPret, connecterAvecGoogle, continuerEnInvite } from '@/services/authService';

const route = useRoute();
const router = useRouter();
const chargement = ref(false);
const erreur = ref('');

function destinationApresConnexion(): string {
  const redirect = route.query.redirect;
  return typeof redirect === 'string' && redirect.startsWith('/tabs/')
    ? redirect
    : '/tabs/recettes';
}

async function seConnecter() {
  chargement.value = true;
  erreur.value = '';
  try {
    await connecterAvecGoogle();
    await router.replace(destinationApresConnexion());
  } catch {
    erreur.value = "La connexion a été annulée ou a échoué.";
  } finally {
    chargement.value = false;
  }
}

async function entrerEnInvite() {
  continuerEnInvite();
  await authPret;
  await router.replace(destinationApresConnexion());
}
</script>

<style scoped>
.connexion-page {
  --background: var(--app-bg);
}

.connexion-contenu {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100%;
  max-width: 460px;
  margin: 0 auto;
  padding: 28px 8px;
}

.marque {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  margin-bottom: 30px;
  border-radius: 22px;
  background: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
  font-size: 2rem;
  box-shadow: 0 10px 24px rgba(245, 154, 95, 0.28);
}

.sur-titre {
  margin: 0 0 10px;
  color: var(--app-accent-text);
  font-size: 0.9rem;
  font-weight: 700;
}

h1 {
  margin: 0;
  color: var(--app-text);
  font-size: clamp(2rem, 9vw, 2.7rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.04em;
}

.description {
  max-width: 350px;
  margin: 16px 0 26px;
  color: var(--app-muted);
  line-height: 1.6;
}

.carte-connexion {
  padding: 20px;
  border-radius: 26px;
  background: var(--app-card);
  box-shadow: var(--app-shadow);
}

.bouton-google,
.bouton-invite {
  min-height: 50px;
  margin: 0;
}

.bouton-google {
  --background: var(--app-dock);
  --color: #fff;
  --border-radius: 16px;
}

.bouton-google ion-icon {
  font-size: 1.2rem;
}

.bouton-invite {
  --border-color: var(--app-soft);
  --color: var(--app-text);
  --border-radius: 16px;
}

.separateur {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 17px 0;
  color: var(--app-muted);
  font-size: 0.8rem;
}

.separateur::before,
.separateur::after {
  flex: 1;
  height: 1px;
  background: var(--app-soft);
  content: '';
}

.message-erreur p {
  margin: 14px 0 0;
  font-size: 0.9rem;
}

.note {
  margin: 18px 0 0;
  color: var(--app-muted);
  font-size: 0.8rem;
  text-align: center;
}
</style>
