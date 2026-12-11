<script setup>
// =============================================================================
// Les quatre temps de la collaboration : reprise de BusinessSteps.vue (Eureka).
// Fond turquoise nuit, photo par étape, pastille orange numérotée à cheval sur
// la photo et trait pointillé vers l'étape suivante.
// =============================================================================
import { ETAPES_ENTREPRISE } from '../../config/entreprises.js'
import ImageAdaptee from '../commun/ImageAdaptee.vue'
</script>

<template>
  <section class="section collaboration" aria-labelledby="collaboration-titre">
    <div class="container">
      <div class="section-entete">
        <p class="collaboration__surtitre">Processus de collaboration</p>
        <h2 id="collaboration-titre">Comment se passe notre collaboration</h2>
        <p>Une méthode simple et rapide, avec un seul interlocuteur du premier appel au suivi de mission.</p>
      </div>

      <ol class="etapes">
        <li v-for="(e, i) in ETAPES_ENTREPRISE" :key="e.titre" class="etape">
          <ImageAdaptee
            class="etape__image"
            :nom="e.image"
            :alt="e.alt"
            sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 25vw"
          />
          <!-- Pastille numérotée à cheval sur la photo, prolongée par un trait vers l'étape suivante -->
          <div class="etape__repere" aria-hidden="true"><span>{{ i + 1 }}</span></div>
          <h3>{{ e.titre }}</h3>
          <p>{{ e.texte }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.collaboration { background: var(--turquoise-nuit); color: #cfe3e4; }
.collaboration h2, .collaboration h3 { color: #fff; }
.collaboration .section-entete p { color: #cfe3e4; }
.collaboration__surtitre {
  display: inline-flex; align-items: center; gap: .6rem;
  font-family: var(--police-titres); font-weight: 700; font-size: .85rem;
  letter-spacing: .12em; text-transform: uppercase; color: #ffc49b !important;
  margin-bottom: .9rem !important;
}
.collaboration__surtitre::before { content: ''; width: 28px; height: 4px; border-radius: 4px; background: var(--orange); }

.etapes {
  --ecart: clamp(20px, 2.6vw, 32px);
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--ecart);
}
.etape__image :deep(img) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 56px;
}

.etape__repere {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: -24px;
  padding-left: 18px;
}
.etape__repere span {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 4px solid var(--turquoise-nuit);
  border-radius: 50%;
  background: var(--orange);
  color: #fff;
  font-family: var(--police-titres);
  font-weight: 800;
  font-size: 1.2rem;
}
/* Le trait pointillé part de la pastille et va jusqu'à la colonne suivante (sous la photo) */
.etape:not(:last-child) .etape__repere::after {
  content: '';
  flex: 1;
  height: 2px;
  margin-top: 24px;
  margin-right: calc(-1 * var(--ecart));
  background: repeating-linear-gradient(to right, var(--turquoise) 0 8px, transparent 8px 14px);
}
.etape h3 { margin: 12px 0 0; font-size: 1.2rem; font-weight: 700; }
.etape p { margin: 8px 0 0; }

@media (max-width: 1000px) {
  .etapes { grid-template-columns: 1fr 1fr; row-gap: 44px; }
  .etape .etape__repere::after { display: none; }
}
@media (max-width: 600px) {
  .etapes { grid-template-columns: 1fr; }
}
</style>
