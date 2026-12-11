<script setup>
// =============================================================================
// Bandeau d'accueil (« hero »).
// - Le <h1> est unique sur la page : c'est le titre principal lu par Google.
// - L'image est l'élément le plus lourd visible au chargement (LCP) : chargée
//   en priorité, en WebP, avec plusieurs tailles (srcset) selon l'écran.
// - Le formulaire de recherche est un vrai <form method="get"> : il fonctionne
//   même sans JavaScript et envoie vers /candidats/?q=…#offres (liste filtrée)
// =============================================================================
import banniere640 from '../../assets/img/accueil/competences_banner_01-640.webp'
import banniere1280 from '../../assets/img/accueil/competences_banner_01-1280.webp'
import banniere1920 from '../../assets/img/accueil/competences_banner_01-1920.webp'

const atouts = [
  { icone: 'bi-geo-alt-fill', texte: 'Agence de proximité à Mayotte' },
  { icone: 'bi-lightning-charge-fill', texte: 'Réponse rapide aux entreprises' },
  { icone: 'bi-people-fill', texte: 'Suivi personnalisé des candidats' }
]
</script>

<template>
  <section class="hero" aria-labelledby="hero-titre">
    <picture class="hero__image">
      <img
        :src="banniere1280"
        :srcset="`${banniere640} 640w, ${banniere1280} 1280w, ${banniere1920} 1920w`"
        sizes="100vw"
        alt=""
        width="1920"
        height="1080"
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

        <form class="hero__recherche" action="/candidats/#offres" method="get" role="search">
          <label for="recherche-offre" class="visually-hidden">Rechercher une offre d'emploi</label>
          <i class="bi bi-search" aria-hidden="true"></i>
          <input id="recherche-offre" name="q" type="search" maxlength="80" placeholder="Métier, compétence… ex. maçon, livreur" autocomplete="off" />
          <button type="submit" class="btn btn-marque">Rechercher</button>
        </form>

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
.hero__image img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 60% center; z-index: -2; }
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

/* Barre de recherche en « pilule » */
.hero__recherche {
  display: flex; align-items: center; gap: .6rem; max-width: 560px;
  padding: .45rem .45rem .45rem 1.1rem; border-radius: 999px;
  background: #fff; box-shadow: var(--ombre-m);
}
.hero__recherche i { color: var(--turquoise-fonce); font-size: 1.1rem; }
.hero__recherche input { flex: 1; min-width: 0; border: 0; outline: 0; font-size: 1rem; color: var(--encre); background: transparent; padding-block: .5rem; }
.hero__recherche:focus-within { outline: 3px solid var(--orange); outline-offset: 3px; }
.hero__recherche .btn { box-shadow: none; }

.hero__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem 1.6rem; margin-top: 1.6rem; }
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

@media (max-width: 575.98px) {
  .hero__recherche { flex-wrap: wrap; border-radius: var(--rayon-l); padding: .7rem; }
  .hero__recherche input { flex-basis: calc(100% - 2rem); }
  .hero__recherche .btn { width: 100%; justify-content: center; }
}
</style>
