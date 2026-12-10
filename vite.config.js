// =============================================================================
// Configuration Vite + vite-ssg (pré-rendu statique pour le SEO).
// `npm run build` lance `vite-ssg build` : chaque page devient un fichier HTML
// complet dans dist/, puis on génère sitemap.xml et robots.txt.
// =============================================================================
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { PAGES, SITE, urlAbsolue } from './src/config/site.js'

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
      // /offres → dist/offres/index.html (adresses propres, sans « .html »)
      dirStyle: 'nested',
      // Le JavaScript ne bloque pas l'affichage : le HTML est déjà complet
      script: 'async',
      formatting: 'minify',
      // Les routes « catch-all » (404 dynamique) ne sont pas pré-rendues ;
      // /404 l'est explicitement pour servir de page d'erreur à Azure.
      includedRoutes: (chemins) => chemins.filter((c) => !c.includes(':')),

      // Une fois toutes les pages écrites : sitemap.xml et robots.txt
      onFinished() {
        const pagesIndexables = noindex ? [] : PAGES.filter((p) => p.indexable)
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
