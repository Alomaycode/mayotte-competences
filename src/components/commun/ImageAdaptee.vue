<script setup>
// =============================================================================
// Photo déclinée en plusieurs largeurs (WebP + JPG de secours) :
// public/img/photos/{nom}-{largeur}.webp|jpg. Le navigateur choisit la plus
// légère qui convient à l'écran (srcset + sizes). Repris d'AppPicture (Eureka).
// =============================================================================
const props = defineProps({
  nom: { type: String, required: true },
  alt: { type: String, required: true },
  largeurs: { type: Array, default: () => [640, 960, 1280] },
  sizes: { type: String, default: '100vw' },
  width: { type: Number, default: 640 },
  height: { type: Number, default: 480 },
  // true : image visible dès l'ouverture (haut de page) → chargée en priorité
  prioritaire: { type: Boolean, default: false }
})

const srcset = (ext) => props.largeurs.map((l) => `/img/photos/${props.nom}-${l}.${ext} ${l}w`).join(', ')
</script>

<template>
  <picture>
    <source type="image/webp" :srcset="srcset('webp')" :sizes="sizes" />
    <source type="image/jpeg" :srcset="srcset('jpg')" :sizes="sizes" />
    <img
      :src="`/img/photos/${nom}-${largeurs[0]}.jpg`"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="prioritaire ? 'eager' : 'lazy'"
      :fetchpriority="prioritaire ? 'high' : undefined"
      decoding="async"
    />
  </picture>
</template>
