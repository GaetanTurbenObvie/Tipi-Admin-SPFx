/**
 * Construit le jeu de données initial : import Excel (campagne 2025) + sessions fictives.
 * Le tirage est pseudo-aléatoire mais reproductible : deux réinitialisations le même jour
 * donnent exactement les mêmes données.
 */
import { HORAIRES_PAR_DEFAUT, VERSION_DONNEES } from '../config/regles';
import {
  ICollaborateur, IDemande, IEntreeHistorique, IEtatTipi, IFormation, StatutDemande
} from '../modeles/types';
import { estInscriptionConfirmee } from '../utilitaires/calculs';
import { ajouterJours, anneeDe, jourOuvre, joursEntre, trimestreDe } from '../utilitaires/dates';
import { normaliser } from '../utilitaires/format';
import { DESCRIPTIONS, SESSIONS_DEMO } from './catalogueDemo';
import { DEMANDES_EXCEL, SESSIONS_EXCEL } from './importExcel';

const COMMENTAIRES = [
  "Besoin identifié lors de l'entretien annuel.",
  'Formation utile pour les projets prévus cette année.',
  'Demande discutée avec mon manager.',
  'Souhait de renforcer mes compétences sur ce sujet.'
];

const MOTIFS_REJET = [
  'Budget du service déjà engagé pour cette période.',
  'Demande à représenter lors de la prochaine campagne.',
  'Formation non prioritaire au regard des besoins du poste.',
  'Une session interne couvre déjà ce besoin.'
];

/** Générateur pseudo-aléatoire à graine fixe (mulberry32). */
const creerAlea = (graine: number): (() => number) => {
  let etat = graine;
  return () => {
    etat = (etat + 0x6d2b79f5) | 0;
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const premiere = (a: string, b: string): string => (a < b ? a : b);

/** Les collaborateurs proviennent des noms fictifs du fichier Excel. */
const extraireCollaborateurs = (): ICollaborateur[] => {
  const parNom: Record<string, ICollaborateur> = {};
  DEMANDES_EXCEL.forEach(d => {
    if (!parNom[d.collaborateur]) {
      const identifiant = normaliser(d.collaborateur).replace(/\s+/g, '.');
      parNom[d.collaborateur] = {
        id: identifiant,
        nom: d.collaborateur,
        email: `${identifiant}@contoso.com`,
        direction: d.direction,
        manager: d.manager
      };
    }
  });
  return Object.keys(parNom).map(nom => parNom[nom]).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
};

const decrire = (intitule: string, sousRubrique: string): string =>
  DESCRIPTIONS[intitule] ||
  `Formation du domaine « ${sousRubrique.replace(/^Autre - /, '')} », alternant apports théoriques et mises en pratique.`;

/** Reconstitue l'historique passé à partir du circuit de validation de chaque demande. */
const construireHistorique = (demandes: IDemande[], collaborateurs: ICollaborateur[]): IEntreeHistorique[] => {
  const noms: Record<string, string> = {};
  collaborateurs.forEach(c => { noms[c.id] = c.nom; });
  const historique: IEntreeHistorique[] = [];

  demandes.forEach((d, index) => {
    const ajouter = (
      etape: number, date: string,
      contenu: Pick<IEntreeHistorique, 'type' | 'description' | 'statut' | 'auteur'>
    ): void => {
      const minutes = (index * 7) % 60;
      // Dépôt le matin, validation manager à la mi-journée, validation RH l'après-midi.
      const heure = [9, 12, 16][etape - 1] + (index % 2);
      historique.push({
        id: `H-${d.id}-${etape}`,
        date: `${date}T${heure < 10 ? '0' : ''}${heure}:${minutes < 10 ? '0' : ''}${minutes}:00`,
        formationId: d.formationId,
        collaborateurId: d.collaborateurId,
        demandeId: d.id,
        session: false,
        ...contenu
      });
    };
    ajouter(1, d.dateDemande, {
      type: 'demande', description: 'Demande de formation déposée',
      statut: 'En attente manager', auteur: noms[d.collaborateurId]
    });
    if (d.dateValidationManager) {
      ajouter(2, d.dateValidationManager, d.niveauRejet === 'manager'
        ? { type: 'rejet', description: `Rejet au niveau manager. Motif : ${d.motifRejet}`, statut: 'Rejetée', auteur: d.manager }
        : { type: 'approbation', description: 'Validation du niveau manager, transmission au service RH', statut: 'En attente RH', auteur: d.manager });
    }
    if (d.dateValidationRH) {
      ajouter(3, d.dateValidationRH, d.niveauRejet === 'rh'
        ? { type: 'rejet', description: `Rejet au niveau RH. Motif : ${d.motifRejet}`, statut: 'Rejetée', auteur: 'Service RH' }
        : {
          type: 'approbation', statut: 'Approuvée', auteur: 'Service RH',
          description: estInscriptionConfirmee(d) ? 'Validation RH, inscription confirmée' : 'Validation RH (désistement enregistré ensuite)'
        });
    }
  });

  return historique.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
};

export const genererDonnees = (jour: string): IEtatTipi => {
  const alea = creerAlea(2026);
  const entier = (min: number, max: number): number => min + Math.floor(alea() * (max - min + 1));
  const choisir = <T>(liste: T[]): T => liste[Math.floor(alea() * liste.length)];

  const collaborateurs = extraireCollaborateurs();
  const formations: IFormation[] = [];
  const demandes: IDemande[] = [];
  const hier = ajouterJours(jour, -1);
  let compteur = 1000;

  /** Ajoute une demande cohérente avec les dates de sa formation et son circuit de validation. */
  const ajouterDemande = (
    formation: IFormation, statut: StatutDemande, dateDemande: string, desistement: boolean = false
  ): void => {
    const dejaInscrits = demandes.filter(d => d.formationId === formation.id).map(d => d.collaborateurId);
    const libres = collaborateurs.filter(c => dejaInscrits.indexOf(c.id) === -1);
    if (libres.length === 0) {
      return;
    }
    const collaborateur = choisir(libres);
    const niveauRejet = statut === 'rejetee' ? (alea() < 0.5 ? 'manager' : 'rh') : undefined;
    const validationManager = premiere(ajouterJours(dateDemande, entier(1, 6)), hier);
    const validationRH = premiere(ajouterJours(validationManager, entier(1, 8)), hier);
    const terminee = formation.dateFin < jour;
    compteur++;
    demandes.push({
      id: `D-${compteur}`,
      collaborateurId: collaborateur.id,
      formationId: formation.id,
      dateDemande,
      statut,
      manager: collaborateur.manager,
      niveauRejet,
      motifRejet: niveauRejet ? choisir(MOTIFS_REJET) : undefined,
      dateValidationManager: statut === 'enAttenteManager' ? undefined : validationManager,
      dateValidationRH: statut === 'approuvee' || niveauRejet === 'rh' ? validationRH : undefined,
      desistement,
      heuresCommandees: statut === 'approuvee' ? formation.dureeHeures : undefined,
      heuresRealisees: statut === 'approuvee' && terminee && !desistement ? formation.dureeHeures : undefined,
      coutPedagogique: formation.coutPedagogique,
      coutAnnexes: 0,
      numeroSap: statut === 'approuvee' && formation.coutPrevisionnel > 0 && alea() < 0.7
        ? `45${entier(10000000, 99999999)}` : '',
      commentaire: alea() < 0.45 ? choisir(COMMENTAIRES) : ''
    });
  };

  const creerFormation = (
    base: Pick<IFormation, 'id' | 'intitule' | 'theme' | 'sousRubrique' | 'organisme' | 'dateDebut' | 'dateFin' | 'dureeHeures' | 'capacite'>,
    cout: number,
    complements: Partial<IFormation> = {}
  ): IFormation => {
    const formation: IFormation = {
      ...base,
      description: decrire(base.intitule, base.sousRubrique),
      annee: anneeDe(base.dateDebut),
      trimestre: trimestreDe(base.dateDebut),
      horaires: base.dureeHeures < 3 ? '10h00 – 11h30' : HORAIRES_PAR_DEFAUT,
      lieu: 'Centre de formation',
      coutPrevisionnel: cout,
      coutPedagogique: cout,
      coutAnnexes: 0,
      statut: 'ouverte',
      commentaires: '',
      ...complements
    };
    formations.push(formation);
    return formation;
  };

  // 1. Campagne 2025 : relations et statuts repris du fichier Excel.
  SESSIONS_EXCEL.forEach(s => {
    const lignes = DEMANDES_EXCEL.filter(d => d.formationId === s.id);
    const confirmes = lignes.filter(d => d.statut === 'approuvee' && !d.desistement).length;
    const { cout, ...base } = s;
    const formation = creerFormation(
      { ...base, capacite: [6, 8, 10, 12, 14, 16, 20].filter(c => c >= confirmes + 2)[0] }, cout);

    lignes.forEach(d => {
      const validation = ajouterJours(d.dateDemande, entier(2, 9));
      demandes.push({
        id: d.id,
        collaborateurId: collaborateurs.filter(c => c.nom === d.collaborateur)[0].id,
        formationId: d.formationId,
        dateDemande: d.dateDemande,
        statut: d.statut,
        manager: d.manager,
        niveauRejet: d.niveauRejet,
        motifRejet: d.niveauRejet ? choisir(MOTIFS_REJET) : undefined,
        dateValidationManager: validation,
        dateValidationRH: d.niveauRejet === 'manager' ? undefined : ajouterJours(validation, entier(2, 15)),
        desistement: !!d.desistement,
        heuresCommandees: d.heuresCommandees,
        heuresRealisees: d.heuresRealisees,
        coutPedagogique: d.coutPedagogique === undefined ? cout : d.coutPedagogique,
        coutAnnexes: d.coutAnnexes || 0,
        numeroSap: '',
        commentaire: ''
      });
    });

    // Demandes fictives complémentaires : l'Excel n'est qu'un extrait de la campagne.
    if (joursEntre(s.dateDebut, s.dateFin) <= 5) {
      const ajouts = Math.min(formation.capacite - confirmes, entier(1, 4));
      for (let i = 0; i < ajouts; i++) {
        const date = ajouterJours(s.dateDebut, -entier(15, 110));
        ajouterDemande(
          formation,
          alea() < 0.88 ? 'approuvee' : 'rejetee',
          date < '2025-01-06' ? ajouterJours('2025-01-06', entier(0, 4)) : jourOuvre(date)
        );
      }
    }
  });

  // 2. Sessions fictives, positionnées autour de la date du jour.
  SESSIONS_DEMO.forEach((s, index) => {
    const dateDebut = jourOuvre(ajouterJours(jour, s.decalage));
    const formation = creerFormation({
      id: `F-${101 + index}`,
      intitule: s.intitule,
      theme: s.theme,
      sousRubrique: s.sousRubrique,
      organisme: s.organisme,
      dateDebut,
      dateFin: s.etendue === 0 ? dateDebut : jourOuvre(ajouterJours(dateDebut, s.etendue)),
      dureeHeures: s.dureeHeures,
      capacite: s.capacite
    }, s.cout, { statut: s.statut || 'ouverte', lieu: s.lieu || 'Centre de formation' });

    /** Demande déjà traitée : déposée avant la session et au plus tard il y a douze jours. */
    const dateTraitee = (): string => {
      const limite = premiere(ajouterJours(dateDebut, -14), ajouterJours(jour, -12));
      return ajouterJours(limite, -Math.floor(Math.pow(alea(), 1.4) * 130));
    };
    const repeter = (fois: number | undefined, action: () => void): void => {
      for (let i = 0; i < (fois || 0); i++) {
        action();
      }
    };
    repeter(s.confirmes, () => ajouterDemande(formation, 'approuvee', dateTraitee()));
    repeter(s.desistements, () => ajouterDemande(formation, 'approuvee', dateTraitee(), true));
    repeter(s.rejets, () => ajouterDemande(formation, 'rejetee', dateTraitee()));
    repeter(s.attenteManager, () => ajouterDemande(formation, 'enAttenteManager', ajouterJours(jour, -entier(1, 12))));
    repeter(s.attenteRH, () => ajouterDemande(formation, 'enAttenteRH', ajouterJours(jour, -entier(6, 24))));
  });

  return {
    version: VERSION_DONNEES,
    collaborateurs,
    formations,
    demandes,
    communications: [],
    historique: construireHistorique(demandes, collaborateurs)
  };
};
