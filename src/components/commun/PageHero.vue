<script setup>
// =============================================================================
// Haut des pages intérieures (Candidats, plus tard Entreprises) : fond sombre,
// sur-titre orange, grand titre, chapeau, puis le contenu propre à la page
// (boutons, repères) dans le slot. Repris de PageHero.vue (Eureka preprod),
// aux couleurs d'ALOMAYJOB Compétences : turquoise nuit + rond orange.
// =============================================================================
import ImageAdaptee from './ImageAdaptee.vue'

defineProps({
  surtitre: { type: String, required: true },
  titre: { type: String, required: true },
  chapeau: { type: String, required: true },
  image: { type: String, required: true },
  alt: { type: String, required: true },
  // Largeurs disponibles de la photo (fichiers public/img/photos/{image}-{largeur}.webp|jpg)
  largeurs: { type: Array, default: () => [640, 960, 1280] }
})
</script>

<template>
  <section class="hero" aria-labelledby="hero-titre">
    <div class="container hero__grille">
      <div class="hero__texte">
        <p class="hero__surtitre">{{ surtitre }}</p>
        <h1 id="hero-titre">{{ titre }}</h1>
        <p class="hero__chapeau">{{ chapeau }}</p>
        <slot />
      </div>

      <ImageAdaptee class="hero__visuel" :nom="image" :alt="alt" :largeurs="largeurs" sizes="(max-width: 900px) 100vw, 45vw" prioritaire />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--turquoise-nuit);
  color: #fff;
  padding-block: clamp(40px, 6vw, 80px) clamp(48px, 7vw, 96px);
}
/* Halo turquoise discret derrière le texte, en écho au logo */
.hero::before {
  content: '';
  position: absolute;
  z-index: -1;
  top: -180px;
  left: -160px;
  width: 520px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(31, 161, 168, .35), transparent 70%);
}
.hero__grille {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
}
.hero__texte { max-width: 620px; }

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

.hero h1 {
  color: #fff;
  font-size: clamp(2.1rem, 4.6vw, 3.4rem);
  font-weight: 800;
  line-height: 1.08;
}
.hero__chapeau {
  margin-top: 22px;
  max-width: 50ch;
  font-size: clamp(1.05rem, 1.6vw, 1.2rem);
  color: #cfe3e4;
}

/* Découpe organique de la photo, avec un rond orange en écho au logo */
.hero__visuel { position: relative; }
.hero__visuel::before {
  content: '';
  position: absolute;
  right: -28px;
  bottom: -28px;
  width: 45%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--orange);
}
.hero__visuel :deep(img) {
  position: relative;
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 5 / 4;
  object-fit: cover;
  border-radius: var(--rayon-l) 140px var(--rayon-l) var(--rayon-l);
  box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.6);
}

@media (max-width: 900px) {
  .hero__grille { grid-template-columns: 1fr; }
  .hero__visuel { max-width: 560px; margin-right: 20px; }
}
</style>
