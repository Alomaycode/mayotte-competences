// =============================================================================
// usePageSeo : pose les balises SEO d'une page (titre, description, canonique,
// Open Graph, Twitter, robots) à partir de src/config/site.js.
//
// Pourquoi un composable ? Chaque page appelle la même fonction : impossible
// d'oublier la balise canonique ou l'image de partage. Grâce à vite-ssg, ces
// balises sont écrites DANS le HTML généré au build : Google et les réseaux
// sociaux les lisent sans exécuter le JavaScript.
// =============================================================================
import { useHead, useSeoMeta } from '@unhead/vue'
import { SITE, PAGES, urlAbsolue } from '../config/site.js'

// Préversion Azure : le workflow passe VITE_NOINDEX=true pour que cette copie
// du site ne soit jamais indexée (sinon contenu dupliqué avec la production).
const NOINDEX_GLOBAL = import.meta.env.VITE_NOINDEX === 'true'

/**
 * @param {string} nomPage  Nom de la page dans PAGES (ex. « accueil »)
 * @param {object} [options]
 * @param {object[]} [options.jsonLd]  Données structurées schema.org à ajouter
 */
export function usePageSeo(nomPage, { jsonLd = [] } = {}) {
  const page = PAGES.find((p) => p.name === nomPage)
  if (!page) throw new Error(`usePageSeo : page « ${nomPage} » absente de src/config/site.js`)

  const canonique = urlAbsolue(page.path)
  const image = `${SITE.url}${SITE.imagePartage}`
  const indexable = page.indexable && !NOINDEX_GLOBAL

  useSeoMeta({
    title: page.titre,
    description: page.description,
    robots: indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow',
    // Open Graph : aperçu sur Facebook, LinkedIn, WhatsApp…
    ogType: 'website',
    ogSiteName: SITE.nom,
    ogLocale: 'fr_FR',
    ogTitle: page.titre,
    ogDescription: page.description,
    ogUrl: canonique,
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: `Logo ${SITE.nom}`,
    // Twitter / X
    twitterCard: 'summary_large_image',
    twitterTitle: page.titre,
    twitterDescription: page.description,
    twitterImage: image
  })

  useHead({
    htmlAttrs: { lang: 'fr' },
    link: [{ rel: 'canonical', href: canonique }],
    // JSON-LD : le contenu est sérialisé par unhead (échappement géré)
    script: jsonLd.map((donnees) => ({ type: 'application/ld+json', textContent: JSON.stringify(donnees) }))
  })
}
