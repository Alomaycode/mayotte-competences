<script setup>
// =============================================================================
// Actualités, reprises de HomeNews.vue d'Eureka-front (branche preprod) :
// l'actualité à la une en grand, les suivantes dans une liste à droite, et un
// panneau de lecture qui s'ouvre au clic. Chaque actualité garde un vrai lien
// vers sa page (moteurs de recherche, ouverture dans un nouvel onglet).
// Comme sur Eureka, la section n'apparaît que s'il existe au moins une actualité.
// =============================================================================
import { ref, computed } from 'vue'
import { useActualites } from '../../composables/useActualites.js'
import ActualiteTiroir from '../actualites/ActualiteTiroir.vue'

const { actualites } = useActualites()
const alaune = computed(() => actualites.value[0])
const autres = computed(() => actualites.value.slice(1, 5))

const enLecture = ref(null)

// Lien d'une actualité : sa page si elle existe, sinon l'ancre de la section
// (actualité publiée depuis le dernier build : lecture dans le panneau uniquement)
const lien = (actualite) => (actualite.pageGeneree ? actualite.chemin : '#actualites')

function ouvrir(event, actualite) {
  // Ctrl/Cmd + clic, clic milieu : on laisse le navigateur ouvrir la page dans un nouvel onglet
  if (actualite.pageGeneree && (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0)) return
  event.preventDefault()
  enLecture.value = actualite
}
</script>

<template>
  <section v-if="alaune" id="actualites" class="section actus" aria-labelledby="actus-titre">
    <div class="container">
      <div class="section-entete">
        <p class="surtitre">Actualités</p>
        <h2 id="actus-titre">La vie de l'agence</h2>
        <p>Recrutements, événements, formations : les derniers moments forts d'ALOMAYJOB Compétences.</p>
      </div>

      <div class="actus__grille" :class="{ seule: !autres.length }">
        <article class="une">
          <div class="une__media">
            <img v-if="alaune.image" :src="alaune.image.url" :alt="alaune.image.alt" loading="lazy" />
            <span v-else class="media-defaut" aria-hidden="true"><i class="bi bi-newspaper"></i></span>
          </div>
          <div class="une__voile" aria-hidden="true"></div>

          <div class="une__corps">
            <p class="une__meta">
              <span class="drapeau">À la une</span>
              <time v-if="alaune.date" :datetime="alaune.date">{{ alaune.dateLibelle }}</time>
              <span v-if="alaune.images.length > 1" class="nb-photos">
                <i class="bi bi-images" aria-hidden="true"></i> {{ alaune.images.length }} photos
              </span>
              <span v-if="!alaune.estDuSite" class="une__source">{{ alaune.source }}</span>
            </p>
            <h3 class="une__titre">{{ alaune.titre }}</h3>
            <p class="une__resume">{{ alaune.resume }}</p>
            <a :href="lien(alaune)" class="une__lire" @click="ouvrir($event, alaune)">
              Lire l'actualité<span class="visually-hidden"> : {{ alaune.titre }}</span>
              <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </a>
          </div>
        </article>

        <aside v-if="autres.length" class="liste" aria-labelledby="actus-autres-titre">
          <h3 id="actus-autres-titre" class="liste__titre">Autres actualités</h3>
          <ul class="liste__elements">
            <li v-for="actu in autres" :key="actu.id">
              <article class="element">
                <div class="element__vignette">
                  <img v-if="actu.image" :src="actu.image.url" alt="" loading="lazy" />
                  <span v-else class="media-defaut" aria-hidden="true"><i class="bi bi-newspaper"></i></span>
                </div>
                <div>
                  <h4 class="element__titre">
                    <a :href="lien(actu)" class="element__lien" @click="ouvrir($event, actu)">{{ actu.titre }}</a>
                  </h4>
                  <time v-if="actu.date" class="element__date" :datetime="actu.date">{{ actu.dateLibelle }}</time>
                </div>
                <span class="element__fleche" aria-hidden="true"><i class="bi bi-arrow-right"></i></span>
              </article>
            </li>
          </ul>
        </aside>
      </div>
    </div>

    <ActualiteTiroir :actualite="enLecture" @fermer="enLecture = null" />
  </section>
</template>

<style scoped>
.actus { background: #fff; }

.actus__grille { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 24px; align-items: stretch; }
.actus__grille.seule { grid-template-columns: minmax(0, 1fr); }

/* À la une : photo plein cadre, texte sur un dégradé pour rester lisible sur toute photo */
.une {
  position: relative; isolation: isolate; display: flex; align-items: flex-end;
  min-height: clamp(420px, 46vw, 540px); height: 100%; overflow: hidden;
  border-radius: 28px; background: var(--turquoise-nuit); color: #fff;
  box-shadow: 0 24px 50px -24px rgba(11, 59, 64, .5);
}
.seule .une { min-height: clamp(380px, 38vw, 480px); }
.une__media { position: absolute; inset: 0; z-index: -2; }
.une__media img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s ease; }
.une:hover .une__media img { transform: scale(1.05); }
.une__voile {
  position: absolute; inset: 0; z-index: -1;
  background:
    linear-gradient(180deg, rgba(11, 59, 64, 0) 25%, rgba(11, 59, 64, .72) 62%, rgba(11, 59, 64, .94) 100%),
    linear-gradient(90deg, rgba(11, 59, 64, .35), transparent 60%);
}
.media-defaut {
  display: grid; place-items: center; width: 100%; height: 100%;
  background: linear-gradient(135deg, var(--turquoise-fonce), var(--turquoise-nuit));
  color: rgba(255, 255, 255, .35); font-size: 1.6rem;
}
.une .media-defaut { place-items: start end; padding: 40px; font-size: 4.5rem; }

.une__corps { width: 100%; padding: clamp(24px, 4vw, 44px); }
.une__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 0 0 16px; color: rgba(255, 255, 255, .85); font-size: .92rem; font-weight: 600; }
.drapeau { padding: 5px 12px; border-radius: 999px; background: var(--orange); color: #fff; font-size: .74rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.nb-photos { display: inline-flex; align-items: center; gap: 6px; }
.une__source { padding: 3px 10px; border-radius: 999px; background: rgba(255, 255, 255, .16); font-size: .82rem; }
.une__titre { font-weight: 700; max-width: 24ch; margin: 0 0 .4em; color: #fff; font-size: clamp(1.6rem, 1.1rem + 1.8vw, 2.5rem); line-height: 1.15; overflow-wrap: anywhere; }
.une__resume {
  display: -webkit-box; max-width: 58ch; margin: 0 0 1.4em; overflow: hidden;
  color: rgba(255, 255, 255, .82); font-size: 1.05rem;
  -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow-wrap: anywhere;
}
.une__lire {
  display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: .7em 1.4em;
  border-radius: 999px; background: #fff; color: var(--turquoise-nuit);
  font: 700 1rem/1.2 var(--police-texte); text-decoration: none; cursor: pointer;
  transition: gap .25s ease, background-color .2s ease;
}
.une__lire:hover { gap: 14px; background: var(--orange-pale); }
/* Toute la carte ouvre l'actualité */
.une__lire::after { content: ''; position: absolute; inset: 0; }
.une:focus-within { outline: 3px solid var(--orange); outline-offset: 3px; }
.une__lire:focus-visible { outline: none; }

/* Liste des autres actualités */
.liste { display: flex; flex-direction: column; padding: 22px 14px 18px; border: 1px solid var(--bordure); border-radius: 28px; background: #f6fbfb; }
.liste__titre { margin: 0 14px 8px; color: var(--texte-doux); font-family: var(--police-texte); font-size: .82rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
.liste__elements { display: grid; gap: 2px; margin: 0; padding: 0; list-style: none; }
.liste__elements li + li { border-top: 1px solid var(--bordure); }

.element {
  position: relative; display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; align-items: center; gap: 16px;
  padding: 14px; border-radius: 14px; transition: background-color .25s ease, box-shadow .25s ease;
}
.element:hover { background: #fff; box-shadow: 0 12px 28px -18px rgba(11, 59, 64, .45); }
.element:focus-within { outline: 3px solid var(--orange); outline-offset: 2px; }
.element__vignette { width: 92px; overflow: hidden; border-radius: 14px; background: var(--turquoise-pale); aspect-ratio: 1; }
.element__vignette img { display: block; width: 100%; height: 100%; object-fit: cover; }
.element__titre { font-weight: 600; margin: 0 0 4px; font-size: 1.05rem; line-height: 1.25; }
.element__lien {
  display: -webkit-box; overflow: hidden; color: var(--turquoise-nuit); text-decoration: none;
  -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow-wrap: anywhere;
}
/* Toute la ligne ouvre l'actualité */
.element__lien::after { content: ''; position: absolute; inset: 0; }
.element__lien:focus-visible { outline: none; }
.element__date { color: var(--texte-doux); font-size: .88rem; }
.element__fleche {
  display: grid; place-items: center; width: 36px; height: 36px;
  border: 1px solid var(--bordure); border-radius: 50%; color: var(--turquoise-nuit);
  transition: background-color .25s ease, color .25s ease, transform .25s ease;
}
.element:hover .element__fleche { border-color: var(--orange); background: var(--orange); color: #fff; transform: translateX(3px); }

@media (max-width: 960px) { .actus__grille { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 480px) {
  .une { min-height: 420px; }
  .liste { padding: 18px 12px 14px; }
  .element { grid-template-columns: 76px minmax(0, 1fr); gap: 12px; padding: 12px 4px; }
  .element__vignette { width: 76px; }
  .element__fleche { display: none; }
}
</style>
