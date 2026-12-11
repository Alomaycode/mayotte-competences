// =============================================================================
// Actualités du site (aloalo-api), comme useNews.ts d'Eureka-front :
// - lues dans src/data/actualites.json, rempli avant le build par
//   scripts/fetch-actualites.mjs → écrites dans le HTML, indexées par Google ;
// - option VITE_NEWS_LIVE=true : le navigateur relit aussi l'API à l'ouverture,
//   pour afficher une actualité dès sa publication. À n'activer que si le
//   domaine du site figure dans CORS_ORIGINS d'aloalo-api.
// =============================================================================
import { ref, onMounted } from 'vue'
import instantane from '../data/actualites.json'
import { construireActualites, chargerActualites } from '../utils/actualites.js'

const API = import.meta.env.VITE_NEWS_API || 'https://alomayjob.alwaysdata.net/api'
const EN_DIRECT = import.meta.env.VITE_NEWS_LIVE === 'true'

export function useActualites() {
  const actualites = ref(construireActualites(instantane.items ?? []))

  if (EN_DIRECT) {
    onMounted(async () => {
      try {
        const fraiches = await chargerActualites(API)
        // Une réponse vide ne doit pas effacer les actualités du build
        if (fraiches.length) actualites.value = fraiches
      } catch {
        // API injoignable : on garde les actualités du build
      }
    })
  }

  return { actualites }
}
