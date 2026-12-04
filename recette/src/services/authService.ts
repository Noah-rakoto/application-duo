import { onAuthStateChanged, signInAnonymously, signOut, type User } from 'firebase/auth';
import { computed, shallowRef } from 'vue';
import { auth } from '@/firebase';

export const utilisateur = shallowRef<User | null>(auth.currentUser);
export const nomAffiche = computed(() => (utilisateur.value ? 'Anonyme' : 'Invité'));

// Résolue dès que Firebase sait si une session existe déjà (utile au routeur)
export const authPret = new Promise<void>((resolve) => {
  let premiereReponse = true;
  onAuthStateChanged(auth, (user) => {
    utilisateur.value = user;
    if (premiereReponse) {
      premiereReponse = false;
      resolve();
    }
  });
});

/** Connexion anonyme Firebase : un uid est créé sans e-mail ni compte Google. */
export async function connecterAnonymement(): Promise<User> {
  return (await signInAnonymously(auth)).user;
}

export async function deconnecter(): Promise<void> {
  if (auth.currentUser) await signOut(auth);
}
