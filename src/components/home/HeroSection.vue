<script setup>
// =============================================================================
// Bandeau d'accueil (« hero »).
// - Le <h1> est unique sur la page : c'est le titre principal lu par Google.
// - L'image est l'élément le plus lourd visible au chargement (LCP) : chargée
//   en priorité, avec plusieurs tailles (srcset) selon l'écran. Le WebP est
//   proposé en premier (<source type="image/webp">) : tous les navigateurs
//   récents l'affichent ; le JPG ne sert qu'aux très anciens navigateurs.
// - Pas de zone de recherche ici (retirée à la demande de Tiana) : la recherche
//   d'offres se fait sur la page Candidats.
// =============================================================================
import { useHead } from '@unhead/vue'

// Photo du bandeau (fournie par Tiana) : WebP par défaut, JPG de secours
import webp640 from '../../assets/img/accueil/hero-ouvrier-640.webp'
import webp1280 from '../../assets/img/accueil/hero-ouvrier-1280.webp'
import webp1920 from '../../assets/img/accueil/hero-ouvrier-1920.webp'
import jpg640 from '../../assets/img/accueil/hero-ouvrier-640.jpg'
import jpg1280 from '../../assets/img/accueil/hero-ouvrier-1280.jpg'
import jpg1920 from '../../assets/img/accueil/hero-ouvrier-1920.jpg'

// Préchargement : le navigateur lit ce <link> dans le <head>, avant même
// d'arriver à l'image dans la page, et la télécharge en priorité.
// Même srcset/sizes que la balise <source> : il choisit la même taille.
useHead({
  link: [{
    rel: 'preload',
    as: 'image',
    type: 'image/webp',
    imagesrcset: `${webp640} 640w, ${webp1280} 1280w, ${webp1920} 1920w`,
    imagesizes: '100vw',
    fetchpriority: 'high'
  }]
})

const atouts = [
  { icone: 'bi-geo-alt-fill', texte: 'Agence de proximité à Mayotte' },
  { icone: 'bi-lightning-charge-fill', texte: 'Réponse rapide aux entreprises' },
  { icone: 'bi-people-fill', texte: 'Suivi personnalisé des candidats' }
]
</script>

<template>
  <section class="hero" aria-labelledby="hero-titre">
    <picture class="hero__image">
      <source type="image/webp" :srcset="`${webp640} 640w, ${webp1280} 1280w, ${webp1920} 1920w`" sizes="100vw" />
      <img
        :src="jpg1280"
        :srcset="`${jpg640} 640w, ${jpg1280} 1280w, ${jpg1920} 1920w`"
        sizes="100vw"
        alt=""
        width="1920"
        height="1280"
        fetchpriority="high"
        decoding="async"
      />
    </picture>
    <div class="hero__voile" aria-hidden="true"></div>

    <div class="container hero__contenu">
      <div class="hero__texte">
        <p class="hero__surtitre">Agence d'intérim et d'insertion à Mayotte</p>
        <h1 id="hero-titre">
          Votre partenaire emploi pour l'<span class="hero__accent">intérim</span>, l'insertion et le recrutement à Mayotte
        </h1>
        <p class="hero__chapo">
          ALOMAYJOB Compétences met en relation les entreprises et les talents locaux dans le BTP, les services,
          la logistique, l'environnement et bien d'autres secteurs.
        </p>


        <div class="hero__actions">
          <RouterLink to="/candidats" class="btn btn-clair"><i class="bi bi-person" aria-hidden="true"></i> Je suis candidat</RouterLink>
          <RouterLink to="/entreprises" class="hero__lien-entreprise">
            Je suis une entreprise <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </div>

      <ul class="hero__atouts">
        <li v-for="atout in atouts" :key="atout.texte">
          <i class="bi" :class="atout.icone" aria-hidden="true"></i>{{ atout.texte }}
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative; isolation: isolate; overflow: hidden;
  min-height: min(88vh, 760px);
  display: flex; align-items: center;
  padding-block: clamp(4rem, 9vw, 6rem) 2rem;
  color: #fff;
}
.hero { background: var(--turquoise-nuit, #0b3b40); }
.hero__image img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 45% center; z-index: -2; }

/* Grand écran : la photo occupe la partie droite, pour que le visage de
   l'ouvrier ne soit pas caché par le texte ; le voile la fond dans le fond uni. */
@media (min-width: 992px) {
  .hero__image img { left: auto; right: 0; width: 64%; object-position: 40% center; }
  .hero__voile {
    background:
      linear-gradient(90deg, rgba(11, 59, 64, 1) 36%, rgba(11, 59, 64, .75) 50%, rgba(11, 59, 64, .1) 72%, rgba(11, 59, 64, 0) 100%),
      linear-gradient(0deg, rgba(11, 59, 64, .55), transparent 40%) !important;
  }
}
.hero__voile {
  position: absolute; inset: 0; z-index: -1;
  /* Voile turquoise foncé : garantit la lisibilité du texte blanc sur la photo */
  background:
    linear-gradient(100deg, rgba(11, 59, 64, .94) 0%, rgba(11, 59, 64, .78) 42%, rgba(11, 59, 64, .25) 75%, rgba(11, 59, 64, .1) 100%),
    linear-gradient(0deg, rgba(11, 59, 64, .55), transparent 40%);
}

.hero__contenu { display: flex; flex-direction: column; gap: 3rem; }
.hero__texte { max-width: 660px; }

.hero__surtitre {
  display: inline-block; margin-bottom: 1.2rem; padding: .4rem .9rem; border-radius: 999px;
  background: rgba(234, 105, 20, .18); border: 1px solid rgba(234, 105, 20, .55);
  font-weight: 700; font-size: .82rem; letter-spacing: .1em; text-transform: uppercase; color: #ffd9bf;
}
h1 { color: #fff; font-weight: 800; font-size: clamp(2.1rem, 4.6vw, 3.5rem); line-height: 1.08; margin-bottom: 1.2rem; }
.hero__accent { color: var(--orange); }
.hero__chapo { font-size: clamp(1.02rem, 1.6vw, 1.18rem); line-height: 1.65; color: rgba(255, 255, 255, .88); margin-bottom: 2rem; max-width: 58ch; }


.hero__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.6rem; }
.hero__lien-entreprise { color: #fff; font-weight: 700; text-decoration: none; display: inline-flex; gap: .45rem; align-items: center; }
.hero__lien-entreprise i { transition: transform .15s ease; }
.hero__lien-entreprise:hover { color: #fff; text-decoration: underline; text-underline-offset: 4px; }
.hero__lien-entreprise:hover i { transform: translateX(4px); }

.hero__atouts { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: .75rem; }
.hero__atouts li {
  display: inline-flex; align-items: center; gap: .55rem; padding: .6rem 1rem; border-radius: 999px;
  background: rgba(255, 255, 255, .1); border: 1px solid rgba(255, 255, 255, .22);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); font-weight: 600; font-size: .92rem;
}
.hero__atouts i { color: var(--orange); }

</style>
