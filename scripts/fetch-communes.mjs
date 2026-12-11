// =============================================================================
// Récupère les communes enregistrées dans la base (référentiel de l'API Eureka)
// avant le pré-rendu, dans src/data/communes.json : le formulaire de
// candidature affiche la liste tout de suite, même si l'API est en veille.
// Repris de scripts/fetch-communes.mjs d'Eureka-front (branche preprod).
// En cas d'échec, le fichier existant est conservé et le build continue.
// =============================================================================
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const API = (process.env.VITE_API_URL || 'https://eureka-api-ehbed6ggg2d4c7gv.spaincentral-01.azurewebsites.net').replace(/\/+$/, '')
const SORTIE = fileURLToPath(new URL('../src/data/communes.json', import.meta.url))
const ESSAIS = 3
const PAUSE_MS = 5000

const pause = (ms) => new Promise((r) => setTimeout(r, ms))

let derniereErreur
for (let essai = 1; essai <= ESSAIS; essai++) {
  try {
    const reponse = await fetch(`${API}/api/referentials/communes`, {
      headers: { Accept: 'application/json', 'User-Agent': 'alomayjob-competences-site-build' },
      signal: AbortSignal.timeout(30000)
    })
    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`)
    const donnees = await reponse.json()
    // Jamais de liste vide ou incomplète : elle bloquerait le formulaire
    if (!Array.isArray(donnees) || !donnees.length || donnees.some((c) => !c?.id || !c?.name)) throw new Error('réponse inattendue')
    const items = donnees.map(({ id, name }) => ({ id, name }))
    await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: new Date().toISOString(), items }, null, 2) + '\n')
    console.log(`[communes] ${items.length} commune(s) enregistrée(s) dans src/data/communes.json`)
    process.exit(0)
  } catch (erreur) {
    derniereErreur = erreur
    console.warn(`[communes] essai ${essai}/${ESSAIS} échoué : ${erreur.message}`)
    if (essai < ESSAIS) await pause(PAUSE_MS)
  }
}

const existant = await readFile(SORTIE, 'utf8').catch(() => null)
if (!existant) await writeFile(SORTIE, JSON.stringify({ source: API, recupereLe: null, items: [] }, null, 2) + '\n')
console.log(`::warning::Communes non mises à jour (${derniereErreur?.message}) : ${existant ? 'version précédente conservée' : 'liste vide'}.`)
