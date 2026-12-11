// =============================================================================
// Actualités du site (aloalo-api), comme useNews.ts d'Eureka-front :
// - lues dans src/data/actualites.json, rempli avant le build par
//   scripts/fetch-actualites.mjs → écrites dans le HTML, indexées par Google ;
// - option VITE_NEWS_LIVE=true : le navigateur relit aussi l'API à l'ouverture,
//   pour afficher une actualité dès sa publication. À n'activer que si le
//   domaine du site figure dans CORS_ORIGINS d'aloalo-api.
//   Une actualité publiée depuis le dernier build n'a pas encore de page :
//   elle s'ouvre seulement dans le panneau de lecture (pageGeneree = false),
//   et sa page sera créée par la reconstruction de la nuit.
// =============================================================================
import { ref, onMounted } from 'vue'
import instantane from '../data/actualites.json'
import { construireActualites, chargerActualites } from '../utils/actualites.js'

const API = import.meta.env.VITE_NEWS_API || 'https://alomayjob.alwaysdata.net/api'
const EN_DIRECT = import.meta.env.VITE_NEWS_LIVE === 'true'

// Identifiants des actualités qui ont une page pré-rendue (celles connues au build)
const IDS_GENERES = new Set((instantane.items ?? []).map((a) => a.id_actualite))

/** Ajoute « pageGeneree » : faux pour une actualité publiée depuis le dernier build. */
const marquer = (liste) => liste.map((a) => ({ ...a, pageGeneree: IDS_GENERES.has(a.id) }))

export function useActualites() {
  const actualites = ref(marquer(construireActualites(instantane.items ?? [])))

  if (EN_DIRECT) {
    onMounted(async () => {
      try {
        const fraiches = await chargerActualites(API)
        // Une réponse vide ne doit pas effacer les actualités du build
        if (fraiches.length) actualites.value = marquer(fraiches)
      } catch {
        // API injoignable : on garde les actualités du build
      }
    })
  }

  return { actualites }
}
