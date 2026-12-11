<script setup>
// =============================================================================
// Mise en page commune aux pages légales (mentions légales, confidentialité) :
// bandeau sombre avec le titre, sommaire à gauche (reste visible au défilement
// sur grand écran), texte à droite dans une carte blanche, lien vers l'autre
// page légale en bas.
// =============================================================================
import { RouterLink } from 'vue-router'
import { MISE_A_JOUR } from '../../config/legal.js'

defineProps({
  titre: { type: String, required: true },
  chapeau: { type: String, required: true },
  // Sommaire : [{ id, titre }] ; chaque id correspond à une <section> du slot
  sommaire: { type: Array, default: () => [] },
  autre: { type: Object, required: true } // { to, libelle }
})
</script>

<template>
  <section class="tete" aria-labelledby="legal-titre">
    <div class="container">
      <p class="tete__surtitre">Informations légales</p>
      <h1 id="legal-titre">{{ titre }}</h1>
      <p class="tete__chapeau">{{ chapeau }}</p>
      <p class="tete__date">Dernière mise à jour : {{ MISE_A_JOUR }}</p>
    </div>
  </section>

  <section class="section corps-section">
    <div class="container corps">
      <nav class="sommaire" aria-label="Sommaire">
        <p class="sommaire__titre">Sommaire</p>
        <ol>
          <li v-for="s in sommaire" :key="s.id"><a :href="`#${s.id}`">{{ s.titre }}</a></li>
        </ol>
        <RouterLink class="sommaire__autre" :to="autre.to">
          {{ autre.libelle }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </RouterLink>
      </nav>

      <article class="texte">
        <slot />
      </article>
    </div>
  </section>
</template>

<style scoped>
.tete {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--turquoise-nuit);
  color: #cfe3e4;
  padding-block: clamp(40px, 6vw, 72px);
}
.tete::after {
  content: '';
  position: absolute;
  z-index: -1;
  right: -120px;
  top: -160px;
  width: 380px;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 48px solid rgba(234, 105, 20, .16);
}
.tete__surtitre {
  display: inline-flex; align-items: center; gap: 10px; margin-bottom: 16px;
  font-family: var(--police-titres); font-weight: 700; font-size: .85rem;
  letter-spacing: .12em; text-transform: uppercase; color: #ffc49b;
}
.tete__surtitre::before { content: ''; width: 28px; height: 4px; border-radius: 4px; background: var(--orange); }
.tete h1 { color: #fff; font-size: clamp(2rem, 4.4vw, 3.2rem); font-weight: 800; }
.tete__chapeau { margin: 16px 0 0; max-width: 60ch; font-size: 1.1rem; }
.tete__date { margin: 12px 0 0; font-size: .92rem; color: #a9c7c9; }

.corps-section { background: var(--sable); }
.corps { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); align-items: start; }

.sommaire {
  position: sticky;
  top: calc(var(--hauteur-entete) + 24px);
  padding: 22px;
  border-radius: var(--rayon-l);
  background: #fff;
  border: 1px solid #e3eeee;
}
.sommaire__titre { margin: 0 0 10px; font-family: var(--police-titres); font-weight: 700; color: var(--turquoise-nuit); }
.sommaire ol { margin: 0; padding-left: 1.2rem; display: grid; gap: 6px; font-size: .95rem; }
.sommaire a { color: var(--texte); text-decoration: none; }
.sommaire a:hover { color: var(--turquoise-fonce); text-decoration: underline; }
.sommaire__autre {
  display: inline-flex !important; align-items: center; gap: 6px; margin-top: 18px; padding-top: 14px;
  border-top: 1px solid #e3eeee; width: 100%;
  font-family: var(--police-titres); font-weight: 700; color: var(--turquoise-fonce) !important;
}

.texte {
  padding: clamp(22px, 3.6vw, 44px);
  border-radius: var(--rayon-l);
  background: #fff;
  border: 1px solid #e3eeee;
  max-width: 820px;
}
.texte :deep(section) { scroll-margin-top: calc(var(--hauteur-entete) + 16px); }
.texte :deep(section + section) { margin-top: 32px; padding-top: 28px; border-top: 1px solid #edf3f3; }
.texte :deep(h2) { font-size: 1.35rem; font-weight: 700; margin-bottom: 12px; }
.texte :deep(h2)::before { content: ''; display: block; width: 28px; height: 4px; margin-bottom: 10px; border-radius: 4px; background: var(--orange); }
.texte :deep(p), .texte :deep(li) { line-height: 1.7; }
.texte :deep(ul) { padding-left: 1.2rem; }
.texte :deep(dl) { display: grid; grid-template-columns: max-content 1fr; gap: 6px 18px; margin: 0; }
.texte :deep(dt) { font-weight: 600; color: var(--turquoise-nuit); }
.texte :deep(dd) { margin: 0; }
/* Information encore manquante : bien visible */
.texte :deep(.a-completer) { padding: 1px 8px; border-radius: 6px; background: var(--orange-pale); color: var(--orange-bouton-survol); font-weight: 700; }

@media (max-width: 900px) {
  .corps { grid-template-columns: 1fr; }
  .sommaire { position: static; }
}
@media (max-width: 520px) {
  .texte :deep(dl) { grid-template-columns: 1fr; }
  .texte :deep(dd) { margin-bottom: 8px; }
}
</style>
