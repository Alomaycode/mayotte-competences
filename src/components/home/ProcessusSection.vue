<script setup>
// =============================================================================
// Processus de recrutement en 3 étapes.
// Section volontairement différente des autres : fond sombre turquoise (elle
// rythme la page entre deux sections claires), texte à gauche, frise verticale
// à droite reliée par un trait dégradé turquoise → orange (couleurs du logo).
// Une liste ordonnée (<ol>) garde l'ordre des étapes pour les lecteurs d'écran.
// =============================================================================
const etapes = [
  {
    titre: 'Prise de contact',
    icone: 'bi-chat-dots',
    repere: 'En ligne ou à l’agence',
    texte: 'Vous déposez votre CV en ligne ou passez directement à l’agence pour présenter votre situation.'
  },
  {
    titre: 'Entretien & sélection',
    icone: 'bi-people',
    repere: 'Échange personnalisé',
    texte: 'Nous échangeons sur vos compétences, vos envies et vos disponibilités, puis nous vous proposons des missions adaptées.'
  },
  {
    titre: 'Mise en mission & suivi',
    icone: 'bi-rocket-takeoff',
    repere: 'Suivi régulier',
    texte: 'Vous démarrez votre mission et nous restons à vos côtés, avec un suivi régulier auprès de vous et de l’entreprise.'
  }
]
</script>

<template>
  <section class="processus" aria-labelledby="processus-titre">
    <div class="container">
      <div class="row gy-5 gx-lg-5 align-items-start">
        <!-- Colonne de gauche : titre et appel à l'action (reste visible au défilement sur grand écran) -->
        <div class="col-lg-5 processus__intro">
          <p class="processus__surtitre">Processus de recrutement</p>
          <h2 id="processus-titre" class="processus__titre">
            Un parcours <span>simple</span>, de la première rencontre à la mission
          </h2>
          <p class="processus__chapo">
            Nous accompagnons les candidats à chaque étape de leur parcours, avec une approche humaine et une
            excellente connaissance du marché mahorais.
          </p>
          <RouterLink to="/candidats" class="btn btn-marque">
            Commencer maintenant <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>

        <!-- Frise des étapes -->
        <div class="col-lg-7">
          <ol class="frise">
            <li v-for="(etape, i) in etapes" :key="etape.titre" class="frise__etape">
              <span class="frise__point" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
              <article class="frise__carte">
                <div class="frise__entete">
                  <span class="frise__icone" aria-hidden="true"><i class="bi" :class="etape.icone"></i></span>
                  <div>
                    <p class="frise__repere">Étape {{ i + 1 }} · {{ etape.repere }}</p>
                    <h3 class="frise__titre">{{ etape.titre }}</h3>
                  </div>
                </div>
                <p class="frise__texte">{{ etape.texte }}</p>
              </article>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.processus {
  position: relative; overflow: hidden; isolation: isolate;
  padding-block: clamp(4.5rem, 9vw, 7rem);
  color: rgba(255, 255, 255, .85);
  background:
    radial-gradient(600px circle at 0% 0%, rgba(31, 161, 168, .35), transparent 60%),
    radial-gradient(500px circle at 100% 100%, rgba(234, 105, 20, .22), transparent 60%),
    var(--turquoise-nuit);
}
/* Fine trame de points en fond : donne de la profondeur sans image à charger */
.processus::before {
  content: ''; position: absolute; inset: 0; z-index: -1; opacity: .35;
  background-image: radial-gradient(rgba(255, 255, 255, .18) 1px, transparent 1px);
  background-size: 22px 22px;
  mask-image: linear-gradient(180deg, transparent, #000 30%, #000 70%, transparent);
}

/* ---------- Colonne de gauche ---------- */
@media (min-width: 992px) { .processus__intro { position: sticky; top: calc(var(--hauteur-entete) + 2rem); } }
.processus__surtitre {
  display: inline-flex; align-items: center; gap: .6rem; margin-bottom: 1rem;
  font-family: var(--police-titres); font-weight: 700; font-size: .85rem; letter-spacing: .12em; text-transform: uppercase;
  color: #8fd9dd;
}
.processus__surtitre::before { content: ''; width: 34px; height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--turquoise) 0 55%, transparent 55% 65%, var(--orange) 65% 100%); }
.processus__titre { color: #fff; font-weight: 800; font-size: clamp(1.9rem, 3.6vw, 2.8rem); line-height: 1.12; margin-bottom: 1.2rem; }
.processus__titre span { color: var(--orange); }
.processus__chapo { font-size: 1.08rem; line-height: 1.7; margin-bottom: 2rem; max-width: 44ch; }

/* ---------- Frise ---------- */
.frise { --taille-point: 56px; position: relative; list-style: none; margin: 0; padding: 0; display: grid; gap: 1.5rem; }
/* Trait vertical dégradé qui relie un point au suivant (rien sous la dernière étape) */
.frise__etape:not(:last-child)::before {
  content: ''; position: absolute; left: calc(var(--taille-point) / 2 - 1.5px);
  top: var(--taille-point); bottom: -1.5rem; width: 3px; border-radius: 3px;
  background: linear-gradient(180deg, var(--turquoise), color-mix(in srgb, var(--turquoise) 50%, var(--orange)));
}
.frise__etape:nth-child(2)::before { background: linear-gradient(180deg, color-mix(in srgb, var(--turquoise) 50%, var(--orange)), var(--orange)); }
.frise__etape { position: relative; display: grid; grid-template-columns: var(--taille-point) 1fr; gap: 1.25rem; align-items: start; }

.frise__point {
  position: relative; z-index: 1; display: grid; place-items: center;
  width: var(--taille-point); height: var(--taille-point); border-radius: 50%;
  font-family: var(--police-titres); font-weight: 800; font-size: 1.05rem; color: #fff;
  background: var(--turquoise-nuit); border: 3px solid var(--turquoise);
  box-shadow: 0 0 0 6px rgba(31, 161, 168, .15);
}
.frise__etape:nth-child(2) .frise__point { border-color: color-mix(in srgb, var(--turquoise) 50%, var(--orange)); box-shadow: 0 0 0 6px rgba(140, 133, 94, .18); }
.frise__etape:nth-child(3) .frise__point { border-color: var(--orange); box-shadow: 0 0 0 6px rgba(234, 105, 20, .18); }

/* Carte « verre dépoli » */
.frise__carte {
  padding: 1.5rem 1.6rem; border-radius: var(--rayon-l);
  background: rgba(255, 255, 255, .06); border: 1px solid rgba(255, 255, 255, .12);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  transition: transform .25s ease, background-color .25s ease, border-color .25s ease;
}
.frise__etape:hover .frise__carte { transform: translateX(6px); background: rgba(255, 255, 255, .1); border-color: rgba(255, 255, 255, .25); }

.frise__entete { display: flex; align-items: center; gap: 1rem; margin-bottom: .8rem; }
.frise__icone {
  flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 14px;
  background: linear-gradient(135deg, var(--turquoise), var(--turquoise-fonce)); color: #fff; font-size: 1.35rem;
}
.frise__etape:nth-child(3) .frise__icone { background: linear-gradient(135deg, var(--orange), var(--orange-bouton)); }
.frise__repere { margin: 0 0 .15rem; font-size: .8rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: #8fd9dd; }
.frise__titre { margin: 0; color: #fff; font-size: 1.3rem; font-weight: 700; }
.frise__texte { margin: 0; line-height: 1.65; }

@media (max-width: 575.98px) {
  .frise { --taille-point: 44px; }
  .frise__point { font-size: .9rem; }
  .frise__etape { gap: .9rem; }
  .frise__carte { padding: 1.2rem; }
  .frise__icone { display: none; } /* plus de place pour le texte sur petit écran */
}
</style>
