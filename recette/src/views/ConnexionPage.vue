<template>
  <ion-page class="connexion-page">
    <ion-content :fullscreen="true">
      <div class="connexion">
        <!-- Bandeau pêche, comme la photo de la page détail -->
        <header class="hero" aria-hidden="true">
          <span class="bulle bulle-1"><ion-icon :icon="pizzaOutline" /></span>
          <span class="bulle bulle-2"><ion-icon :icon="cafeOutline" /></span>
          <span class="bulle bulle-3"><ion-icon :icon="iceCreamOutline" /></span>
          <div class="marque">
            <ion-icon :icon="restaurantOutline" />
          </div>
        </header>

        <!-- Feuille arrondie qui remonte sur le bandeau -->
        <main class="feuille">
          <span class="puce">Bienvenue dans votre cuisine</span>
          <h1>Vos recettes,<br />toujours à portée de main.</h1>
          <p class="description">
            Entrez sans compte : une session anonyme est créée sur cet appareil.
          </p>

          <section class="carte-connexion" aria-label="Connexion">
            <ion-button expand="block" class="bouton-anonyme" @click="seConnecter" :disabled="chargement">
              <ion-spinner v-if="chargement" name="crescent" />
              <template v-else>
                <ion-icon slot="start" :icon="personOutline" />
                Continuer en anonyme
              </template>
            </ion-button>

            <p class="astuce">
              <ion-icon :icon="lockClosedOutline" />
              Ni e-mail, ni mot de passe.
            </p>

            <ion-text v-if="erreur" color="danger" class="message-erreur">
              <p>{{ erreur }}</p>
            </ion-text>
          </section>
        </main>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { IonPage, IonContent, IonButton, IonSpinner, IonText, IonIcon } from '@ionic/vue';
import {
  personOutline,
  restaurantOutline,
  pizzaOutline,
  cafeOutline,
  iceCreamOutline,
  lockClosedOutline,
} from 'ionicons/icons';
import { connecterAnonymement } from '@/services/authService';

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
    await connecterAnonymement();
    await router.replace(destinationApresConnexion());
  } catch {
    erreur.value = "La connexion anonyme a échoué.";
  } finally {
    chargement.value = false;
  }
}
</script>

<style scoped src="../theme/pages/ConnexionPage.css"></style>
