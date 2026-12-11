<script setup>
// =============================================================================
// Lecture d'une actualité dans un panneau (repris de NewsDrawer.vue d'Eureka) :
// il glisse depuis la droite sur ordinateur, depuis le bas sur mobile.
// Élément natif <dialog> : focus piégé, touche Échap et fond gérés par le
// navigateur. La page dédiée reste disponible (lien en bas du panneau).
// =============================================================================
import { ref, computed, watch, nextTick } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({ actualite: { type: Object, default: null } })
const emit = defineEmits(['fermer'])

const dialogue = ref(null)
const affichee = ref(0) // index de la photo affichée en grand

const images = computed(() => props.actualite?.images ?? [])

watch(
  () => props.actualite,
  async (actualite) => {
    affichee.value = 0
    await nextTick()
    const el = dialogue.value
    if (!el) return
    if (actualite && !el.open) {
      el.showModal()
      el.scrollTop = 0
      document.documentElement.style.overflow = 'hidden' // la page derrière ne défile plus
    } else if (!actualite && el.open) {
      el.close()
    }
  }
)

// Fermeture (bouton, Échap ou clic sur le fond) : la page peut de nouveau défiler
function surFermeture() {
  document.documentElement.style.overflow = ''
  emit('fermer')
}

function surFond(event) {
  if (event.target === dialogue.value) dialogue.value?.close()
}

// Flèches gauche / droite : photo précédente ou suivante
function surTouche(event) {
  const n = images.value.length
  if (n < 2) return
  if (event.key === 'ArrowRight') affichee.value = (affichee.value + 1) % n
  else if (event.key === 'ArrowLeft') affichee.value = (affichee.value - 1 + n) % n
}
</script>

<template>
  <dialog ref="dialogue" class="tiroir" aria-labelledby="tiroir-titre" @close="surFermeture" @click="surFond" @keydown="surTouche">
    <article v-if="actualite" class="tiroir__contenu">
      <header class="tiroir__barre">
        <span class="tiroir__etiquette"><i class="bi bi-newspaper" aria-hidden="true"></i> {{ actualite.estDuSite ? 'Actualité ALOMAYJOB Compétences' : actualite.source }}</span>
        <button type="button" class="tiroir__fermer" @click="dialogue?.close()">
          <i class="bi bi-x-lg" aria-hidden="true"></i>
          <span class="visually-hidden">Fermer l'actualité</span>
        </button>
      </header>

      <figure v-if="images.length" class="tiroir__media">
        <img :key="affichee" :src="images[affichee].url" :alt="images[affichee].alt" />
        <figcaption>
          <span>{{ images[affichee].alt }}</span>
          <span v-if="images.length > 1" class="tiroir__compteur">{{ affichee + 1 }} / {{ images.length }}</span>
        </figcaption>
      </figure>

      <ul v-if="images.length > 1" class="tiroir__vignettes" aria-label="Photos de l'actualité">
        <li v-for="(img, i) in images" :key="img.url">
          <button type="button" :class="{ actif: i === affichee }" :aria-pressed="i === affichee" @click="affichee = i">
            <img :src="img.url" alt="" loading="lazy" />
            <span class="visually-hidden">Afficher la photo {{ i + 1 }} : {{ img.alt }}</span>
          </button>
        </li>
      </ul>

      <div class="tiroir__corps">
        <time v-if="actualite.date" class="tiroir__date" :datetime="actualite.date">
          <i class="bi bi-calendar3" aria-hidden="true"></i> {{ actualite.dateLibelle }}
        </time>
        <h2 id="tiroir-titre">{{ actualite.titre }}</h2>
        <div class="tiroir__texte">
          <template v-for="(bloc, i) in actualite.blocs" :key="i">
            <ul v-if="bloc.type === 'ul'">
              <li v-for="ligne in bloc.elements" :key="ligne">{{ ligne }}</li>
            </ul>
            <h3 v-else-if="bloc.type === 'h'">{{ bloc.texte }}</h3>
            <p v-else :class="{ chapo: i === 0 }">{{ bloc.texte }}</p>
          </template>
        </div>
        <RouterLink v-if="actualite.pageGeneree !== false" :to="actualite.chemin" class="tiroir__page">Ouvrir la page de l'actualité</RouterLink>
      </div>
    </article>
  </dialog>
</template>

<style scoped>
.tiroir {
  position: fixed; inset: 0 0 0 auto;
  width: min(680px, 100vw); height: 100dvh; max-width: none; max-height: none;
  margin: 0; padding: 0; overflow-y: auto; overscroll-behavior: contain;
  border: 0; background: #fff; color: var(--encre);
  box-shadow: 0 24px 60px -20px rgba(11, 59, 64, .45);
}
.tiroir::backdrop { background: rgba(11, 59, 64, .55); backdrop-filter: blur(3px); }
.tiroir[open] { animation: entree .4s ease; }
.tiroir[open]::backdrop { animation: fondu .4s ease; }
@keyframes entree { from { opacity: 0; transform: translateX(40px); } }
@keyframes montee { from { opacity: 0; transform: translateY(60px); } }
@keyframes fondu { from { opacity: 0; } }

.tiroir__barre {
  position: sticky; top: 0; z-index: 2;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 12px 18px 12px 28px;
  border-top: 4px solid var(--orange); border-bottom: 1px solid var(--bordure);
  background: rgba(255, 255, 255, .92); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
}
.tiroir__etiquette { display: inline-flex; align-items: center; gap: 8px; color: var(--turquoise-nuit); font-size: .88rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.tiroir__fermer {
  display: grid; place-items: center; width: 44px; height: 44px; padding: 0;
  border: 1px solid var(--bordure); border-radius: 50%; background: #fff; color: var(--turquoise-nuit);
  cursor: pointer; transition: background-color .2s ease, transform .2s ease;
}
.tiroir__fermer:hover { background: var(--orange-pale); transform: rotate(90deg); }

.tiroir__media { margin: 0; }
.tiroir__media img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: var(--turquoise-pale); animation: fondu .35s ease; }
.tiroir__media figcaption { display: flex; justify-content: space-between; gap: 16px; padding: 10px clamp(20px, 5vw, 44px) 0; color: var(--texte-doux); font-size: .88rem; }
.tiroir__compteur { flex: none; font-weight: 700; }

.tiroir__vignettes { display: flex; gap: 8px; margin: 0; padding: 12px clamp(20px, 5vw, 44px) 0; overflow-x: auto; list-style: none; }
.tiroir__vignettes button {
  display: block; width: 84px; padding: 0; overflow: hidden; aspect-ratio: 4 / 3;
  border: 2px solid transparent; border-radius: 10px; background: var(--turquoise-pale);
  cursor: pointer; opacity: .6; transition: opacity .2s ease, border-color .2s ease;
}
.tiroir__vignettes button:hover, .tiroir__vignettes button.actif { opacity: 1; }
.tiroir__vignettes button.actif { border-color: var(--orange); }
.tiroir__vignettes img { width: 100%; height: 100%; object-fit: cover; }

.tiroir__corps { padding: clamp(20px, 4vw, 32px) clamp(20px, 5vw, 44px) 56px; }
.tiroir__date { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 12px; color: var(--orange-bouton); font-size: .95rem; font-weight: 700; }
.tiroir h2 { font-weight: 700; margin-bottom: 18px; font-size: clamp(1.5rem, 1.2rem + 1.2vw, 2.1rem); line-height: 1.2; overflow-wrap: anywhere; }
.tiroir__texte { display: grid; gap: 14px; }
.tiroir__texte p { margin: 0; font-size: 1.05rem; line-height: 1.75; white-space: pre-line; overflow-wrap: anywhere; }
.tiroir__texte .chapo { padding-left: 16px; border-left: 3px solid var(--orange); color: var(--turquoise-nuit); font-size: 1.12rem; font-weight: 600; }
.tiroir__texte h3 { margin: 14px 0 0; color: var(--turquoise-nuit); font-size: 1.2rem; line-height: 1.3; }
.tiroir__texte ul { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.tiroir__texte li { position: relative; padding-left: 22px; line-height: 1.6; }
.tiroir__texte li::before { content: ''; position: absolute; left: 0; top: .7em; width: 10px; height: 3px; border-radius: 3px; background: var(--orange); }
.tiroir__page { display: inline-block; margin-top: 28px; font-family: var(--police-titres); font-weight: 700; color: var(--turquoise-fonce); }

/* Mobile : feuille qui monte depuis le bas */
@media (max-width: 640px) {
  .tiroir { inset: auto 0 0 0; width: 100vw; height: auto; max-height: 92dvh; border-radius: 24px 24px 0 0; }
  .tiroir[open] { animation-name: montee; }
  .tiroir__barre { padding-left: 20px; border-top: 0; }
  .tiroir__barre::before { content: ''; position: absolute; top: 6px; left: 50%; width: 40px; height: 4px; margin-left: -20px; border-radius: 4px; background: var(--bordure); }
}
</style>
