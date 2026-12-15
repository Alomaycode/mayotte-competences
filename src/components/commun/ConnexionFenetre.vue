<script setup>
// =============================================================================
// Fenêtre de connexion, candidat, entreprise ou les deux (prop « public » :
// 'candidat', 'entreprise' ou 'compte' pour le bouton « Se connecter » du menu).
// En mode « compte », après la connexion, le visiteur est conduit vers sa page :
// Candidats pour un candidat, demande de personnel pour une entreprise.
// Reprise de LoginDialog.vue (Eureka preprod).
//
// - Élément <dialog> natif : piège le focus, se ferme avec Échap, accessible.
// - Après la connexion, on reste sur la page (pas d'espace candidat ni
//   entreprise sur ce site pour l'instant) : le candidat postule en un clic,
//   l'entreprise dépose sa demande sans ressaisir ses coordonnées.
// - Un compte d'un autre type (ou du personnel) n'a rien à faire ici : on
//   refuse la connexion, et le jeton n'est jamais enregistré.
// - Le mot de passe n'est jamais gardé : seul le jeton renvoyé par l'API est
//   conservé dans le navigateur (localStorage), jusqu'à son expiration.
// =============================================================================
import { ref, useId } from 'vue'
import { useRouter } from 'vue-router'
import { CLE_JETON, connexion } from '../../services/eurekaApi.js'
import { lireJeton, useCompte, ROLES_SITE, pageDuCompte } from '../../composables/useCompteCandidat.js'

const props = defineProps({ public: { type: String, default: 'candidat' } }) // 'candidat' | 'entreprise' | 'compte'
const emit = defineEmits(['connecte'])
const entreprise = props.public === 'entreprise'
const general = props.public === 'compte'
// Rôles acceptés par cette fenêtre
const ROLES = general ? ROLES_SITE : [entreprise ? 'COMPANY' : 'CANDIDATE']
const { rafraichir } = useCompte(general ? null : ROLES[0])
const router = useRouter()

const TEXTES = general
  ? { surtitre: 'Mon compte', titre: 'Se connecter', intro: 'Candidat ou entreprise : utilisez le compte créé sur nos sites.', icone: 'bi-person-circle' }
  : entreprise
    ? { surtitre: 'Espace entreprise', titre: 'Connexion entreprise', intro: 'Déposez vos demandes de personnel sans ressaisir votre entreprise.', icone: 'bi-building' }
    : { surtitre: 'Espace candidat', titre: 'Connexion candidat', intro: 'Postulez en un clic avec votre CV enregistré.', icone: 'bi-person' }

// Identifiants uniques : la page pourrait contenir plusieurs fenêtres
const uid = useId()

const fenetre = ref(null)
const email = ref('')
const motDePasse = ref('')
const voirMotDePasse = ref(false)
const envoi = ref(false)
const erreur = ref('')
// « postuler » : ouverte depuis le formulaire (on y renvoie le visiteur sans compte)
const depuisFormulaire = ref(false)

function ouvrir(options = {}) {
  erreur.value = ''
  motDePasse.value = ''
  voirMotDePasse.value = false
  depuisFormulaire.value = Boolean(options.postuler)
  if (options.email) email.value = options.email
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
  envoi.value = true
  try {
    const jeton = await connexion(email.value.trim(), motDePasse.value)
    const roles = jeton ? lireJeton(jeton)?.roles ?? [] : []
    if (!roles.some((r) => ROLES.includes(r))) {
      erreur.value = general
        ? "Ce compte n'a pas d'espace sur le site. Le personnel utilise le back-office."
        : roles.includes('COMPANY')
        ? 'Ce compte est un compte entreprise : il ne permet pas de postuler.'
        : roles.includes('CANDIDATE')
          ? 'Ce compte est un compte candidat : connectez-vous avec le compte de votre entreprise.'
          : "Ce compte n'a pas d'espace sur le site. Le personnel utilise le back-office."
      return
    }
    localStorage.setItem(CLE_JETON, jeton)
    rafraichir()
    fermer()
    emit('connecte')
    // Depuis le menu : on conduit le visiteur vers la page de son compte
    if (general) router.push(pageDuCompte(roles))
  } catch (err) {
    erreur.value = err?.message || 'Connexion impossible. Vérifiez vos identifiants.'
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
      <!-- En-tête turquoise nuit, comme le haut de page, avec un anneau orange en écho au logo -->
      <header class="fenetre__tete">
        <button type="button" class="fenetre__fermer" @click="fermer">
          <i class="bi bi-x-lg" aria-hidden="true"></i><span class="visually-hidden">Fermer</span>
        </button>
        <span class="fenetre__icone" aria-hidden="true"><i class="bi" :class="TEXTES.icone"></i></span>
        <p class="fenetre__surtitre">{{ TEXTES.surtitre }}</p>
        <h2 :id="`${uid}-titre`">{{ TEXTES.titre }}</h2>
        <p class="fenetre__intro">{{ TEXTES.intro }}</p>
      </header>

      <form class="fenetre__form" @submit.prevent="envoyer">
        <div class="champ">
          <label :for="`${uid}-email`">Adresse e-mail</label>
          <div class="champ__saisie">
            <i class="bi bi-envelope champ__icone" aria-hidden="true"></i>
            <input
              :id="`${uid}-email`"
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="exemple@mail.com"
              :disabled="envoi"
            />
          </div>
        </div>
        <div class="champ">
          <label :for="`${uid}-mdp`">Mot de passe</label>
          <div class="champ__saisie">
            <i class="bi bi-lock champ__icone" aria-hidden="true"></i>
            <input
              :id="`${uid}-mdp`"
              v-model="motDePasse"
              :type="voirMotDePasse ? 'text' : 'password'"
              required
              autocomplete="current-password"
              class="champ__mdp"
              :disabled="envoi"
            />
            <button type="button" class="champ__voir" :aria-pressed="voirMotDePasse" @click="voirMotDePasse = !voirMotDePasse">
              {{ voirMotDePasse ? 'Masquer' : 'Afficher' }}
            </button>
          </div>
        </div>

        <p v-if="erreur" class="fenetre__erreur" role="alert">{{ erreur }}</p>

        <button type="submit" class="btn btn-marque fenetre__envoyer" :disabled="envoi">
          <span v-if="envoi" class="roue" aria-hidden="true"></span>
          {{ envoi ? 'Connexion…' : 'Se connecter' }}
          <i v-if="!envoi" class="bi bi-arrow-right" aria-hidden="true"></i>
        </button>
      </form>

      <p class="fenetre__bas">
        Pas encore inscrit ?
        <template v-if="general">
          <br />
          <RouterLink to="/candidats/#candidature" class="sans-coupure" @click="fermer">Je cherche un emploi</RouterLink>
          ·
          <RouterLink to="/entreprises/#demande" class="sans-coupure" @click="fermer">Je recrute</RouterLink>
        </template>
        <a v-else-if="entreprise" href="#demande" @click="fermer">Déposer une première demande</a>
        <a v-else :href="depuisFormulaire ? '#postuler' : '#candidature'" @click="fermer">
          {{ depuisFormulaire ? 'Créer mon compte en postulant' : 'Déposer mon CV' }}
        </a>
      </p>
    </div>
  </dialog>
</template>

<style scoped>
.sans-coupure { white-space: nowrap; }
.fenetre {
  width: min(440px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 0;
  /* Même découpe que les cartes du site : un angle plus arrondi en bas à gauche */
  border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 56px;
  background: #fff;
  color: var(--encre);
  box-shadow: 0 40px 80px -30px rgba(11, 59, 64, 0.6);
}
.fenetre::backdrop { background: rgba(11, 59, 64, 0.6); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
.fenetre[open] { animation: apparait .2s ease; }
@keyframes apparait { from { opacity: 0; transform: translateY(12px); } }

.fenetre__tete {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 28px clamp(24px, 5vw, 34px) 26px;
  background: var(--turquoise-nuit);
  color: #cfe3e4;
}
.fenetre__tete::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: -90px;
  right: -70px;
  width: 220px;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 30px solid rgba(234, 105, 20, 0.2);
}
.fenetre__icone {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 16px;
  border-radius: 16px 16px 16px 4px;
  background: var(--orange);
  color: #fff;
  font-size: 1.5rem;
}
.fenetre__surtitre {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: 0.9rem;
  color: #ffc49b;
}
.fenetre__surtitre::before { content: ''; width: 20px; height: 3px; border-radius: 3px; background: var(--orange); }
.fenetre h2 { margin: 6px 0 0; font-size: 1.7rem; font-weight: 800; color: #fff; }
.fenetre__intro { margin: 6px 0 0; font-size: 0.98rem; }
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

.fenetre__form { display: grid; gap: 16px; padding: 24px clamp(24px, 5vw, 34px) 26px; }
.champ { display: grid; gap: 8px; }
.champ label { font-weight: 600; color: var(--turquoise-nuit); font-size: 0.98rem; }
.champ__saisie { position: relative; }
.champ__icone { position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: var(--texte-doux); pointer-events: none; }
.champ input {
  width: 100%;
  min-height: 50px;
  padding: 11px 16px 11px 44px;
  border: 1.5px solid var(--trait);
  border-radius: var(--rayon-s);
  background: var(--sable);
  font: inherit;
  color: var(--encre);
  transition: border-color .15s ease, background-color .15s ease, box-shadow .15s ease;
}
.champ input.champ__mdp { padding-right: 92px; }
.champ input:focus { border-color: var(--turquoise-fonce); background: #fff; outline: none; box-shadow: 0 0 0 3px var(--turquoise-pale); }
.champ__saisie:focus-within .champ__icone { color: var(--turquoise-fonce); }
.champ__voir {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  padding: 6px 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 650;
  color: var(--turquoise-fonce);
  cursor: pointer;
}
.champ__voir:hover { background: var(--turquoise-pale); }

.fenetre__envoyer { width: 100%; justify-content: center; margin-top: 4px; }
.fenetre__envoyer:disabled { opacity: 0.75; cursor: progress; }
.fenetre__erreur { margin: 0; padding: 12px 14px; border-left: 4px solid #c4321f; border-radius: var(--rayon-s); background: #fdecea; color: #a12a1a; font-weight: 600; font-size: 0.95rem; }

.fenetre__bas { margin: 0; padding: 18px clamp(24px, 5vw, 34px) 22px; background: var(--sable); border-top: 1px solid #e3eeee; text-align: center; color: var(--texte-doux); font-size: 0.96rem; }
.fenetre__bas a {
  padding-bottom: 3px;
  font-weight: 700;
  color: var(--turquoise-fonce);
  text-decoration: none;
  background: linear-gradient(var(--orange), var(--orange)) left bottom / 20px 3px no-repeat;
  transition: background-size .25s ease;
}
.fenetre__bas a:hover, .fenetre__bas a:focus-visible { background-size: 100% 3px; }

.roue { width: 18px; height: 18px; border: 2.5px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: tourne .8s linear infinite; }
@keyframes tourne { to { transform: rotate(360deg); } }
</style>
