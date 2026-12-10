<script setup>
// Processus de recrutement en 3 étapes : une liste ordonnée (<ol>) pour que
// l'ordre soit aussi compris par les lecteurs d'écran.
const etapes = [
  { titre: 'Prise de contact', icone: 'bi-chat-dots', texte: 'Vous déposez votre CV en ligne ou passez directement à l’agence pour présenter votre situation.' },
  { titre: 'Entretien & sélection', icone: 'bi-people', texte: 'Nous échangeons sur vos compétences, vos envies et vos disponibilités, puis nous vous proposons des missions adaptées.' },
  { titre: 'Mise en mission & suivi', icone: 'bi-rocket-takeoff', texte: 'Vous démarrez votre mission et nous restons à vos côtés, avec un suivi régulier auprès de vous et de l’entreprise.' }
]
</script>

<template>
  <section class="section" aria-labelledby="processus-titre">
    <div class="container">
      <div class="section-entete centre">
        <p class="surtitre">Processus de recrutement</p>
        <h2 id="processus-titre">Un parcours simple, de la première rencontre à la mission</h2>
      </div>

      <ol class="etapes">
        <li v-for="(etape, i) in etapes" :key="etape.titre" class="etape">
          <span class="etape__numero" aria-hidden="true">{{ i + 1 }}</span>
          <span class="pastille-icone" :class="{ orange: i === 1 }"><i class="bi" :class="etape.icone" aria-hidden="true"></i></span>
          <h3 class="h5 mt-3">{{ etape.titre }}</h3>
          <p>{{ etape.texte }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.etapes { list-style: none; margin: 0; padding: 0; display: grid; gap: 1.5rem; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); counter-reset: none; }
.etape { position: relative; padding: 2rem 1.75rem 1.5rem; border-radius: var(--rayon-l); background: #fff; border: 1px solid var(--bordure); box-shadow: var(--ombre-s); overflow: hidden; }
.etape p { color: var(--texte-doux); margin: 0; line-height: 1.65; }
.etape__numero {
  position: absolute; right: 1.2rem; top: .2rem;
  font-family: var(--police-titres); font-weight: 800; font-size: 4.5rem; line-height: 1;
  color: var(--turquoise-pale);
}
@media (min-width: 992px) {
  /* trait pointillé qui relie les étapes sur grand écran */
  .etapes { position: relative; }
  .etape:not(:last-child)::after {
    content: ''; position: absolute; top: 58px; right: -1.6rem; width: 1.7rem; border-top: 2px dashed var(--orange);
  }
  .etape { overflow: visible; }
}
</style>
