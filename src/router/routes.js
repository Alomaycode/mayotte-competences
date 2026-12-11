// =============================================================================
// Routes de l'application, construites à partir de PAGES (src/config/site.js).
// vite-ssg pré-rend chaque route statique en un fichier HTML (ex. /offres →
// dist/offres/index.html).
// =============================================================================
import { PAGES } from '../config/site.js'

// Composant de chaque page. Les pages non encore refondues affichent une page
// « en préparation » (noindex) pour que les liens du menu ne soient pas cassés.
const composants = {
  accueil: () => import('../views/HomeView.vue')
}
const pageEnPreparation = () => import('../views/PageEnPreparation.vue')

export const routes = [
  ...PAGES.map((page) => ({
    path: page.path,
    name: page.name,
    component: composants[page.name] || pageEnPreparation,
    meta: { nomPage: page.name }
  })),
  // Page d'une actualité : pré-rendue pour chaque actualité connue au build
  { path: '/actualites/:slug', name: 'actualite', component: () => import('../views/ActualiteView.vue') },
  // Page 404 pré-rendue (servie par Azure grâce à staticwebapp.config.json)
  { path: '/404', name: 'introuvable', component: () => import('../views/NotFoundView.vue') },
  { path: '/:cheminInconnu(.*)*', component: () => import('../views/NotFoundView.vue') }
]
