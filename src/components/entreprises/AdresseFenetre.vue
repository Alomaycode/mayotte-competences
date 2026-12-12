<script setup>
// =============================================================================
// Fenêtre « Modifier mon adresse de connexion » d'une entreprise connectée.
// Équivalent du bloc entreprise/Connexion.vue d'Eureka (preprod), en fenêtre :
// ce site n'a pas d'espace entreprise.
//
// Le compte est commun aux sites du groupe : la nouvelle adresse vaut aussi
// pour se connecter sur EUREKA, et c'est elle qui reçoit les e-mails.
// =============================================================================
import { ref, useId } from 'vue'
import { CLE_JETON, changerAdresseConnexion } from '../../services/eurekaApi.js'
import { useCompteEntreprise } from '../../composables/useCompteCandidat.js'

const { session, rafraichir, jeton } = useCompteEntreprise()
const uid = useId()

const fenetre = ref(null)
const email = ref('')
const motDePasse = ref('')
const envoi = ref(false)
const erreur = ref('')
const succes = ref('')

function ouvrir() {
  email.value = ''
  motDePasse.value = ''
  erreur.value = ''
  succes.value = ''
  fenetre.value?.showModal()
}
function fermer() {
  fenetre.value?.close()
}
// Un clic sur le fond assombri (hors de la boîte) ferme la fenêtre
function surFond(e) {
  if (e.target === fenetre.value) fermer()
}

async function envoyer() {
  erreur.value = ''
  const nouvelle = email.value.trim().toLowerCase()
  if (nouvelle === session.value?.email) {
    erreur.value = "C'est déjà votre adresse de connexion."
    return
  }
  envoi.value = true
  try {
    localStorage.setItem(CLE_JETON, await changerAdresseConnexion(nouvelle, motDePasse.value, jeton()))
    rafraichir()
    succes.value = `Votre adresse de connexion est maintenant ${nouvelle}.`
  } catch (err) {
    erreur.value = err?.statut === 401
      ? 'Votre session a expiré : reconnectez-vous, puis recommencez.'
      : err?.message || 'Modification impossible.'
  } finally {
    motDePasse.value = ''
    envoi.value = false
  }
}

defineExpose({ ouvrir })
</script>

<template>
  <dialog ref="fenetre" class="fenetre" :aria-labelledby="`${uid}-titre`" @click="surFond">
    <div class="fenetre__boite">
      <header class="fenetre__tete">
        <button type="button" class="fenetre__fermer" @click="fermer">
          <i class="bi bi-x-lg" aria-hidden="true"></i><span class="visually-hidden">Fermer</span>
        </button>
        <h2 :id="`${uid}-titre`">Mon adresse de connexion</h2>
        <p v-if="session" class="fenetre__intro">Vous vous connectez avec <strong>{{ session.email }}</strong>.</p>
      </header>

      <div v-if="succes" class="fenetre__corps">
        <p class="message message--ok" role="status">{{ succes }}</p>
        <button type="button" class="btn btn-marque fenetre__envoyer" @click="fermer">Fermer</button>
      </div>
      <form v-else class="fenetre__corps" @submit.prevent="envoyer">
        <p class="aide">
          Nos e-mails (demandes de précisions, profils proposés) sont aussi envoyés à cette adresse. Elle est commune
          avec le site EUREKA Mayotte.
        </p>
        <div class="champ">
          <label :for="`${uid}-email`">Nouvelle adresse e-mail</label>
          <input :id="`${uid}-email`" v-model="email" type="email" required maxlength="255" autocomplete="email" :disabled="envoi" />
        </div>
        <div class="champ">
          <label :for="`${uid}-mdp`">Mot de passe actuel</label>
          <input :id="`${uid}-mdp`" v-model="motDePasse" type="password" required maxlength="200" autocomplete="current-password" :disabled="envoi" />
        </div>
        <p v-if="erreur" class="message message--erreur" role="alert">{{ erreur }}</p>
        <button type="submit" class="btn btn-marque fenetre__envoyer" :disabled="envoi">{{ envoi ? 'Modification…' : "Modifier l'adresse" }}</button>
      </form>
    </div>
  </dialog>
</template>

<style scoped>
/* Même habillage que ConnexionFenetre.vue */
.fenetre {
  width: min(440px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 0;
  border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 56px;
  background: #fff;
  color: var(--encre);
  box-shadow: 0 40px 80px -30px rgba(11, 59, 64, 0.6);
}
.fenetre::backdrop { background: rgba(11, 59, 64, 0.6); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
.fenetre__tete { position: relative; padding: 28px clamp(24px, 5vw, 34px) 24px; background: var(--turquoise-nuit); color: #cfe3e4; }
.fenetre h2 { margin: 0 48px 0 0; font-size: 1.5rem; font-weight: 800; color: #fff; }
.fenetre__intro { margin: 8px 0 0; font-size: 0.98rem; overflow-wrap: anywhere; }
.fenetre__intro strong { color: #fff; }
.fenetre__fermer {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  cursor: pointer;
  transition: background-color .15s ease;
}
.fenetre__fermer:hover { background: var(--orange); }

.fenetre__corps { display: grid; gap: 16px; padding: 24px clamp(24px, 5vw, 34px) 30px; }
.aide { margin: 0; font-size: 0.95rem; color: var(--texte-doux); }
.champ { display: grid; gap: 8px; }
.champ label { font-weight: 600; color: var(--turquoise-nuit); font-size: 0.98rem; }
.champ input {
  width: 100%;
  min-height: 50px;
  padding: 11px 16px;
  border: 1.5px solid var(--trait);
  border-radius: var(--rayon-s);
  background: var(--sable);
  font: inherit;
  color: var(--encre);
}
.champ input:focus { border-color: var(--turquoise-fonce); background: #fff; outline: none; box-shadow: 0 0 0 3px var(--turquoise-pale); }
.fenetre__envoyer { width: 100%; justify-content: center; margin-top: 4px; }
.fenetre__envoyer:disabled { opacity: 0.75; cursor: progress; }
.message { margin: 0; padding: 12px 14px; border-radius: var(--rayon-s); font-weight: 600; font-size: 0.95rem; overflow-wrap: anywhere; }
.message--ok { background: #e3f5ec; color: #0f7a4a; }
.message--erreur { border-left: 4px solid #c4321f; background: #fdecea; color: #a12a1a; }
</style>
