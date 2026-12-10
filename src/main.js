// =============================================================================
// Point d'entrée : vite-ssg remplace createApp(App).mount('#app').
// - En build, il exécute l'application côté serveur pour chaque route et écrit
//   le HTML final (contenu + balises SEO) : c'est ce que lisent les robots.
// - Dans le navigateur, Vue « hydrate » ce HTML : le site reste une application
//   Vue interactive (navigation sans rechargement).
// =============================================================================
import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router/routes.js'

// Styles globaux : polices auto-hébergées (pas d'appel à Google Fonts → RGPD),
// Bootstrap (grille et utilitaires), icônes, puis le thème du site.
import '@fontsource-variable/exo-2'
import '@fontsource-variable/inter'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.min.css'
import './assets/css/theme.css'

export const createApp = ViteSSG(
  App,
  {
    routes,
    // Remonte en haut de page à chaque changement de page (sauf ancre ou retour arrière)
    scrollBehavior(to, _from, positionSauvee) {
      if (positionSauvee) return positionSauvee
      if (to.hash) return { el: to.hash, behavior: 'smooth' }
      return { top: 0 }
    }
  }
)
