import { ModeleId } from '../modeles/types';

export interface IModeleEmail {
  id: ModeleId;
  titre: string;
  usage: string;
  /** `inscrits` : repris automatiquement de la session. `libres` : choisis par l'administrateur. */
  destinataires: 'inscrits' | 'libres';
  /** Surtitre affiché dans le bandeau de l'email. */
  surtitre: string;
  objet: string;
  corps: string;
  /** Libellé du bouton d'action de l'email (factice dans le POC). */
  bouton?: string;
  /** Met en avant les places restantes dans l'encadré de la formation. */
  afficherPlaces: boolean;
}

/** Variables utilisables dans l'objet et le corps, au format {{cle}}. */
export const VARIABLES: { cle: string; libelle: string }[] = [
  { cle: 'collaborateur', libelle: 'Collaborateur' },
  { cle: 'formation', libelle: 'Formation' },
  { cle: 'date', libelle: 'Date' },
  { cle: 'horaires', libelle: 'Horaires' },
  { cle: 'lieu', libelle: 'Lieu' },
  { cle: 'organisme', libelle: 'Organisme' },
  { cle: 'duree', libelle: 'Durée' },
  { cle: 'places', libelle: 'Places restantes' },
  { cle: 'description', libelle: 'Description' }
];

/** Bibliothèque de modèles. Une ligne vide sépare deux paragraphes. */
export const MODELES_EMAIL: IModeleEmail[] = [
  {
    id: 'nouvelle',
    titre: 'Nouvelle formation',
    usage: 'Annoncer une formation qui vient d’entrer au catalogue',
    destinataires: 'libres',
    surtitre: 'Nouveau au catalogue',
    objet: 'Nouvelle formation : {{formation}}',
    corps: `Bonjour {{collaborateur}},

Une nouvelle formation rejoint le catalogue TIPI : {{formation}}.

{{description}}

Elle est animée par {{organisme}} et propose actuellement {{places}}.

Pour vous inscrire, déposez votre demande dans TIPI. Elle sera transmise à votre manager, puis au service RH.`,
    bouton: 'Demander mon inscription',
    afficherPlaces: true
  },
  {
    id: 'places',
    titre: 'Places disponibles',
    usage: 'Faire savoir qu’il reste des places dans une session déjà ouverte',
    destinataires: 'libres',
    surtitre: 'Places disponibles',
    objet: '{{formation}} : il reste {{places}}',
    corps: `Bonjour {{collaborateur}},

La formation {{formation}} a lieu {{date}} et il reste {{places}}.

{{description}}

Si elle correspond à vos besoins, parlez-en à votre manager et déposez votre demande dans TIPI dès maintenant.`,
    bouton: 'Voir la formation',
    afficherPlaces: true
  },
  {
    id: 'confirmation',
    titre: 'Confirmation',
    usage: 'Confirmer sa place à un collaborateur',
    destinataires: 'inscrits',
    surtitre: 'Inscription confirmée',
    objet: 'Votre inscription est confirmée : {{formation}}',
    corps: `Bonjour {{collaborateur}},

Votre demande a été validée par votre manager et par le service RH. Votre inscription à {{formation}} est confirmée.

Nous vous attendons {{date}}, {{horaires}}. Lieu : {{lieu}}.

En cas d'empêchement, prévenez le service RH au plus tôt afin que votre place puisse être proposée à un collègue.`,
    afficherPlaces: false
  },
  {
    id: 'rappel',
    titre: 'Rappel',
    usage: 'Rappeler la date, les horaires et les informations pratiques',
    destinataires: 'inscrits',
    surtitre: 'C’est bientôt',
    objet: 'Rappel : {{formation}}, {{date}}',
    corps: `Bonjour {{collaborateur}},

Votre formation {{formation}} approche. Elle est animée par {{organisme}} et dure {{duree}}.

Rendez-vous {{date}}, {{horaires}}. Lieu : {{lieu}}.

Pensez à vous présenter dix minutes avant le début et à prévenir votre équipe de votre absence.`,
    afficherPlaces: false
  },
  {
    id: 'modification',
    titre: 'Modification',
    usage: 'Prévenir d’un changement de date ou d’organisation',
    destinataires: 'inscrits',
    surtitre: 'Changement d’organisation',
    objet: 'Changement pour votre formation {{formation}}',
    corps: `Bonjour {{collaborateur}},

L'organisation de votre formation {{formation}} a changé. Voici les informations à jour.

Nouvelle date : {{date}}, {{horaires}}. Lieu : {{lieu}}.

Votre inscription est conservée. Si ces nouvelles modalités ne vous conviennent pas, contactez le service RH.`,
    afficherPlaces: false
  }
];

export const trouverModele = (id: ModeleId): IModeleEmail =>
  MODELES_EMAIL.filter(m => m.id === id)[0] || MODELES_EMAIL[0];
