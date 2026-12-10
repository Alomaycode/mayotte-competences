<script setup>
// Bandeau final d'appel à l'action + raisons de choisir l'agence.
import { SITE } from '../../config/site.js'

const raisons = [
  'Une agence de proximité, basée à Mayotte',
  'Des missions adaptées à votre profil et à votre projet',
  'Un suivi personnalisé pendant toute la mission',
  'Une équipe réactive, à l’écoute de vos besoins'
]
</script>

<template>
  <section class="section pt-0" aria-labelledby="cta-titre">
    <div class="container">
      <div class="cta">
        <div class="row g-4 align-items-center">
          <div class="col-lg-7">
            <p class="cta__surtitre">Pourquoi choisir ALOMAYJOB Compétences ?</p>
            <h2 id="cta-titre" class="cta__titre">Une équipe engagée, déterminée à trouver la bonne mission… ou le bon profil.</h2>
            <ul class="cta__raisons">
              <li v-for="raison in raisons" :key="raison"><i class="bi bi-check-lg" aria-hidden="true"></i>{{ raison }}</li>
            </ul>
          </div>
          <div class="col-lg-5">
            <div class="cta__boite">
              <p class="mb-3 fw-semibold">Une question, un besoin de recrutement ?</p>
              <RouterLink to="/contact" class="btn btn-marque w-100 justify-content-center mb-3">
                <i class="bi bi-envelope-paper" aria-hidden="true"></i> Nous contacter
              </RouterLink>
              <a :href="`tel:${SITE.contact.telephoneE164}`" class="btn btn-clair w-100 justify-content-center">
                <i class="bi bi-telephone" aria-hidden="true"></i> {{ SITE.contact.telephone }}
              </a>
              <p class="cta__note">Rencontrez-nous aussi directement à l’agence.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cta {
  position: relative; overflow: hidden; color: #fff;
  padding: clamp(2rem, 5vw, 3.5rem); border-radius: 32px;
  background: radial-gradient(circle at 100% 0%, rgba(234, 105, 20, .45), transparent 45%), linear-gradient(135deg, var(--turquoise-fonce), var(--turquoise-nuit));
}
.cta::after {
  /* rappel discret des bandes du logo */
  content: ''; position: absolute; left: 0; bottom: 0; width: 100%; height: 6px;
  background: repeating-linear-gradient(90deg, var(--turquoise) 0 40px, transparent 40px 52px, var(--orange) 52px 92px, transparent 92px 104px);
  opacity: .9;
}
.cta__surtitre { font-weight: 700; letter-spacing: .1em; text-transform: uppercase; font-size: .82rem; color: #ffd9bf; }
.cta__titre { color: #fff; font-weight: 800; font-size: clamp(1.6rem, 3vw, 2.3rem); margin-bottom: 1.5rem; }
.cta__raisons { list-style: none; padding: 0; margin: 0; display: grid; gap: .6rem; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
.cta__raisons li { display: flex; gap: .55rem; align-items: baseline; color: rgba(255, 255, 255, .9); }
.cta__raisons i { color: var(--orange); font-size: 1.1rem; }
.cta__boite { background: rgba(255, 255, 255, .1); border: 1px solid rgba(255, 255, 255, .2); border-radius: var(--rayon-l); padding: 1.75rem; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
.cta__note { margin: 1rem 0 0; font-size: .9rem; color: rgba(255, 255, 255, .75); text-align: center; }
</style>
