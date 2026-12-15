// =============================================================================
// Configuration Vite + vite-ssg (pré-rendu statique pour le SEO).
// `npm run build` lance `vite-ssg build` : chaque page devient un fichier HTML
// complet dans dist/, puis on génère sitemap.xml et robots.txt.
// =============================================================================
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { PAGES, SITE, urlAbsolue } from './src/config/site.js'
import { construireActualites } from './src/utils/actualites.js'
import { construireOffres } from './src/utils/offres.js'

// Actualités récupérées juste avant le build (scripts/fetch-actualites.mjs)
function lireActualites() {
  try {
    const donnees = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/actualites.json'), 'utf8'))
    return construireActualites(donnees.items ?? [])
  } catch {
    return []
  }
}

// Offres récupérées juste avant le build (scripts/fetch-offres.mjs) : une page par offre
function lireOffres() {
  try {
    const donnees = JSON.parse(readFileSync(resolve(process.cwd(), 'src/data/offres.json'), 'utf8'))
    return construireOffres(donnees.items ?? [])
  } catch {
    return []
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  // Préversion : VITE_NOINDEX=true (voir .github/workflows/azure-preversion.yml)
  const noindex = env.VITE_NOINDEX === 'true' || process.env.VITE_NOINDEX === 'true'
  const dossierSortie = resolve(process.cwd(), 'dist')

  return {
    plugins: [vue()],
    // Site servi à la racine du domaine sur Azure Static Web Apps
    base: '/',

    ssgOptions: {
      // /candidats → dist/candidats/index.html (adresses propres, sans « .html »)
      dirStyle: 'nested',
      // Le JavaScript ne bloque pas l'affichage : le HTML est déjà complet
      script: 'async',
      formatting: 'minify',
      // CSS critique (Beasties) : pas de préchargement automatique des polices.
      // Il préchargeait aussi les variantes « latin-ext » (116 Ko inutiles pour du
      // français), qui concurrençaient la photo du bandeau. Seules les deux polices
      // « latin » sont préchargées, dans App.vue.
      beastiesOptions: { preloadFonts: false },
      // Routes statiques + une page par offre et par actualité. Les routes à paramètre
      // (« :slug », 404 dynamique) ne sont pas pré-rendues telles quelles ;
      // /404 l'est explicitement pour servir de page d'erreur à Azure.
      includedRoutes: (chemins) => [
        // /offres n'est qu'une redirection vers /candidats : pas de page à écrire
        ...chemins.filter((c) => !c.includes(':') && c !== '/offres'),
        ...lireOffres().map((o) => o.chemin.replace(/\/$/, '')),
        ...lireActualites().map((a) => a.chemin.replace(/\/$/, ''))
      ],

      // Une fois toutes les pages écrites : sitemap.xml et robots.txt
      onFinished() {
        const pagesIndexables = noindex
          ? []
          : [
              ...PAGES.filter((p) => p.indexable),
              ...lireOffres().map((o) => ({ path: o.chemin, changefreq: 'weekly', priority: '0.8' })),
              ...lireActualites().map((a) => ({ path: a.chemin, changefreq: 'monthly', priority: '0.6' }))
            ]
        const aujourdHui = new Date().toISOString().slice(0, 10)
        const urls = pagesIndexables
          .map((p) => `  <url>\n    <loc>${urlAbsolue(p.path)}</loc>\n    <lastmod>${aujourdHui}</lastmod>\n    <changefreq>${p.changefreq || 'monthly'}</changefreq>\n    <priority>${p.priority || '0.5'}</priority>\n  </url>`)
          .join('\n')
        writeFileSync(
          resolve(dossierSortie, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
        )

        const robots = noindex
          ? '# Préversion : ne pas indexer\nUser-agent: *\nDisallow: /\n'
          : `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`
        writeFileSync(resolve(dossierSortie, 'robots.txt'), robots)

        console.log(`[SEO] sitemap.xml (${pagesIndexables.length} page(s)) et robots.txt générés${noindex ? ' — mode préversion (noindex)' : ''}`)
      }
    }
  }
})
