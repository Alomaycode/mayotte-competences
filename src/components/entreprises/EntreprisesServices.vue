<script setup>
// =============================================================================
// Services aux entreprises : reprise de BusinessServices.vue (Eureka preprod).
// Le titre reste visible (sticky) pendant qu'on parcourt les six services ;
// une carte sur deux est décalée pour une lecture en quinconce.
// =============================================================================
import { SERVICES } from '../../config/entreprises.js'
</script>

<template>
  <section id="services" class="section services" aria-labelledby="services-titre">
    <div class="container services__grille">
      <div class="services__tete section-entete m-0">
        <p class="surtitre">Nos services</p>
        <h2 id="services-titre">Nos services pour les entreprises</h2>
        <p>
          Des solutions RH souples, pensées pour le tissu économique mahorais : du renfort d'une journée au
          recrutement durable.
        </p>
        <a class="btn btn-contour" href="#demande">Exprimer un besoin</a>
      </div>

      <ul class="liste">
        <li v-for="(s, i) in SERVICES" :key="s.titre" class="service" :class="{ 'service--orange': i % 3 === 1 }">
          <span class="service__icone" aria-hidden="true"><i class="bi" :class="s.icone"></i></span>
          <p class="service__etiquette">{{ s.etiquette }}</p>
          <h3>{{ s.titre }}</h3>
          <p class="service__texte">{{ s.texte }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.services__grille {
  display: grid;
  grid-template-columns: 0.75fr 1.25fr;
  gap: clamp(32px, 5vw, 72px);
  align-items: start;
}
.services__tete { position: sticky; top: calc(var(--hauteur-entete) + 32px); }
.services__tete .btn { margin-top: 28px; }

.liste { list-style: none; margin: 0; padding: 0 0 32px; display: grid; grid-template-columns: 1fr 1fr; gap: clamp(16px, 2.4vw, 24px); }
.service {
  --couleur: var(--turquoise-fonce);
  padding: 26px;
  border-radius: var(--rayon-l);
  background: var(--sable);
  border: 1px solid #e3eeee;
  transition: background-color .2s ease, transform .2s ease;
}
.service--orange { --couleur: var(--orange-bouton); }
.service:hover { background: var(--turquoise-pale); transform: translateY(-3px); }
/* Une carte sur deux décalée vers le bas : la grille respire et se lit en quinconce */
.liste li:nth-child(even) { translate: 0 32px; }

.service__icone {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 16px 16px 16px 4px;
  background: var(--turquoise-nuit);
  color: #ffc49b;
  font-size: 1.5rem;
}
.service--orange .service__icone { background: var(--orange); color: #fff; }
.service__etiquette {
  margin: 20px 0 0;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--couleur);
}
.service h3 { margin: 6px 0 0; font-size: 1.25rem; font-weight: 700; }
.service__texte { margin: 10px 0 0; color: var(--texte-doux); }

@media (max-width: 960px) {
  .services__grille { grid-template-columns: 1fr; }
  .services__tete { position: static; }
}
@media (max-width: 600px) {
  .liste { grid-template-columns: 1fr; padding-bottom: 0; }
  .liste li:nth-child(even) { translate: none; }
}
</style>
