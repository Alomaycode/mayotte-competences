// =============================================================================
// Routes de l'application, construites à partir de PAGES (src/config/site.js).
// vite-ssg pré-rend chaque route statique en un fichier HTML (ex. /candidats →
// dist/candidats/index.html).
// =============================================================================
import { PAGES } from '../config/site.js'

// Composant de chaque page. Les pages non encore refondues affichent une page
// « en préparation » (noindex) pour que les liens du menu ne soient pas cassés.
const composants = {
  accueil: () => import('../views/HomeView.vue'),
  candidats: () => import('../views/CandidatsView.vue'),
  entreprises: () => import('../views/EntreprisesView.vue'),
  contact: () => import('../views/ContactView.vue'),
  'mentions-legales': () => import('../views/MentionsLegalesView.vue'),
  confidentialite: () => import('../views/ConfidentialiteView.vue')
}
const pageEnPreparation = () => import('../views/PageEnPreparation.vue')

export const routes = [
  ...PAGES.map((page) => ({
    path: page.path,
    name: page.name,
    component: composants[page.name] || pageEnPreparation,
    meta: { nomPage: page.name }
  })),
  // Ancienne adresse de la liste des offres : la liste est sur la page Candidats
  // (redirection 301 côté Azure aussi, voir public/staticwebapp.config.json)
  { path: '/offres', redirect: '/candidats' },
  // Fiche d'une offre : pré-rendue pour chaque offre connue au build
  { path: '/offres/:slug', name: 'offre', component: () => import('../views/OffreView.vue') },
  // Page d'une actualité : pré-rendue pour chaque actualité connue au build
  { path: '/actualites/:slug', name: 'actualite', component: () => import('../views/ActualiteView.vue') },
  // Page 404 pré-rendue (servie par Azure grâce à staticwebapp.config.json)
  { path: '/404', name: 'introuvable', component: () => import('../views/NotFoundView.vue') },
  { path: '/:cheminInconnu(.*)*', component: () => import('../views/NotFoundView.vue') }
]
