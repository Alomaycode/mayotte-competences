<script setup>
// =============================================================================
// Bande d'appel au contact, en bas des pages intérieures.
// Reprise de ContactBand.vue (Eureka preprod) : fond orange (au lieu du jaune
// d'Eureka), texte turquoise nuit.
// =============================================================================
import { RouterLink } from 'vue-router'
import { SITE } from '../../config/site.js'
</script>

<template>
  <section class="bande" aria-labelledby="contact-titre">
    <div class="container bande__grille">
      <div>
        <h2 id="contact-titre">Une question, un besoin de personnel, un projet ?</h2>
        <p class="bande__texte">Écrivez-nous ou appelez-nous : notre équipe vous répond rapidement.</p>
      </div>
      <div class="bande__actions">
        <RouterLink class="btn btn-clair" to="/contact">Nous écrire</RouterLink>
        <a class="bande__tel" :href="`tel:${SITE.contact.telephoneE164}`">
          <i class="bi bi-telephone" aria-hidden="true"></i> {{ SITE.contact.telephone }}
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bande {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  /* Orange foncé : texte blanc lisible (contraste AA) */
  background: var(--orange-bouton);
  color: #fff;
  padding-block: clamp(40px, 6vw, 72px);
}
.bande::after {
  content: '';
  position: absolute;
  z-index: -1;
  right: -80px;
  top: -120px;
  width: 320px;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 40px solid rgba(255, 255, 255, .12);
}
.bande__grille {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
}
.bande h2 { max-width: 22ch; color: #fff; font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 800; }
.bande__texte { margin: 12px 0 0; font-size: 1.12rem; color: #ffe6d6; max-width: 44ch; }
.bande__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 24px; }
.bande__tel {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--police-titres);
  font-weight: 800;
  font-size: clamp(1.3rem, 2.4vw, 1.7rem);
  color: #fff;
  text-decoration: none;
  white-space: nowrap;
}
.bande__tel:hover { text-decoration: underline; text-decoration-thickness: 3px; }
.bande :focus-visible { outline-color: #fff; }
</style>
