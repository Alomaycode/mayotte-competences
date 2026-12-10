// =============================================================================
// Client de l'API Eureka (dépôt Eureka-back).
//
// - Chaque appel envoie l'en-tête « X-Site: ALOMAYJOB_COMPETENCES » : l'API
//   s'en sert pour savoir quel site du groupe l'interroge.
// - L'adresse de l'API vient de VITE_API_URL (fichier .env), avec la valeur de
//   production par défaut.
// - Les endpoints utilisés ici sont publics (aucun jeton) : ne jamais mettre de
//   secret dans ce fichier, il est livré tel quel au navigateur.
// =============================================================================

const API_URL = (import.meta.env.VITE_API_URL || 'https://eureka-api-ehbed6ggg2d4c7gv.spaincentral-01.azurewebsites.net').replace(/\/$/, '')
const SITE_CODE = 'ALOMAYJOB_COMPETENCES'
const DELAI_MAX_MS = 8000

/** Appel GET générique, avec délai maximal pour ne pas bloquer l'affichage. */
async function get(chemin, params = {}) {
  const url = new URL(`${API_URL}${chemin}`)
  // URLSearchParams encode les valeurs : pas d'injection possible dans l'URL
  for (const [cle, valeur] of Object.entries(params)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') url.searchParams.set(cle, valeur)
  }

  const controleur = new AbortController()
  const minuterie = setTimeout(() => controleur.abort(), DELAI_MAX_MS)
  try {
    const reponse = await fetch(url, {
      headers: { Accept: 'application/json', 'X-Site': SITE_CODE },
      signal: controleur.signal
    })
    if (!reponse.ok) throw new Error(`API Eureka : HTTP ${reponse.status}`)
    return await reponse.json()
  } finally {
    clearTimeout(minuterie)
  }
}

/**
 * Dernières offres publiées.
 * Réponse de l'API : { items: [{ id, title, contractType, commune, domains, description, publishedAt, … }], page, pageSize, total }
 */
export function getDernieresOffres(nombre = 3) {
  return get('/api/offers', { page: 1, pageSize: nombre })
}
