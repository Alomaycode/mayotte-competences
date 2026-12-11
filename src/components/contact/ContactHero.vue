<script setup>
// =============================================================================
// Haut de la page Contact : reprise de ContactHero.vue (Eureka preprod).
// Les trois façons de nous joindre, en grandes cartes qui « débordent » du
// fond sombre sur la section suivante. Carte téléphone en orange (au lieu du
// jaune d'Eureka), anneau orange en écho au logo.
// =============================================================================
import { SITE } from '../../config/site.js'
</script>

<template>
  <section class="hero" aria-labelledby="hero-titre">
    <div class="container">
      <div class="hero__texte">
        <p class="hero__surtitre">Contact</p>
        <h1 id="hero-titre">Parlons de votre besoin</h1>
        <p class="hero__chapeau">
          Une question, une recherche d'emploi ou un besoin de personnel ? L'équipe d'ALOMAYJOB Compétences vous répond
          par téléphone, par e-mail ou à l'agence.
        </p>
      </div>

      <ul class="canaux">
        <li class="canal canal--orange">
          <span class="canal__icone" aria-hidden="true"><i class="bi bi-telephone"></i></span>
          <h2 class="canal__titre">Appelez-nous</h2>
          <a class="canal__lien canal__lien--grand" :href="`tel:${SITE.contact.telephoneE164}`">{{ SITE.contact.telephone }}</a>
          <p class="canal__aide">Le plus rapide pour un besoin urgent</p>
        </li>
        <li class="canal">
          <span class="canal__icone" aria-hidden="true"><i class="bi bi-envelope"></i></span>
          <h2 class="canal__titre">Écrivez-nous</h2>
          <a class="canal__lien" :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a>
          <p class="canal__aide">Ou utilisez le formulaire ci-dessous</p>
        </li>
        <li class="canal">
          <span class="canal__icone" aria-hidden="true"><i class="bi bi-clock"></i></span>
          <h2 class="canal__titre">Horaires de l'agence</h2>
          <dl class="horaires">
            <template v-for="h in SITE.horaires" :key="h.jours">
              <dt>{{ h.jours }}</dt>
              <dd>{{ h.heures }}</dd>
            </template>
          </dl>
          <a class="canal__aide canal__adresse" href="#trouver">
            <i class="bi bi-geo-alt" aria-hidden="true"></i> {{ SITE.adresse.batiment }}, {{ SITE.adresse.quartier }}
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --debord: clamp(64px, 9vw, 112px);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--turquoise-nuit);
  color: #fff;
  padding-top: clamp(40px, 6vw, 80px);
}
/* Grand anneau orange discret en haut à droite, en écho au logo */
.hero::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: -140px;
  right: -120px;
  width: min(520px, 70vw);
  aspect-ratio: 1;
  border-radius: 50%;
  border: 56px solid rgba(234, 105, 20, 0.16);
}
/* Le bas des cartes se pose sur le fond clair de la section suivante : elles semblent déborder */
.hero::after {
  content: '';
  position: absolute;
  z-index: -1;
  inset: auto 0 0 0;
  height: var(--debord);
  background: var(--sable);
}

.hero__texte { max-width: 760px; }
.hero__surtitre {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: .85rem;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #ffc49b;
}
.hero__surtitre::before { content: ''; width: 28px; height: 4px; border-radius: 4px; background: var(--orange); }
.hero h1 { color: #fff; font-size: clamp(2.1rem, 4.6vw, 3.4rem); font-weight: 800; }
.hero__chapeau { margin: 22px 0 0; max-width: 56ch; font-size: clamp(1.05rem, 1.6vw, 1.2rem); color: #cfe3e4; }

.canaux {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: 1.15fr 1fr 1fr;
  gap: clamp(16px, 2.4vw, 24px);
  margin: clamp(40px, 5vw, 64px) 0 0;
}
.canal {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: clamp(22px, 2.6vw, 30px);
  border-radius: var(--rayon-l);
  background: #fff;
  color: var(--texte-doux);
  box-shadow: 0 26px 50px -30px rgba(11, 59, 64, 0.55);
}
/* Orange foncé : texte blanc lisible (contraste AA) */
.canal--orange { background: var(--orange-bouton); color: #ffe6d6; border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 72px; }
.canal__icone {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  margin-bottom: 12px;
  border-radius: 16px 16px 16px 4px;
  background: var(--turquoise-nuit);
  color: #ffc49b;
  font-size: 1.4rem;
}
.canal--orange .canal__icone { background: #fff; color: var(--orange-bouton); }
.canal__titre { margin: 0; font-size: 1.05rem; font-weight: 700; color: var(--texte-doux); }
.canal--orange .canal__titre { color: #fff; }

/* Même repère que le menu : petit trait sous le lien, qui s'allonge au survol */
.canal__lien {
  padding-bottom: 6px;
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: 1.15rem;
  color: var(--turquoise-nuit);
  text-decoration: none;
  overflow-wrap: anywhere;
  background: linear-gradient(var(--orange), var(--orange)) left bottom / 28px 3px no-repeat;
  transition: background-size .25s ease;
}
.canal__lien:hover, .canal__lien:focus-visible { background-size: 100% 3px; }
.canal__lien--grand { font-size: clamp(1.5rem, 2.6vw, 2rem); font-weight: 800; white-space: nowrap; }
.canal--orange .canal__lien { color: #fff; background-image: linear-gradient(#fff, #fff); }
.canal--orange :focus-visible { outline-color: #fff; }

.canal__aide { display: flex; align-items: center; gap: 6px; margin: auto 0 0; padding-top: 10px; font-size: 0.93rem; }
.canal__adresse { color: var(--turquoise-fonce); font-weight: 600; text-decoration: none; }
.canal__adresse:hover { text-decoration: underline; text-underline-offset: 0.18em; }

.horaires { display: grid; gap: 2px; margin: 0; }
.horaires dt { font-size: 0.93rem; font-weight: 400; }
.horaires dd { margin: 0 0 6px; font-family: var(--police-titres); font-weight: 700; color: var(--turquoise-nuit); }

@media (max-width: 900px) {
  .canaux { grid-template-columns: 1fr 1fr; }
  .canal--orange { grid-column: 1 / -1; }
}
@media (max-width: 560px) {
  .canaux { grid-template-columns: 1fr; }
}
</style>
