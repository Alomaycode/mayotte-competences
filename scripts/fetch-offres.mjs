// =============================================================================
// Récupère TOUTES les offres publiées dans l'API Eureka, juste AVANT le
// pré-rendu, et les enregistre dans src/data/offres.json.
// Même principe que scripts/fetch-offers.mjs d'Eureka-front (branche preprod) :
// - chaque offre obtient sa propre page HTML (/offres/{intitulé}-{id}/), lisible
//   par Google avec ses données « JobPosting », et entre dans le sitemap ;
// - la page Candidats et l'accueil affichent ces offres même si le navigateur
//   ne peut pas joindre l'API (le navigateur relit ensuite la liste en direct) ;
// - l'appel se fait depuis le serveur de build (GitHub Actions) : pas de CORS.
// En cas d'échec, le fichier existant est conservé et le build continue.
// =============================================================================
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = (process.env.VITE_API_URL || 'https://eureka-api-ehbed6ggg2d4c7gv.spaincentral-01.azurewebsites.net').replace(/\/+$/, '')
const SORTIE = fileURLToPath(new URL('../src/data/offres.json', import.meta.url))
const TAILLE_PAGE = 100 // maximum accepté par l'API
const ESSAIS = 3
const PAUSE_MS = 5000

const pause = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(chemin) {
  const reponse = await fetch(`${API}/api${chemin}`, {
    headers: { Accept: 'application/json', 'X-Site': 'ALOMAYJOB_COMPETENCES', 'User-Agent': 'alomayjob-competences-site-build' },
    signal: AbortSignal.timeout(30000)
  })
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status} sur ${chemin}`)
  return reponse.json()
}

async function recupererTout() {
  const liste = []
  for (let page = 1; ; page++) {
    const resultat = await get(`/offers?page=${page}&pageSize=${TAILLE_PAGE}`)
    if (!Array.isArray(resultat?.items)) throw new Error('réponse inattendue')
    liste.push(...resultat.items)
    if (liste.length >= resultat.total || resultat.items.length === 0) break
  }
  // Fiche complète de chaque offre (description, compétences), une à la fois pour ménager l'API
  const items = []
  for (const offre of liste) items.push(await get(`/offers/${offre.id}`))
  return items
}

let derniereErreur
for (let essai = 1; essai <= ESSAIS; essai++) {
  try {
    const items = await recupererTout()
    await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: new Date().toISOString(), items }, null, 2) + '\n')
    console.log(`[offres] ${items.length} offre(s) enregistrée(s) dans src/data/offres.json`)
    process.exit(0)
  } catch (erreur) {
    derniereErreur = erreur
    console.warn(`[offres] essai ${essai}/${ESSAIS} échoué : ${erreur.message}`)
    if (essai < ESSAIS) await pause(PAUSE_MS)
  }
}

const existant = await readFile(SORTIE, 'utf8').catch(() => null)
if (!existant) await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: null, items: [] }, null, 2) + '\n')
// Message « ::warning:: » : affiché en jaune dans le résumé GitHub Actions
console.log(`::warning::Offres non mises à jour (${derniereErreur?.message}) : ${existant ? 'version précédente conservée' : 'liste vide'}.`)
