<script setup>
// =============================================================================
// Formulaire de candidature. Repris de CandidatForm.vue (Eureka preprod).
//
// Trois cas :
// - page Candidats, sans offre : dépôt de CV (création du compte candidat) ;
// - avec une offre (fiche d'offre, ou ?offre={id}) : création du compte et
//   candidature à l'offre en un seul envoi ;
// - candidat déjà connecté qui postule : un clic, son CV enregistré est joint.
//
// Données personnelles (RGPD) : elles partent directement du navigateur vers
// l'API Eureka (HTTPS), avec l'en-tête X-Site qui indique ce site d'origine.
// Rien n'est gardé dans le navigateur, sauf le jeton d'un candidat connecté.
// Le CV est contrôlé avant l'envoi (type et taille) ; l'API le contrôle aussi.
// =============================================================================
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ETAPES } from '../../config/etapes.js'
import { SITE } from '../../config/site.js'
import { inscrireCandidat, postulerConnecte, postulerVisiteur } from '../../services/eurekaApi.js'
import { useCompteCandidat } from '../../composables/useCompteCandidat.js'
import { useOffres } from '../../composables/useOffres.js'
import { useCommunes } from '../../composables/useCommunes.js'
import ImageAdaptee from '../commun/ImageAdaptee.vue'
import VisuelSecteur from '../commun/VisuelSecteur.vue'

const props = defineProps({ offre: { type: Object, default: null } })
const emit = defineEmits(['connexion'])

const { session, deconnexion, jeton } = useCompteCandidat()
const { offres, offreChoisie } = useOffres()
const { communes } = useCommunes()

// Offre visée : celle de la fiche, sinon celle choisie dans la liste
const cible = computed(() => props.offre ?? offreChoisie.value)
// Candidat connecté qui postule à une offre : pas de formulaire, son CV par défaut est joint
const modeConnecte = computed(() => Boolean(session.value && cible.value))
const termine = ref(false)

// Arrivée avec ?offre={identifiant} : on présélectionne l'offre.
// Sur une page pré-rendue, la route n'a pas encore sa query à l'hydratation :
// on lit l'adresse du navigateur, puis on suit les changements de route.
const route = useRoute()
function choisirDepuisAdresse(valeur) {
  const id = typeof valeur === 'string' ? valeur.toLowerCase() : ''
  const trouvee = id ? offres.value.find((o) => o.id === id) : undefined
  if (trouvee) offreChoisie.value = trouvee
}
onMounted(() => choisirDepuisAdresse(new URLSearchParams(window.location.search).get('offre')))
watch(() => route.query.offre, choisirDepuisAdresse)

const champs = reactive({ email: '', motDePasse: '', nom: '', prenom: '', telephone: '', commune: '', message: '' })
const accord = ref(false)
const voirMotDePasse = ref(false)

// ---------- CV ----------
const TYPES_CV = ['.pdf', '.doc', '.docx']
const TAILLE_MAX_CV = 5 * 1024 * 1024 // 5 Mo, comme l'API (DocumentRules.MaxFileSize)
const champCv = ref(null)
const nomCv = ref('')
const survol = ref(false)

function surFichier() {
  nomCv.value = champCv.value?.files?.[0]?.name ?? ''
}
function surDepot(e) {
  survol.value = false
  const fichiers = e.dataTransfer?.files
  if (!fichiers?.length || !champCv.value) return
  champCv.value.files = fichiers
  surFichier()
}
/** Message d'erreur si le CV ne convient pas, sinon chaîne vide. */
function verifierCv(fichier) {
  if (!fichier) return "Ajoutez votre CV (PDF, DOC ou DOCX) avant d'envoyer votre candidature."
  const extension = fichier.name.slice(fichier.name.lastIndexOf('.')).toLowerCase()
  if (!TYPES_CV.includes(extension)) return 'Votre CV doit être un fichier PDF, DOC ou DOCX.'
  if (fichier.size > TAILLE_MAX_CV) return 'Votre CV dépasse 5 Mo : enregistrez-le en PDF plus léger, puis réessayez.'
  return ''
}

// ---------- Envoi ----------
const envoi = ref(false)
const statut = ref(null) // { type: 'ok' | 'erreur', texte }
// Adresse déjà inscrite : on propose de se connecter pour postuler en un clic
const emailPris = ref(false)

function echec(err) {
  if (err?.code === 'already_applied') {
    termine.value = true
    statut.value = { type: 'ok', texte: 'Vous avez déjà postulé à cette offre : votre candidature est bien entre nos mains.' }
    return
  }
  if (err?.statut === 401) {
    deconnexion()
    statut.value = { type: 'erreur', texte: 'Votre session a expiré. Connectez-vous à nouveau pour postuler.' }
    return
  }
  if (/email est déjà utilisé/i.test(err?.message ?? '')) {
    emailPris.value = true
    statut.value = {
      type: 'erreur',
      texte: 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous pour postuler avec votre CV enregistré.'
    }
    return
  }
  statut.value = {
    type: 'erreur',
    texte: `L'envoi n'a pas abouti : ${err?.message || 'erreur inconnue'}. Réessayez ou appelez-nous au ${SITE.contact.telephone}.`
  }
}

/** Candidat connecté : un clic, avec son CV par défaut. */
async function envoyerConnecte() {
  if (!cible.value) return
  statut.value = null
  envoi.value = true
  try {
    await postulerConnecte(cible.value.id, champs.message, jeton())
    termine.value = true
    statut.value = {
      type: 'ok',
      texte: `Votre candidature à l'offre « ${cible.value.titre} » est envoyée. Un conseiller ALOMAYJOB Compétences l'étudie et vous recontacte.`
    }
    champs.message = ''
  } catch (err) {
    echec(err)
  } finally {
    envoi.value = false
  }
}

async function envoyer() {
  statut.value = null
  emailPris.value = false
  const cv = champCv.value?.files?.[0]
  const erreurCv = verifierCv(cv)
  if (erreurCv) {
    statut.value = { type: 'erreur', texte: erreurCv }
    return
  }

  // Les noms des champs doivent correspondre exactement à ceux attendus par l'API
  const fd = new FormData()
  fd.append('Email', champs.email.trim())
  fd.append('Password', champs.motDePasse)
  fd.append('FirstName', champs.prenom.trim())
  fd.append('LastName', champs.nom.trim())
  fd.append('Phone', champs.telephone.trim())
  fd.append('Commune', champs.commune.trim())
  fd.append('cvFile', cv)
  // Case de consentement : l'API refuse l'inscription sans elle
  fd.append('AcceptTerms', String(accord.value))
  // Avec une offre, le message accompagne la candidature ; sans offre, il présente le profil
  if (cible.value) fd.append('message', champs.message.trim())
  else fd.append('Summary', champs.message.trim())

  const offre = cible.value
  envoi.value = true
  try {
    if (offre) await postulerVisiteur(offre.id, fd)
    else await inscrireCandidat(fd)
    termine.value = Boolean(offre)
    statut.value = {
      type: 'ok',
      texte: offre
        ? `Votre compte est créé et votre candidature à l'offre « ${offre.titre} » est envoyée. Un conseiller ALOMAYJOB Compétences vous recontacte rapidement.`
        : "Votre CV est bien enregistré. Notre équipe vous recontacte dès qu'une mission correspond à votre profil."
    }
    // On vide le formulaire : les données ne restent pas affichées à l'écran
    Object.assign(champs, { email: '', motDePasse: '', nom: '', prenom: '', telephone: '', commune: '', message: '' })
    accord.value = false
    if (!props.offre) offreChoisie.value = null
    if (champCv.value) champCv.value.value = ''
    nomCv.value = ''
  } catch (err) {
    echec(err)
  } finally {
    // Le mot de passe n'est jamais conservé
    champs.motDePasse = ''
    envoi.value = false
  }
}
</script>

<template>
  <section :id="offre ? 'postuler' : 'candidature'" class="section candidature" aria-labelledby="candidature-titre">
    <div class="container candidature__grille">
      <!-- Colonne d'accompagnement : ce qui se passe après l'envoi -->
      <aside class="aide">
        <p class="surtitre">Candidature</p>
        <h2 id="candidature-titre">{{ offre ? 'Postuler à cette offre' : 'Déposer mon CV' }}</h2>
        <p v-if="offre" class="aide__chapeau">
          Votre candidature est transmise à un conseiller ALOMAYJOB Compétences, qui étudie votre profil avant de vous
          présenter à l'entreprise.
        </p>
        <p v-else class="aide__chapeau">
          Inscrivez-vous en quelques minutes : votre CV rejoint notre vivier et nous vous proposons les missions qui
          vous correspondent.
        </p>
        <!-- Pour une offre : le même visuel que sa carte dans la liste ; sinon, l'exemple de CV -->
        <div v-if="offre" class="aide__image aide__visuel">
          <VisuelSecteur :domaine="offre.domaine" />
        </div>
        <ImageAdaptee
          v-else
          class="aide__image"
          nom="cv_exemple"
          :largeurs="[640, 800]"
          alt="Exemple de CV clair et bien structuré posé sur un bureau"
          sizes="(max-width: 900px) 100vw, 40vw"
        />
        <h3 class="aide__titre">Et ensuite ?</h3>
        <ol class="aide__etapes">
          <li v-for="e in ETAPES" :key="e.titre">
            <strong>{{ e.titre }}</strong>
            <span>{{ e.texte }}</span>
          </li>
        </ol>
      </aside>

      <!-- Candidature envoyée : confirmation à la place du formulaire -->
      <div v-if="termine" class="formulaire formulaire--fini" role="status">
        <span class="fini__icone" aria-hidden="true"><i class="bi bi-check-lg"></i></span>
        <p class="fini__texte">{{ statut?.texte }}</p>
        <p class="fini__suite">Un conseiller vous appelle ou vous écrit pour la suite. Pensez à surveiller votre téléphone.</p>
        <div class="fini__actions">
          <RouterLink class="btn btn-contour" to="/candidats/#offres">Voir les autres offres</RouterLink>
        </div>
      </div>

      <!-- Candidat connecté : candidature en un clic -->
      <form v-else-if="modeConnecte" class="formulaire" :aria-busy="envoi" @submit.prevent="envoyerConnecte">
        <div class="offre-choisie">
          <p>
            Vous postulez à l'offre<br />
            <strong>{{ cible.titre }}</strong><template v-if="cible.commune"> · {{ cible.commune }}</template>
            <span class="offre-choisie__ref">Réf. {{ cible.ref }}</span>
          </p>
        </div>
        <p class="connecte">
          Connecté avec <strong>{{ session.email }}</strong>. Votre CV enregistré sera joint à la candidature.
          <button type="button" class="lien-bouton" @click="deconnexion">Ce n'est pas vous ?</button>
        </p>
        <div class="champ">
          <label for="message-connecte">Message au conseiller <span class="champ__facultatif">(facultatif)</span></label>
          <textarea
            id="message-connecte"
            v-model="champs.message"
            rows="5"
            maxlength="2000"
            placeholder="Pourquoi ce poste vous intéresse, vos disponibilités…"
            :disabled="envoi"
          ></textarea>
        </div>
        <div class="envoi">
          <button type="submit" class="btn btn-marque envoi__bouton" :disabled="envoi">
            <span v-if="envoi" class="roue" aria-hidden="true"></span>
            {{ envoi ? 'Envoi en cours…' : 'Envoyer ma candidature' }}
          </button>
        </div>
        <p v-if="statut" class="message" :class="`message--${statut.type}`" role="alert">{{ statut.texte }}</p>
      </form>

      <form v-else class="formulaire" :aria-busy="envoi" @submit.prevent="envoyer">
        <div v-if="cible" class="offre-choisie">
          <p>
            Vous postulez à l'offre<br />
            <strong>{{ cible.titre }}</strong><template v-if="cible.commune"> · {{ cible.commune }}</template>
            <span class="offre-choisie__ref">Réf. {{ cible.ref }}</span>
          </p>
          <button v-if="!offre" type="button" class="offre-choisie__retirer" @click="offreChoisie = null">
            <i class="bi bi-x-lg" aria-hidden="true"></i><span class="visually-hidden">Retirer cette offre</span>
          </button>
        </div>

        <p v-if="cible" class="deja-inscrit">
          Déjà inscrit ?
          <button type="button" class="lien-bouton" @click="emit('connexion')">Connectez-vous pour postuler en un clic</button>
        </p>

        <fieldset class="bloc" :disabled="envoi">
          <legend><span class="bloc__num">1</span> Mon accès candidat</legend>
          <div class="grille">
            <div class="champ">
              <label for="email">Adresse e-mail <span aria-hidden="true">*</span></label>
              <input id="email" v-model="champs.email" type="email" required maxlength="254" autocomplete="email" placeholder="exemple@mail.com" />
            </div>
            <div class="champ">
              <label for="mot-de-passe">Mot de passe <span aria-hidden="true">*</span></label>
              <div class="mdp">
                <input
                  id="mot-de-passe"
                  v-model="champs.motDePasse"
                  :type="voirMotDePasse ? 'text' : 'password'"
                  required
                  minlength="8"
                  maxlength="128"
                  autocomplete="new-password"
                  aria-describedby="mot-de-passe-aide"
                />
                <button type="button" class="mdp__voir" :aria-pressed="voirMotDePasse" @click="voirMotDePasse = !voirMotDePasse">
                  {{ voirMotDePasse ? 'Masquer' : 'Afficher' }}
                </button>
              </div>
              <p id="mot-de-passe-aide" class="champ__aide">8 caractères minimum, pour postuler ensuite en un clic.</p>
            </div>
          </div>
        </fieldset>

        <fieldset class="bloc" :disabled="envoi">
          <legend><span class="bloc__num">2</span> Mes coordonnées</legend>
          <div class="grille">
            <div class="champ">
              <label for="prenom">Prénom <span aria-hidden="true">*</span></label>
              <input id="prenom" v-model="champs.prenom" type="text" required maxlength="100" autocomplete="given-name" />
            </div>
            <div class="champ">
              <label for="nom">Nom <span aria-hidden="true">*</span></label>
              <input id="nom" v-model="champs.nom" type="text" required maxlength="100" autocomplete="family-name" />
            </div>
            <div class="champ">
              <label for="telephone">Téléphone <span aria-hidden="true">*</span></label>
              <input id="telephone" v-model="champs.telephone" type="tel" required maxlength="30" autocomplete="tel" placeholder="06 39 00 00 00" />
            </div>
            <div class="champ">
              <label for="commune">Commune <span aria-hidden="true">*</span></label>
              <select id="commune" v-model="champs.commune" required autocomplete="address-level2">
                <option value="" disabled>Choisir…</option>
                <option v-for="c in communes" :key="c.id" :value="c.name">{{ c.name }}</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset class="bloc" :disabled="envoi">
          <legend><span class="bloc__num">3</span> Mon CV et mon message</legend>
          <div
            class="depot"
            :class="{ 'est-survole': survol, 'est-rempli': nomCv }"
            @dragover.prevent="survol = true"
            @dragleave="survol = false"
            @drop.prevent="surDepot"
          >
            <input id="cv" ref="champCv" type="file" name="cv" accept=".pdf,.doc,.docx" class="depot__input" @change="surFichier" />
            <label for="cv" class="depot__zone">
              <i class="bi bi-file-earmark-arrow-up depot__icone" aria-hidden="true"></i>
              <span v-if="nomCv" class="depot__nom">{{ nomCv }}</span>
              <span v-else class="depot__texte"><strong>Choisir mon CV</strong> ou le glisser ici</span>
              <span class="depot__aide">{{ nomCv ? 'Cliquez pour changer de fichier' : 'PDF, DOC ou DOCX, 5 Mo maximum *' }}</span>
            </label>
          </div>

          <div class="champ">
            <label for="message">Message ou lettre de motivation <span class="champ__facultatif">(facultatif)</span></label>
            <textarea id="message" v-model="champs.message" rows="5" maxlength="2000" placeholder="Parlez-nous de vous, de votre expérience et du poste que vous recherchez."></textarea>
          </div>
        </fieldset>

        <label class="accord">
          <input v-model="accord" type="checkbox" required :disabled="envoi" />
          <span>
            J'accepte que mes informations soient utilisées par ALOMAYJOB Compétences pour traiter ma candidature
            (<RouterLink to="/confidentialite">politique de confidentialité</RouterLink>). <span aria-hidden="true">*</span>
          </span>
        </label>

        <div class="envoi">
          <button type="submit" class="btn btn-marque envoi__bouton" :disabled="envoi">
            <span v-if="envoi" class="roue" aria-hidden="true"></span>
            {{ envoi ? 'Envoi en cours…' : 'Envoyer ma candidature' }}
          </button>
          <p class="envoi__note"><span aria-hidden="true">*</span> Champs obligatoires</p>
        </div>

        <p v-if="statut" class="message" :class="`message--${statut.type}`" role="alert">
          {{ statut.texte }}
          <button v-if="emailPris" type="button" class="lien-bouton message__action" @click="emit('connexion', champs.email.trim())">
            Me connecter
          </button>
        </p>
      </form>
    </div>
  </section>
</template>

<style scoped>
/* Fond turquoise pâle : la section se détache de la liste des offres (fond très clair)
   et la carte blanche du formulaire ressort dessus. */
.candidature { background: var(--turquoise-pale); }

.candidature__grille {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: clamp(32px, 5vw, 72px);
  align-items: start;
}

.aide { position: sticky; top: calc(var(--hauteur-entete) + 24px); }
.aide h2 { font-size: clamp(1.8rem, 3.4vw, 2.6rem); font-weight: 800; }
.aide__chapeau { margin: 12px 0 0; font-size: 1.08rem; color: var(--texte-doux); }
.aide__image { display: block; margin-top: 28px; }
.aide__image :deep(img) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9; /* format de la photo : affichée entière */
  object-fit: cover;
  border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 96px;
}
/* Visuel du secteur de l'offre : même format et même découpe que la photo */
.aide__visuel { position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--rayon-l) var(--rayon-l) var(--rayon-l) 96px; }
.aide__titre { margin-top: 32px; font-size: 1.3rem; font-weight: 700; }
.aide__etapes { counter-reset: etape; list-style: none; display: grid; gap: 16px; margin: 16px 0 0; padding: 0; }
.aide__etapes li { counter-increment: etape; position: relative; display: grid; gap: 2px; padding-left: 48px; color: var(--texte-doux); font-size: 0.98rem; }
.aide__etapes li::before {
  content: counter(etape);
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--turquoise-nuit);
  color: #ffc49b;
  font-family: var(--police-titres);
  font-weight: 800;
}
.aide__etapes strong { font-family: var(--police-titres); color: var(--turquoise-nuit); font-size: 1.05rem; }

/* Formulaire : une grande carte en blocs numérotés */
.formulaire {
  display: grid;
  gap: 8px;
  padding: clamp(20px, 3.4vw, 40px);
  border-radius: var(--rayon-l);
  background: #fff;
  box-shadow: 0 30px 60px -36px rgba(11, 59, 64, 0.4);
}

.offre-choisie {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
  padding: 16px 18px;
  border-radius: var(--rayon-s);
  border-left: 5px solid var(--orange);
  background: var(--orange-pale);
  color: var(--turquoise-nuit);
}
.offre-choisie p { margin: 0; }
.offre-choisie strong { font-family: var(--police-titres); font-size: 1.1rem; }
.offre-choisie__ref { font-size: 0.88rem; opacity: 0.8; }
.offre-choisie__retirer {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(11, 59, 64, 0.08);
  color: var(--turquoise-nuit);
  cursor: pointer;
}
.offre-choisie__retirer:hover { background: var(--turquoise-nuit); color: #fff; }

.deja-inscrit, .connecte { margin: 4px 0 18px; color: var(--texte-doux); }
.connecte strong { color: var(--turquoise-nuit); }
.lien-bouton {
  padding: 0;
  margin-left: 4px;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 700;
  color: var(--turquoise-fonce);
  text-decoration: underline;
  text-underline-offset: 0.18em;
  cursor: pointer;
}
.message__action { display: inline; color: inherit; }
.formulaire > .champ { display: grid; gap: 8px; }

/* Confirmation après l'envoi */
.formulaire--fini { justify-items: start; gap: 14px; align-content: start; }
.fini__icone {
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--orange);
  color: #fff;
  font-size: 1.8rem;
}
.fini__texte { margin: 0; font-family: var(--police-titres); font-size: 1.3rem; font-weight: 700; color: var(--turquoise-nuit); line-height: 1.3; }
.fini__suite { margin: 0; color: var(--texte-doux); }
.fini__actions { display: flex; flex-wrap: wrap; gap: 12px; }

.bloc { margin: 0; padding: 0 0 24px; border: 0; border-bottom: 1px solid #e3eeee; min-width: 0; }
.bloc + .bloc { padding-top: 24px; }
.bloc legend {
  display: flex;
  align-items: center;
  gap: 12px;
  float: left;
  width: 100%;
  margin-bottom: 18px;
  padding: 0;
  font-family: var(--police-titres);
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--turquoise-nuit);
}
.bloc legend + * { clear: both; }
.bloc__num {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--orange);
  color: #fff;
  font-size: 0.95rem;
}

.grille { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 20px; }
.champ { display: grid; gap: 8px; min-width: 0; align-content: start; }
.champ + .champ, .depot + .champ { margin-top: 18px; }
.grille .champ + .champ { margin-top: 0; }
.champ label { font-weight: 600; color: var(--turquoise-nuit); font-size: 0.98rem; }
.champ__facultatif { font-weight: 400; color: var(--texte-doux); }
.champ__aide { margin: 0; font-size: 0.88rem; color: var(--texte-doux); }
.champ input, .champ textarea, .champ select {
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
.champ textarea { resize: vertical; min-height: 130px; }
.champ input:focus, .champ textarea:focus, .champ select:focus { border-color: var(--turquoise-fonce); background: #fff; outline: none; box-shadow: 0 0 0 3px var(--turquoise-pale); }
.champ input:user-invalid, .champ select:user-invalid { border-color: #c4321f; }

.mdp { position: relative; }
.mdp input { padding-right: 96px; }
.mdp__voir {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  padding: 6px 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 650;
  color: var(--turquoise-fonce);
  cursor: pointer;
}
.mdp__voir:hover { background: var(--turquoise-pale); }

/* Zone de dépôt du CV */
.depot { position: relative; }
.depot__input { position: absolute; inset: 0; opacity: 0; width: 1px; height: 1px; }
.depot__zone {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 28px 20px;
  border: 2px dashed var(--trait);
  border-radius: var(--rayon-l);
  background: var(--sable);
  color: var(--turquoise-fonce);
  text-align: center;
  cursor: pointer;
  transition: border-color .15s ease, background-color .15s ease;
}
.depot__icone { font-size: 1.9rem; }
.depot__zone:hover, .est-survole .depot__zone { border-color: var(--turquoise-fonce); background: var(--turquoise-pale); }
.depot__input:focus-visible + .depot__zone { outline: 3px solid var(--orange); outline-offset: 3px; }
.est-rempli .depot__zone { border-style: solid; border-color: #1f9d55; background: #eaf7ef; color: #1f9d55; }
.depot__texte { color: var(--encre); }
.depot__texte strong { color: var(--turquoise-fonce); text-decoration: underline; text-underline-offset: 0.18em; }
.depot__nom { font-family: var(--police-titres); font-weight: 700; color: var(--turquoise-nuit); word-break: break-all; }
.depot__aide { font-size: 0.88rem; color: var(--texte-doux); }

.accord { display: flex; gap: 12px; align-items: flex-start; margin-top: 16px; font-size: 0.96rem; color: var(--texte-doux); cursor: pointer; }
.accord input { flex-shrink: 0; width: 22px; height: 22px; margin: 1px 0 0; accent-color: var(--turquoise-fonce); }

.envoi { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin-top: 16px; }
.envoi__bouton { min-width: 260px; justify-content: center; }
.envoi__bouton:disabled { opacity: 0.75; cursor: progress; }
.envoi__note { margin: 0; font-size: 0.9rem; color: var(--texte-doux); }

.roue { width: 18px; height: 18px; border: 2.5px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: tourne .8s linear infinite; }
@keyframes tourne { to { transform: rotate(360deg); } }

.message { margin: 12px 0 0; padding: 14px 18px; border-radius: var(--rayon-s); font-weight: 600; white-space: pre-line; }
.message--ok { background: #eaf7ef; color: #13693a; }
.message--erreur { background: #fdecea; color: #a12a1a; }

@media (max-width: 900px) {
  .candidature__grille { grid-template-columns: 1fr; }
  .aide { position: static; }
  .aide__image { display: none; }
}
@media (max-width: 560px) {
  .grille { grid-template-columns: 1fr; }
  .envoi__bouton { width: 100%; min-width: 0; }
}
</style>
