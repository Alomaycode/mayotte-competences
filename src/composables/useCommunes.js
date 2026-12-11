// =============================================================================
// Communes enregistrées dans la base (référentiel de l'API Eureka).
// Le formulaire propose toujours une liste, jamais une saisie libre : l'API
// refuse une commune qu'elle ne connaît pas.
// Instantané du build (scripts/fetch-communes.mjs), relu dans le navigateur.
// =============================================================================
import { ref, onMounted } from 'vue'
import instantane from '../data/communes.json'
import { getReferentiel } from '../services/eurekaApi.js'

const communes = ref(instantane.items ?? [])
let relues = false

export function useCommunes() {
  onMounted(async () => {
    if (relues) return
    relues = true
    try {
      const fraiches = await getReferentiel('communes')
      if (Array.isArray(fraiches) && fraiches.length) communes.value = fraiches.map(({ id, name }) => ({ id, name }))
    } catch {
      // API injoignable : on garde les communes du build
    }
  })
  return { communes }
}
