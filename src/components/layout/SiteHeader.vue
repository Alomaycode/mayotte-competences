<script setup>
// =============================================================================
// En-tête du site, inspiré de celui d'Eureka-front :
// - barre collante semi-transparente avec effet « verre dépoli » ;
// - logo à gauche, liens à droite ;
// - liens Accueil, Candidats, Entreprises, puis « Se connecter » (fenêtre de
//   connexion candidat ou entreprise ; « Mon compte » une fois connecté) ;
// - bouton orange « Nous contacter » à la place du lien Contact (comme Eureka) ;
// - sur mobile, bouton burger qui ouvre une carte flottante, avec un voile
//   sombre derrière : toucher le voile referme le menu.
// Le menu est géré par Vue (plus besoin du JavaScript de Bootstrap).
// Les liens sont de vrais <a href> dans le HTML pré-rendu : les robots les suivent.
// =============================================================================
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import logo from '../../assets/img/logo-alomayjob-competences.webp'
import { SITE } from '../../config/site.js'
import ConnexionFenetre from '../commun/ConnexionFenetre.vue'
import { useCompte, pageDuCompte } from '../../composables/useCompteCandidat.js'

// Bouton d'action du menu : le contact n'apparaît donc plus dans les liens
const action = { to: '/contact', libelle: 'Nous contacter' }

// prefixes : autres chemins pour lesquels le lien est aussi « actif »
// (ex. une fiche d'offre /offres/… appartient à la rubrique Candidats)
const liens = [
  { to: '/', libelle: 'Accueil' },
  { to: '/candidats', libelle: 'Candidats', prefixes: ['/offres'] },
  { to: '/entreprises', libelle: 'Entreprises' }
]

// Compte connecté (candidat ou entreprise) : « Se connecter » devient « Mon compte »
const { session } = useCompte(null)
const fenetreConnexion = ref(null)
function ouvrirConnexion() {
  menuOuvert.value = false
  fenetreConnexion.value?.ouvrir()
}

const menuOuvert = ref(false)
const burger = ref(null) // pour rendre le focus au bouton quand on ferme avec Échap
const defile = ref(false) // vrai quand la page a défilé : on renforce l'ombre de l'en-tête
const route = useRoute()

// Lien actif : l'accueil seulement sur « / », les autres sur leur rubrique entière
function estActif(lien) {
  if (lien.to === '/') return route.path === '/'
  return [lien.to, ...(lien.prefixes || [])].some((debut) => route.path.startsWith(debut))
}

// Empêche la page de défiler derrière le menu mobile ouvert
watch(menuOuvert, (ouvert) => { document.documentElement.classList.toggle('menu-mobile-ouvert', ouvert) })

// Referme le menu mobile à chaque changement de page
watch(() => route.fullPath, () => { menuOuvert.value = false })

function surDefilement() { defile.value = window.scrollY > 12 }
function surTouche(e) {
  if (e.key === 'Escape' && menuOuvert.value) {
    menuOuvert.value = false
    burger.value?.focus() // l'utilisateur au clavier retrouve sa place
  }
}

// window n'existe pas pendant le pré-rendu : on n'y touche que dans onMounted
onMounted(() => {
  surDefilement()
  window.addEventListener('scroll', surDefilement, { passive: true })
  window.addEventListener('keydown', surTouche)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', surDefilement)
  window.removeEventListener('keydown', surTouche)
  document.documentElement.classList.remove('menu-mobile-ouvert')
})
</script>

<template>
  <header class="entete" :class="{ 'entete--defile': defile, 'entete--menu': menuOuvert }">
    <div class="container entete__contenu">
      <RouterLink to="/" class="entete__logo" :aria-label="`${SITE.nom}, retour à l'accueil`">
        <img :src="logo" :alt="`Logo ${SITE.nom}`" width="480" height="197" />
      </RouterLink>

      <button
        ref="burger"
        type="button"
        class="entete__burger"
        :class="{ 'est-ouvert': menuOuvert }"
        :aria-expanded="menuOuvert ? 'true' : 'false'"
        aria-controls="navigation-principale"
        :aria-label="menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'"
        @click="menuOuvert = !menuOuvert"
      >
        <span></span><span></span><span></span>
      </button>

      <nav id="navigation-principale" class="entete__nav" :class="{ 'est-ouvert': menuOuvert }" aria-label="Navigation principale">
        <ul>
          <li v-for="lien in liens" :key="lien.to">
            <!-- La classe et aria-current sont calculés par estActif() (rubrique entière) -->
            <RouterLink
              :to="lien.to"
              class="entete__lien"
              :class="{ 'est-actif': estActif(lien) }"
              :aria-current="estActif(lien) ? 'page' : undefined"
              active-class=""
              exact-active-class=""
            >{{ lien.libelle }}</RouterLink>
          </li>
        </ul>
        <!-- Compte : bouton tant qu'on n'est pas connecté (la session n'est lue que dans le navigateur) -->
        <RouterLink v-if="session" :to="pageDuCompte(session.roles)" class="entete__lien entete__compte">
          <i class="bi bi-person-check" aria-hidden="true"></i> Mon compte
        </RouterLink>
        <button v-else type="button" class="entete__lien entete__compte" @click="ouvrirConnexion">
          <i class="bi bi-person" aria-hidden="true"></i> Se connecter
        </button>

        <RouterLink
          :to="action.to"
          class="btn btn-marque entete__action"
          :aria-current="route.path.startsWith(action.to) ? 'page' : undefined"
        >{{ action.libelle }}</RouterLink>
      </nav>
    </div>
  </header>

  <!-- Voile derrière le menu mobile : un toucher en dehors du menu le referme.
       Placé hors du <header> : son « backdrop-filter » piégerait un élément en position fixe. -->
  <!-- Fenêtre de connexion (candidat ou entreprise), ouverte par « Se connecter » -->
  <ConnexionFenetre ref="fenetreConnexion" public="compte" />

  <div v-if="menuOuvert" class="entete__voile" aria-hidden="true" @click="menuOuvert = false"></div>
</template>

<style scoped>
.entete {
  position: sticky; top: 0; z-index: 1000;
  background: rgba(255, 255, 255, .82);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid transparent;
  transition: box-shadow .2s ease, border-color .2s ease;
}
.entete--defile { border-color: var(--bordure); box-shadow: 0 8px 24px rgba(11, 59, 64, .08); }
/* Menu mobile ouvert : en-tête opaque, pour ne pas laisser voir le voile à travers */
.entete--menu { background: #fff; }

.entete__contenu {
  min-height: var(--hauteur-entete);
  display: flex; align-items: center; justify-content: space-between; gap: 1.5rem;
}

.entete__logo { display: flex; align-items: center; flex: none; }
.entete__logo img { height: 50px; width: auto; }

.entete__nav { display: flex; align-items: center; gap: 2rem; }
.entete__nav ul { display: flex; align-items: center; gap: 2rem; list-style: none; margin: 0; padding: 0; }

.entete__lien {
  position: relative; display: inline-block; padding-block: .4rem;
  font-weight: 600; font-size: .96rem; color: var(--texte); text-decoration: none;
}
.entete__lien::after {
  /* repère de sélection : petit trait aligné à gauche (pas toute la largeur du lien) */
  content: ''; position: absolute; left: 0; bottom: -3px; width: 22px; height: 3px; border-radius: 3px;
  background: var(--turquoise);
  transform: scaleX(0); transform-origin: left; transition: transform .2s ease;
}
.entete__lien:hover, .entete__lien.est-actif { color: var(--turquoise-fonce); }
.entete__lien:hover::after, .entete__lien.est-actif::after { transform: scaleX(1); }


/* « Se connecter » : même style que les liens, séparé d'eux par un petit trait vertical */
.entete__compte { display: inline-flex; align-items: center; gap: .45rem; border: 0; background: none; cursor: pointer; }
.entete__compte i { color: var(--turquoise); font-size: 1.1rem; }
.entete__compte::after { left: 1.55rem; }
.entete__compte::before {
  content: ''; position: absolute; left: -1rem; top: 50%; width: 1px; height: 22px;
  transform: translateY(-50%); background: var(--bordure);
}

/* Bouton d'action : un peu plus compact que les boutons des pages */
.entete__action { padding: .6rem 1.15rem; font-size: .92rem; white-space: nowrap; }
.entete__action:hover { transform: none; }

/* Voile : n'existe que sur mobile, menu ouvert */
.entete__voile { display: none; }

/* Burger : caché sur grand écran */
.entete__burger {
  display: none; width: 44px; height: 44px; border-radius: 999px;
  border: 1px solid var(--bordure); background: #fff;
  flex-direction: column; align-items: center; justify-content: center; gap: 4px;
}
.entete__burger span { display: block; width: 18px; height: 2px; border-radius: 2px; background: var(--encre); transition: transform .2s ease, opacity .2s ease; }
.entete__burger.est-ouvert span:nth-child(1) { transform: translateY(6px) rotate(45deg); }
.entete__burger.est-ouvert span:nth-child(2) { opacity: 0; }
.entete__burger.est-ouvert span:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }

/* ---------- Tablette et mobile : menu en carte flottante ---------- */
@media (max-width: 991.98px) {
  .entete__contenu { position: relative; }
  .entete__burger { display: flex; }
  .entete__logo img { height: 44px; }

  .entete__nav {
    position: absolute; right: 12px; top: calc(100% + 10px);
    width: min(340px, calc(100vw - 24px));
    flex-direction: column; align-items: stretch; gap: .75rem; padding: 12px;
    background: #fff;
    border: 1px solid var(--bordure); border-radius: 20px; box-shadow: var(--ombre-m);
    /* fermé par défaut */
    opacity: 0; visibility: hidden; transform: translateY(-8px) scale(.98);
    transition: opacity .18s ease, transform .18s ease, visibility .18s;
  }
  .entete__nav.est-ouvert { opacity: 1; visibility: visible; transform: none; }
  .entete__nav ul { flex-direction: column; align-items: stretch; gap: 4px; }
  .entete__lien { display: block; padding: 12px 14px; border-radius: 14px; }
  .entete__lien::after { display: none; }
  .entete__lien:hover, .entete__lien.est-actif { background: var(--turquoise-pale); }
  .entete__compte { width: 100%; text-align: left; border-top: 1px solid var(--bordure); border-radius: 0; padding-top: 14px; }
  .entete__compte::before { display: none; }
  .entete__action { justify-content: center; padding: .85rem 1rem; }

  /* Voile sombre sous l'en-tête : la page derrière passe au second plan */
  .entete__voile {
    display: block; position: fixed; inset: 0; z-index: 999; /* juste sous l'en-tête (1000) */
    background: rgba(11, 59, 64, .35);
    animation: apparition .18s ease;
  }
  @keyframes apparition { from { opacity: 0; } }
}
</style>
