<script setup>
// =============================================================================
// Visuel d'une offre : l'icône de son secteur en grand, sur un fond à la
// couleur du secteur (turquoise ou orange), avec des cercles décoratifs.
// Partagé par les cartes de la liste d'offres et par la section « Postuler à
// cette offre », pour que l'offre garde le même visuel d'un écran à l'autre.
// Purement décoratif (aria-hidden) : aucune image à télécharger.
// Il remplit son parent (position absolue) : le parent fixe la taille.
// =============================================================================
import { computed } from 'vue'
import { secteurDe } from '../../utils/secteurs.js'

const props = defineProps({ domaine: { type: String, default: '' } })
const secteur = computed(() => secteurDe(props.domaine))
</script>

<template>
  <div class="visuel-secteur" :class="`visuel-secteur--${secteur.teinte}`" aria-hidden="true">
    <span><i class="bi" :class="secteur.icone"></i></span>
  </div>
</template>

<style scoped>
.visuel-secteur {
  --couleur: var(--turquoise);
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 85% 20%, color-mix(in srgb, var(--couleur) 22%, transparent) 0 18%, transparent 18.5%),
    radial-gradient(circle at 12% 90%, color-mix(in srgb, var(--couleur) 14%, transparent) 0 26%, transparent 26.5%),
    color-mix(in srgb, var(--couleur) 12%, #fff);
}
.visuel-secteur--orange { --couleur: var(--orange); }
.visuel-secteur span {
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 26px 26px 26px 8px;
  background: var(--couleur);
  color: #fff;
  font-size: 40px;
  box-shadow: 0 16px 30px -14px color-mix(in srgb, var(--couleur) 80%, #000);
  transition: transform .4s cubic-bezier(.2, .7, .2, 1);
}
</style>
