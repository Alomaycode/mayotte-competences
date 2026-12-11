<script setup>
// =============================================================================
// « Nous trouver » : adresse, horaires et carte. Reprise de ContactMap.vue
// (Eureka preprod).
//
// RGPD : la carte Google n'est chargée qu'à la demande. Tant que le visiteur
// ne clique pas, aucune requête n'est envoyée à Google et aucun cookie n'est
// déposé : pas besoin de bandeau de consentement.
// =============================================================================
import { ref } from 'vue'
import { SITE } from '../../config/site.js'

const afficherCarte = ref(false)
</script>

<template>
  <section id="trouver" class="section trouver" aria-labelledby="trouver-titre">
    <div class="container trouver__grille">
      <div class="trouver__texte">
        <p class="surtitre">Agence</p>
        <h2 id="trouver-titre">Nous trouver</h2>
        <p class="trouver__chapeau">Venez nous rencontrer à l'agence aux horaires d'ouverture.</p>

        <address class="adresse">
          <span class="adresse__icone" aria-hidden="true"><i class="bi bi-geo-alt"></i></span>
          <span>
            <strong>{{ SITE.nom }}</strong><br />
            {{ SITE.adresse.batiment }}<br />
            {{ SITE.adresse.quartier }}, {{ SITE.adresse.codePostal }} {{ SITE.adresse.ville }}<br />
            {{ SITE.adresse.region }}
          </span>
        </address>

        <dl class="horaires">
          <div v-for="h in SITE.horaires" :key="h.jours">
            <dt>{{ h.jours }}</dt>
            <dd>{{ h.heures }}</dd>
          </div>
        </dl>

        <div class="trouver__actions">
          <a class="btn btn-marque" :href="SITE.cartes.itineraire" target="_blank" rel="noopener">
            Itinéraire <i class="bi bi-arrow-right" aria-hidden="true"></i>
            <span class="visually-hidden">(ouvre Google Maps dans un nouvel onglet)</span>
          </a>
          <a class="lien-carte" :href="SITE.cartes.lien" target="_blank" rel="noopener">
            Ouvrir dans Google Maps<span class="visually-hidden"> (nouvel onglet)</span>
          </a>
        </div>
      </div>

      <div class="carte">
        <iframe
          v-if="afficherCarte"
          :src="SITE.cartes.integree"
          :title="`Carte : ${SITE.nom}, ${SITE.adresse.batiment}, ${SITE.adresse.quartier}`"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          allowfullscreen
        ></iframe>
        <!-- Aperçu dessiné en CSS, sans appel à Google : rues stylisées et repère orange -->
        <div v-else class="apercu">
          <span class="apercu__repere" aria-hidden="true"><i class="bi bi-geo-alt-fill"></i></span>
          <p class="apercu__lieu">{{ SITE.adresse.batiment }} · {{ SITE.adresse.quartier }}</p>
          <button type="button" class="btn btn-contour apercu__bouton" @click="afficherCarte = true">Afficher la carte</button>
          <p class="apercu__note">La carte est fournie par Google, qui peut déposer des cookies.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.trouver__grille {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
}
.trouver h2 { font-size: clamp(1.8rem, 3.4vw, 2.6rem); font-weight: 800; }
.trouver__chapeau { margin: 12px 0 0; font-size: 1.08rem; color: var(--texte-doux); }

.adresse {
  display: flex;
  gap: 16px;
  margin: 28px 0 0;
  font-style: normal;
  font-size: 1.1rem;
  line-height: 1.5;
  color: var(--encre);
}
.adresse strong { font-family: var(--police-titres); color: var(--turquoise-nuit); }
.adresse__icone {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  border-radius: 16px 16px 16px 4px;
  background: var(--turquoise-nuit);
  color: #ffc49b;
  font-size: 1.4rem;
}

.horaires { display: grid; gap: 10px; margin: 24px 0 0; padding: 18px 0 0 66px; border-top: 1px solid var(--trait); }
.horaires dt { font-size: 0.93rem; font-weight: 400; color: var(--texte-doux); }
.horaires dd { margin: 0; font-family: var(--police-titres); font-weight: 700; color: var(--turquoise-nuit); }

.trouver__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 32px; }
.lien-carte {
  padding-bottom: 5px;
  font-family: var(--police-titres);
  font-weight: 700;
  color: var(--turquoise-fonce);
  text-decoration: none;
  background: linear-gradient(var(--orange), var(--orange)) left bottom / 28px 3px no-repeat;
  transition: background-size .25s ease;
}
.lien-carte:hover, .lien-carte:focus-visible { background-size: 100% 3px; }

/* Cadre de la carte : même découpe arrondie que les photos du site */
.carte {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: var(--rayon-l) 120px var(--rayon-l) var(--rayon-l);
  background: var(--turquoise-pale);
  box-shadow: 0 30px 60px -36px rgba(11, 59, 64, 0.45);
}
.carte iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }

.apercu {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  /* Rues stylisées : quelques grandes voies en biais et un quadrillage léger */
  background:
    linear-gradient(28deg, transparent 47%, #fff 47%, #fff 50%, transparent 50%),
    linear-gradient(-62deg, transparent 58%, #fff 58%, #fff 60%, transparent 60%),
    linear-gradient(95deg, transparent 22%, rgba(255, 255, 255, 0.8) 22%, rgba(255, 255, 255, 0.8) 23.5%, transparent 23.5%),
    repeating-linear-gradient(0deg, transparent 0 46px, rgba(31, 161, 168, 0.1) 46px 48px),
    repeating-linear-gradient(90deg, transparent 0 46px, rgba(31, 161, 168, 0.1) 46px 48px),
    var(--turquoise-pale);
}
.apercu__repere {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50% 50% 50% 6px;
  transform: rotate(-45deg);
  background: var(--orange);
  color: #fff;
  font-size: 1.7rem;
  box-shadow: 0 14px 26px -10px rgba(11, 59, 64, 0.5);
}
.apercu__repere i { transform: rotate(45deg); }
.apercu__lieu {
  margin: 6px 0 0;
  padding: 6px 14px;
  border-radius: 999px;
  background: #fff;
  font-family: var(--police-titres);
  font-weight: 700;
  color: var(--turquoise-nuit);
}
.apercu__bouton { background: #fff; }
.apercu__note { margin: 0; max-width: 32ch; font-size: 0.85rem; color: var(--texte-doux); }

@media (max-width: 900px) {
  .trouver__grille { grid-template-columns: 1fr; }
}
@media (max-width: 520px) {
  .carte { aspect-ratio: 1; border-radius: var(--rayon-l) 72px var(--rayon-l) var(--rayon-l); }
  .horaires { padding-left: 0; }
}
</style>
