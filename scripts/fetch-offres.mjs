// =============================================================================
// Récupère les dernières offres publiées dans l'API Eureka, juste AVANT le
// pré-rendu, et les enregistre dans src/data/offres-recentes.json.
// Même principe que scripts/fetch-offers.mjs d'Eureka-front (branche preprod) :
// - les vraies offres sont écrites dans le HTML de la page d'accueil (lisibles
//   par Google, visibles même si le navigateur ne peut pas joindre l'API) ;
// - l'appel se fait depuis le serveur de build (GitHub Actions) : pas de CORS.
// En cas d'échec, le fichier existant est conservé et le build continue.
// =============================================================================
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = (process.env.VITE_API_URL || 'https://eureka-api-ehbed6ggg2d4c7gv.spaincentral-01.azurewebsites.net').replace(/\/+$/, '')
const SORTIE = fileURLToPath(new URL('../src/data/offres-recentes.json', import.meta.url))
const NOMBRE = 3 // la page d'accueil affiche les 3 dernières offres publiées
const ESSAIS = 3
const PAUSE_MS = 5000

const pause = (ms) => new Promise((r) => setTimeout(r, ms))

async function recuperer() {
  const reponse = await fetch(`${API}/api/offers?page=1&pageSize=${NOMBRE}`, {
    headers: { Accept: 'application/json', 'X-Site': 'ALOMAYJOB_COMPETENCES', 'User-Agent': 'alomayjob-competences-site-build' },
    signal: AbortSignal.timeout(30000)
  })
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`)
  const donnees = await reponse.json()
  if (!Array.isArray(donnees?.items)) throw new Error('réponse inattendue')
  return donnees.items
}

let derniereErreur
for (let essai = 1; essai <= ESSAIS; essai++) {
  try {
    const items = await recuperer()
    await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: new Date().toISOString(), items }, null, 2) + '\n')
    console.log(`[offres] ${items.length} offre(s) enregistrée(s) dans src/data/offres-recentes.json`)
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
console.log(`::warning::Offres non mises à jour (${derniereErreur?.message}) : ${existant ? 'version précédente conservée' : 'liste vide, exemples affichés'}.`)
