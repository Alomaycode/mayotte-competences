<script setup>
// =============================================================================
// « Pourquoi choisir ALOMAYJOB Compétences ? » + appel à l'action.
// Version claire, pour contraster avec la section Processus (sombre) placée
// juste avant : photo à gauche avec une carte de contact orange superposée,
// quatre atouts en cartes à droite. Textes repris du site actuel.
// =============================================================================
import { SITE } from '../../config/site.js'
import photo640 from '../../assets/img/accueil/accompagnement-640.webp'
import photo1280 from '../../assets/img/accueil/accompagnement-1280.webp'

const atouts = [
  { icone: 'bi-geo-alt', titre: 'Proximité', texte: 'Une agence basée à Mayotte, qui connaît le terrain et ses réalités.' },
  { icone: 'bi-bullseye', titre: 'Sur mesure', texte: 'Des missions adaptées à votre profil et à votre projet.' },
  { icone: 'bi-shield-check', titre: 'Suivi personnalisé', texte: 'Un accompagnement pendant toute la durée de la mission.' },
  { icone: 'bi-lightning-charge', titre: 'Réactivité', texte: 'Une équipe disponible, à l’écoute de vos besoins.' }
]
</script>

<template>
  <section class="pourquoi" aria-labelledby="cta-titre">
    <div class="container">
      <div class="row gy-5 gx-lg-5 align-items-center">
        <!-- Photo + carte de contact superposée -->
        <div class="col-lg-5 order-2 order-lg-1">
          <div class="pourquoi__visuel">
            <img
              :src="photo1280"
              :srcset="`${photo640} 640w, ${photo1280} 1280w`"
              sizes="(min-width: 992px) 40vw, 100vw"
              alt="Entretien d'accompagnement entre un conseiller et un candidat"
              width="1280" height="853" loading="lazy" decoding="async"
            />
            <div class="pourquoi__contact">
              <p class="pourquoi__contact-titre">Une question, un besoin de recrutement ?</p>
              <div class="d-flex flex-wrap gap-2">
                <RouterLink to="/contact" class="btn btn-clair">
                  <i class="bi bi-envelope-paper" aria-hidden="true"></i> Nous contacter
                </RouterLink>
                <a :href="`tel:${SITE.contact.telephoneE164}`" class="pourquoi__tel">
                  <i class="bi bi-telephone" aria-hidden="true"></i> {{ SITE.contact.telephone }}
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Texte + atouts -->
        <div class="col-lg-7 order-1 order-lg-2">
          <p class="surtitre">Pourquoi choisir ALOMAYJOB Compétences ?</p>
          <h2 id="cta-titre" class="pourquoi__titre">
            Une équipe engagée pour trouver la bonne mission… <span>ou le bon profil</span>
          </h2>
          <p class="pourquoi__chapo">
            À l’écoute, disponible et déterminée : nous accompagnons candidats et entreprises avec une approche
            humaine et une excellente connaissance du marché mahorais.
          </p>

          <ul class="atouts">
            <li v-for="(atout, i) in atouts" :key="atout.titre" class="atout">
              <span class="pastille-icone" :class="{ orange: i === 1 || i === 2 }"><i class="bi" :class="atout.icone" aria-hidden="true"></i></span>
              <div>
                <h3 class="atout__titre">{{ atout.titre }}</h3>
                <p class="atout__texte">{{ atout.texte }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pourquoi {
  padding-block: clamp(4.5rem, 9vw, 7rem);
  background:
    radial-gradient(520px circle at 100% 0%, rgba(234, 105, 20, .08), transparent 60%),
    linear-gradient(180deg, #fff, var(--turquoise-pale));
}

/* ---------- Visuel ---------- */
.pourquoi__visuel { position: relative; padding-bottom: 4.5rem; }
.pourquoi__visuel img {
  width: 100%; height: auto; aspect-ratio: 4 / 5; object-fit: cover; object-position: 30% center;
  border-radius: 32px 32px 32px 96px; /* même forme d'angle que les cartes d'offres */
  box-shadow: var(--ombre-m);
}
.pourquoi__contact {
  position: absolute; right: -12px; bottom: 0; width: min(330px, 92%);
  padding: 1.4rem 1.5rem; border-radius: var(--rayon-l); color: #fff;
  background: linear-gradient(135deg, var(--orange), var(--orange-bouton-survol));
  box-shadow: 0 22px 45px -18px rgba(166, 68, 8, .65);
}
.pourquoi__contact-titre { font-family: var(--police-titres); font-weight: 700; font-size: 1.15rem; line-height: 1.3; margin-bottom: 1rem; }
.pourquoi__contact .btn-clair { --bs-btn-padding-y: .55rem; --bs-btn-padding-x: 1rem; font-size: .92rem; }
.pourquoi__tel { display: inline-flex; align-items: center; gap: .4rem; padding: .55rem .4rem; color: #fff; font-weight: 700; text-decoration: none; font-size: .92rem; }
.pourquoi__tel:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }

/* ---------- Texte ---------- */
.pourquoi__titre { font-size: clamp(1.8rem, 3.4vw, 2.6rem); font-weight: 800; line-height: 1.15; margin-bottom: 1rem; }
.pourquoi__titre span { color: var(--turquoise-fonce); }
.pourquoi__chapo { font-size: 1.08rem; line-height: 1.7; color: var(--texte-doux); margin-bottom: 2rem; max-width: 60ch; }

.atouts { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
.atout {
  display: flex; gap: 1rem; align-items: flex-start; padding: 1.3rem;
  background: #fff; border-radius: var(--rayon-m); border: 1px solid var(--bordure);
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease;
}
.atout:hover { transform: translateY(-3px); box-shadow: var(--ombre-s); border-color: var(--turquoise); }
.atout__titre { font-size: 1.05rem; font-weight: 700; margin: .15rem 0 .3rem; }
.atout__texte { margin: 0; color: var(--texte-doux); font-size: .95rem; line-height: 1.55; }

/* Tablette et mobile : la carte passe sous la photo (léger chevauchement) pour ne pas cacher le visage */
@media (max-width: 991.98px) {
  .pourquoi__visuel { padding-bottom: 0; }
  .pourquoi__visuel img { aspect-ratio: 4 / 3; }
  .pourquoi__contact { position: relative; right: auto; bottom: auto; width: auto; margin: -2.5rem 12px 0; }
}
@media (max-width: 575.98px) {
  .atouts { grid-template-columns: 1fr; }
}
</style>
