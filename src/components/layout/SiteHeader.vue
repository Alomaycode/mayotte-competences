<script setup>
// =============================================================================
// En-tête du site, inspiré de celui d'Eureka-front :
// - barre collante semi-transparente avec effet « verre dépoli » ;
// - logo à gauche, liens au centre, bouton d'action à droite ;
// - sur mobile, bouton burger qui ouvre une carte flottante.
// Le menu est géré par Vue (plus besoin du JavaScript de Bootstrap).
// Les liens sont de vrais <a href> dans le HTML pré-rendu : les robots les suivent.
// =============================================================================
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import logo from '../../assets/img/logo-alomayjob-competences.webp'
import { SITE } from '../../config/site.js'

const liens = [
  { to: '/', libelle: 'Accueil' },
  { to: '/offres', libelle: "Offres d'emploi" },
  { to: '/candidats', libelle: 'Candidats' },
  { to: '/entreprises', libelle: 'Entreprises' },
  { to: '/contact', libelle: 'Contact' }
]

const menuOuvert = ref(false)
const defile = ref(false) // vrai quand la page a défilé : on renforce l'ombre de l'en-tête
const route = useRoute()

// Referme le menu mobile à chaque changement de page
watch(() => route.fullPath, () => { menuOuvert.value = false })

function surDefilement() { defile.value = window.scrollY > 12 }
function surTouche(e) { if (e.key === 'Escape') menuOuvert.value = false }

// window n'existe pas pendant le pré-rendu : on n'y touche que dans onMounted
onMounted(() => {
  surDefilement()
  window.addEventListener('scroll', surDefilement, { passive: true })
  window.addEventListener('keydown', surTouche)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', surDefilement)
  window.removeEventListener('keydown', surTouche)
})
</script>

<template>
  <header class="entete" :class="{ 'entete--defile': defile }">
    <div class="container entete__contenu">
      <RouterLink to="/" class="entete__logo" :aria-label="`${SITE.nom}, retour à l'accueil`">
        <img :src="logo" :alt="`Logo ${SITE.nom}`" width="480" height="197" />
      </RouterLink>

      <button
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
            <!-- exact-active-class : seul le lien de la page courante est mis en valeur ; RouterLink pose aussi aria-current="page" -->
            <RouterLink :to="lien.to" class="entete__lien" exact-active-class="est-actif">{{ lien.libelle }}</RouterLink>
          </li>
        </ul>
        <RouterLink to="/candidats" class="btn btn-marque entete__cta">
          <i class="bi bi-file-earmark-person" aria-hidden="true"></i> Déposer mon CV
        </RouterLink>
      </nav>
    </div>
  </header>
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

.entete__contenu {
  min-height: var(--hauteur-entete);
  display: flex; align-items: center; justify-content: space-between; gap: 1.5rem;
}

.entete__logo { display: flex; align-items: center; flex: none; }
.entete__logo img { height: 50px; width: auto; }

.entete__nav { display: flex; align-items: center; gap: 2rem; }
.entete__nav ul { display: flex; align-items: center; gap: 1.6rem; list-style: none; margin: 0; padding: 0; }

.entete__lien {
  position: relative; display: inline-block; padding-block: .4rem;
  font-weight: 600; font-size: .96rem; color: var(--texte); text-decoration: none;
}
.entete__lien::after {
  /* soulignement animé, comme sur Eureka-front, aux couleurs du logo */
  content: ''; position: absolute; left: 0; right: 0; bottom: -2px; height: 3px; border-radius: 3px;
  background: linear-gradient(90deg, var(--turquoise), var(--orange));
  transform: scaleX(0); transform-origin: left; transition: transform .2s ease;
}
.entete__lien:hover, .entete__lien.est-actif { color: var(--turquoise-fonce); }
.entete__lien:hover::after, .entete__lien.est-actif::after { transform: scaleX(1); }

.entete__cta { --bs-btn-padding-y: .6rem; --bs-btn-padding-x: 1.15rem; font-size: .93rem; box-shadow: none; }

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
  .entete__cta { justify-content: center; }
}
</style>
