import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signInWithPopup, signOut, type User } from 'firebase/auth';
import { computed, ref, shallowRef } from 'vue';
import { auth } from '@/firebase';

const CLE_INVITE = 'recettes-mode-invite';

export const utilisateur = shallowRef<User | null>(auth.currentUser);
export const estInvite = ref(sessionStorage.getItem(CLE_INVITE) === 'true');
export const nomAffiche = computed(() =>
  utilisateur.value?.displayName?.trim()
  || utilisateur.value?.email?.split('@')[0]
  || 'Invité'
);

export const authPret = new Promise<void>((resolve) => {
  let premiereReponse = true;
  onAuthStateChanged(auth, (user) => {
    utilisateur.value = user;
    if (user) {
      sessionStorage.removeItem(CLE_INVITE);
      estInvite.value = false;
    }
    if (premiereReponse) {
      premiereReponse = false;
      resolve();
    }
  });
});

export function continuerEnInvite() {
  sessionStorage.setItem(CLE_INVITE, 'true');
  estInvite.value = true;
}

export async function connecterAvecGoogle() {
  if (Capacitor.isNativePlatform()) {
    // Flux Android / iOS (comme dans le cours)
    const resultat = await FirebaseAuthentication.signInWithGoogle();
    const jeton = resultat.credential?.idToken;
    if (!jeton) throw new Error('Google n’a pas fourni de jeton d’identification');

    const identifiants = GoogleAuthProvider.credential(jeton);
    const user = (await signInWithCredential(auth, identifiants)).user;
    sessionStorage.removeItem(CLE_INVITE);
    estInvite.value = false;
    return user;
  } else {
    // Flux Web (navigateur)
    const provider = new GoogleAuthProvider();
    const user = (await signInWithPopup(auth, provider)).user;
    sessionStorage.removeItem(CLE_INVITE);
    estInvite.value = false;
    return user;
  }
}

export async function deconnecter() {
  if (auth.currentUser) {
    if (Capacitor.isNativePlatform()) {
      await FirebaseAuthentication.signOut();
    }
    await signOut(auth);
  }

  sessionStorage.removeItem(CLE_INVITE);
  estInvite.value = false;
}
