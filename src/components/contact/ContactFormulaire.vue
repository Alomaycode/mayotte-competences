<script setup>
// =============================================================================
// Formulaire de contact : reprise de ContactForm.vue (Eureka preprod).
//
// Comme sur Eureka, il n'y a pas encore d'API pour les messages : l'envoi
// ouvre la messagerie du visiteur avec un e-mail déjà rédigé à l'adresse de
// contact de l'agence. Avantage RGPD : aucune donnée n'est envoyée à un
// serveur par le site, le visiteur garde la main sur l'envoi.
// À droite : raccourcis vers les formulaires dédiés (CV, demande de personnel).
// =============================================================================
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import { SITE } from '../../config/site.js'

const OBJETS = ['Besoin de personnel', 'Recrutement CDD ou CDI', "Recherche d'emploi", 'Informations sur nos services', 'Autre demande']

const f = reactive({ prenom: '', nom: '', societe: '', email: '', telephone: '', objet: OBJETS[0], message: '' })
const accord = ref(false)
const envoye = ref(false)

// Réseaux sociaux renseignés dans src/config/site.js
const reseaux = [
  { libelle: 'LinkedIn', lien: SITE.reseaux.linkedin, icone: 'bi-linkedin' },
  { libelle: 'Facebook', lien: SITE.reseaux.facebook, icone: 'bi-facebook' }
].filter((r) => r.lien)

function envoyer() {
  const lignes = [
    'Bonjour,',
    '',
    f.message.trim(),
    '',
    '—',
    `${f.prenom} ${f.nom}`.trim(),
    f.societe.trim() || null,
    f.email.trim(),
    f.telephone.trim() || null
  ].filter((l) => l !== null)
  const sujet = `${f.objet} : ${f.prenom} ${f.nom}`.trim()
  // encodeURIComponent : le texte saisi ne peut pas modifier l'adresse ni ajouter de destinataire
  window.location.href = `mailto:${SITE.contact.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(lignes.join('\n'))}`
  envoye.value = true
}
</script>

<template>
  <section id="ecrire" class="section ecrire" aria-labelledby="ecrire-titre">
    <div class="container ecrire__grille">
      <form class="formulaire" @submit.prevent="envoyer">
        <h2 id="ecrire-titre">Envoyez-nous un message</h2>
        <p class="formulaire__intro">Nous vous répondons dans les meilleurs délais.</p>

        <fieldset class="objets">
          <legend>Votre demande concerne</legend>
          <div class="objets__choix">
            <label v-for="o in OBJETS" :key="o" class="pastille">
              <input v-model="f.objet" type="radio" name="objet" :value="o" />
              <span>{{ o }}</span>
            </label>
          </div>
        </fieldset>

        <div class="grille">
          <div class="champ">
            <label for="prenom">Prénom <span aria-hidden="true">*</span></label>
            <input id="prenom" v-model="f.prenom" type="text" required maxlength="100" autocomplete="given-name" />
          </div>
          <div class="champ">
            <label for="nom">Nom <span aria-hidden="true">*</span></label>
            <input id="nom" v-model="f.nom" type="text" required maxlength="100" autocomplete="family-name" />
          </div>
          <div class="champ">
            <label for="email">Adresse e-mail <span aria-hidden="true">*</span></label>
            <input id="email" v-model="f.email" type="email" required maxlength="254" autocomplete="email" />
          </div>
          <div class="champ">
            <label for="telephone">Téléphone</label>
            <input id="telephone" v-model="f.telephone" type="tel" maxlength="30" autocomplete="tel" />
          </div>
          <div class="champ champ--large">
            <label for="societe">Entreprise <span class="champ__facultatif">(si vous écrivez pour une entreprise)</span></label>
            <input id="societe" v-model="f.societe" type="text" maxlength="255" autocomplete="organization" />
          </div>
          <div class="champ champ--large">
            <label for="message">Votre message <span aria-hidden="true">*</span></label>
            <textarea id="message" v-model="f.message" rows="6" required maxlength="4000" placeholder="Dites-nous en quelques lignes ce dont vous avez besoin."></textarea>
          </div>
        </div>

        <label class="accord">
          <input v-model="accord" type="checkbox" required />
          <span>
            J'accepte que mes informations soient utilisées pour être recontacté(e) au sujet de ma demande
            (<RouterLink to="/confidentialite">politique de confidentialité</RouterLink>). <span aria-hidden="true">*</span>
          </span>
        </label>

        <div class="envoi">
          <button type="submit" class="btn btn-marque envoi__bouton">Envoyer mon message <i class="bi bi-arrow-right" aria-hidden="true"></i></button>
          <p class="envoi__note"><span aria-hidden="true">*</span> Champs obligatoires</p>
        </div>

        <p v-if="envoye" class="message" role="status">
          Votre messagerie s'ouvre avec le message déjà rédigé : il ne reste qu'à l'envoyer. Si rien ne s'ouvre,
          écrivez-nous à <a :href="`mailto:${SITE.contact.email}`">{{ SITE.contact.email }}</a> ou appelez le
          <a :href="`tel:${SITE.contact.telephoneE164}`">{{ SITE.contact.telephone }}</a>.
        </p>
      </form>

      <!-- Raccourcis vers les formulaires dédiés, plus complets que le message libre -->
      <aside class="raccourcis" aria-labelledby="raccourcis-titre">
        <h2 id="raccourcis-titre" class="raccourcis__titre">Aller plus vite</h2>
        <RouterLink class="raccourci raccourci--candidat" to="/candidats/#candidature">
          <span class="raccourci__qui">Vous cherchez un emploi ?</span>
          <strong>Déposez votre CV</strong>
          <span class="raccourci__texte">Inscription gratuite et accès aux offres d'intérim, de CDD et de CDI.</span>
          <span class="raccourci__fleche" aria-hidden="true"><i class="bi bi-arrow-right"></i></span>
        </RouterLink>
        <RouterLink class="raccourci raccourci--entreprise" to="/entreprises/#demande">
          <span class="raccourci__qui">Vous recrutez ?</span>
          <strong>Déposez une demande de personnel</strong>
          <span class="raccourci__texte">Décrivez le poste, le contrat et la date : un conseiller vous rappelle.</span>
          <span class="raccourci__fleche" aria-hidden="true"><i class="bi bi-arrow-right"></i></span>
        </RouterLink>

        <div v-if="reseaux.length" class="reseaux">
          <p>Suivez ALOMAYJOB Compétences</p>
          <ul>
            <li v-for="r in reseaux" :key="r.lien">
              <a :href="r.lien" target="_blank" rel="noopener">
                <i class="bi" :class="r.icone" aria-hidden="true"></i> {{ r.libelle }}<span class="visually-hidden"> (nouvel onglet)</span>
              </a>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.ecrire { background: var(--sable); }
.ecrire__grille {
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  gap: clamp(24px, 4vw, 48px);
  align-items: start;
}

.formulaire {
  display: grid;
  gap: 22px;
  padding: clamp(22px, 3.6vw, 44px);
  border-radius: var(--rayon-l);
  background: #fff;
  box-shadow: 0 30px 60px -40px rgba(11, 59, 64, 0.4);
}
.formulaire h2 { margin: 0; font-size: clamp(1.6rem, 2.6vw, 2.1rem); font-weight: 800; }
.formulaire__intro { margin: -14px 0 0; color: var(--texte-doux); }

.objets { margin: 0; padding: 0; border: 0; min-width: 0; }
.objets legend { float: none; width: auto; padding: 0; margin-bottom: 10px; font-size: 1rem; font-weight: 600; color: var(--turquoise-nuit); }
.objets__choix { display: flex; flex-wrap: wrap; gap: 8px; }
.pastille input { position: absolute; opacity: 0; pointer-events: none; }
.pastille span {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 16px;
  border: 1.5px solid var(--trait);
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.96rem;
  color: var(--turquoise-nuit);
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease;
}
.pastille span:hover { border-color: var(--turquoise-fonce); }
.pastille input:checked + span { background: var(--turquoise-fonce); border-color: var(--turquoise-fonce); color: #fff; }
.pastille input:focus-visible + span { outline: 3px solid var(--orange); outline-offset: 3px; }

.grille { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 20px; }
.champ { display: grid; gap: 8px; min-width: 0; align-content: start; }
.champ--large { grid-column: 1 / -1; }
.champ label { font-weight: 600; color: var(--turquoise-nuit); font-size: 0.98rem; }
.champ__facultatif { font-weight: 400; color: var(--texte-doux); }
.champ input, .champ textarea {
  width: 100%;
  min-height: 50px;
  padding: 11px 16px;
  border: 1.5px solid var(--trait);
  border-radius: var(--rayon-s);
  background: var(--sable);
  font: inherit;
  color: var(--encre);
  transition: border-color .15s ease, background-color .15s ease, box-shadow .15s ease;
}
.champ textarea { resize: vertical; min-height: 150px; }
.champ input:focus, .champ textarea:focus { border-color: var(--turquoise-fonce); background: #fff; outline: none; box-shadow: 0 0 0 3px var(--turquoise-pale); }
.champ input:user-invalid, .champ textarea:user-invalid { border-color: #c4321f; }

.accord { display: flex; gap: 12px; align-items: flex-start; font-size: 0.96rem; color: var(--texte-doux); cursor: pointer; }
.accord input { flex-shrink: 0; width: 22px; height: 22px; margin: 1px 0 0; accent-color: var(--turquoise-fonce); }

.envoi { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.envoi__bouton { min-width: 260px; justify-content: center; }
.envoi__note { margin: 0; font-size: 0.9rem; color: var(--texte-doux); }

.message { margin: 0; padding: 14px 18px; border-radius: var(--rayon-s); background: #eaf7ef; color: #13693a; font-weight: 600; }
.message a { color: inherit; }

/* Raccourcis */
.raccourcis { position: sticky; top: calc(var(--hauteur-entete) + 24px); display: grid; gap: 16px; }
.raccourcis__titre { margin: 0; font-size: 1.25rem; font-weight: 700; }
.raccourci {
  position: relative;
  display: grid;
  gap: 4px;
  padding: 24px;
  border-radius: var(--rayon-l);
  text-decoration: none;
  transition: transform .2s ease;
}
.raccourci:hover { transform: translateY(-3px); }
.raccourci--candidat { background: var(--turquoise-nuit); color: #cfe3e4; }
.raccourci--candidat strong { color: #fff; }
.raccourci--entreprise { background: var(--turquoise-pale); color: var(--texte-doux); border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 64px; }
.raccourci--entreprise strong { color: var(--turquoise-nuit); }
.raccourci__qui { font-size: 0.9rem; font-weight: 600; }
.raccourci--candidat .raccourci__qui { color: #ffc49b; }
.raccourci--entreprise .raccourci__qui { color: var(--turquoise-fonce); }
.raccourci strong { font-family: var(--police-titres); font-size: 1.2rem; line-height: 1.2; padding-right: 48px; }
.raccourci__texte { margin-top: 4px; font-size: 0.95rem; }
.raccourci__fleche {
  position: absolute;
  top: 22px;
  right: 22px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--orange);
  color: #fff;
  transition: transform .2s ease;
}
.raccourci:hover .raccourci__fleche { transform: translateX(3px); }
.raccourci--candidat:focus-visible { outline-color: #ffc49b; }

.reseaux { margin-top: 8px; padding-top: 18px; border-top: 1px solid var(--trait); }
.reseaux p { margin: 0; font-weight: 600; color: var(--turquoise-nuit); }
.reseaux ul { list-style: none; display: flex; flex-wrap: wrap; gap: 8px 20px; margin: 8px 0 0; padding: 0; }
.reseaux a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-bottom: 5px;
  font-family: var(--police-titres);
  font-weight: 700;
  color: var(--turquoise-fonce);
  text-decoration: none;
  background: linear-gradient(var(--orange), var(--orange)) left bottom / 28px 3px no-repeat;
  transition: background-size .25s ease;
}
.reseaux a:hover { background-size: 100% 3px; }

@media (max-width: 960px) {
  .ecrire__grille { grid-template-columns: 1fr; }
  .raccourcis { position: static; grid-template-columns: 1fr 1fr; }
  .raccourcis__titre, .reseaux { grid-column: 1 / -1; }
}
@media (max-width: 600px) {
  .grille, .raccourcis { grid-template-columns: 1fr; }
  .envoi__bouton { width: 100%; min-width: 0; }
}
</style>
