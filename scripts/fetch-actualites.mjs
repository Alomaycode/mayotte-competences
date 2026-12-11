// =============================================================================
// Récupère les actualités d'ALOMAYJOB Compétences publiées dans aloalo-api,
// une seule fois avant le pré-rendu, et les enregistre dans
// src/data/actualites.json (même principe que scripts/fetch-news.mjs d'Eureka).
// Chaque actualité obtient ainsi sa page HTML (lisible par Google) et figure
// dans le sitemap. En cas d'échec, le fichier existant est conservé.
// =============================================================================
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = (process.env.VITE_NEWS_API || 'https://alomayjob.alwaysdata.net/api').replace(/\/+$/, '')
const SORTIE = fileURLToPath(new URL('../src/data/actualites.json', import.meta.url))
const ENTITE = 'ALOMAYJOB COMPETENCES'
const LIMITE = 12 // maximum accepté par l'API
const ESSAIS = 3
const PAUSE_MS = 5000

const pause = (ms) => new Promise((r) => setTimeout(r, ms))

async function recuperer() {
  const reponse = await fetch(`${API}/actualites?limite=${LIMITE}&entite=${encodeURIComponent(ENTITE)}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'alomayjob-competences-site-build' },
    signal: AbortSignal.timeout(30000)
  })
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`)
  const items = await reponse.json()
  if (!Array.isArray(items)) throw new Error('réponse inattendue')
  // Seules les actualités d'ALOMAYJOB Compétences sont affichées sur ce site
  return items.filter((item) => item.entite === ENTITE)
}

let derniereErreur
for (let essai = 1; essai <= ESSAIS; essai++) {
  try {
    const items = await recuperer()
    await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: new Date().toISOString(), items }, null, 2) + '\n')
    console.log(`[actualites] ${items.length} actualité(s) enregistrée(s) dans src/data/actualites.json`)
    process.exit(0)
  } catch (erreur) {
    derniereErreur = erreur
    console.warn(`[actualites] essai ${essai}/${ESSAIS} échoué : ${erreur.message}`)
    if (essai < ESSAIS) await pause(PAUSE_MS)
  }
}

const existant = await readFile(SORTIE, 'utf8').catch(() => null)
if (!existant) await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: null, items: [] }, null, 2) + '\n')
console.log(`::warning::Actualités non mises à jour (${derniereErreur?.message}) : ${existant ? 'version précédente conservée' : 'section masquée'}.`)
