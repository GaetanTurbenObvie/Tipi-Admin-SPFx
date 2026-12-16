/**
 * Sessions fictives qui complètent l'import Excel.
 * Les dates sont exprimées en jours par rapport à la date du jour : la démonstration
 * dispose ainsi toujours de formations passées, en cours et à venir.
 */
export interface ISessionDemo {
  intitule: string;
  theme: string;
  sousRubrique: string;
  organisme: string;
  /** Début de la session, en jours par rapport à aujourd'hui. */
  decalage: number;
  /** Nombre de jours entre le début et la fin. */
  etendue: number;
  dureeHeures: number;
  cout: number;
  capacite: number;
  confirmes: number;
  attenteManager?: number;
  attenteRH?: number;
  rejets?: number;
  desistements?: number;
  statut?: 'brouillon' | 'fermee' | 'annulee';
  lieu?: string;
}

const SOFT = 'Développement Soft Skills';
const TECH = 'Technique/métier';
const SECU = 'Sécurité';
const DIGI = 'Outils digitaux';
const MGMT = 'Management';
const PROJ = 'Management de projets';
const LANG = 'Langues';
const VISIO = 'À distance (Teams)';
const LABO = 'Laboratoire pilote';

const STRESS = 'Gestion du stress et des émotions au travail';
const SST = 'Sauveteur Secouriste au Travail (SST)';
const IA = 'Savoir utiliser les IA génératives avec ChatGPT';
const CHANGEMENT = 'Conduite du changement - Utiliser les outils pour réussir le changement';
const PAIN = 'Panification / Levure / Fermentation';

export const SESSIONS_DEMO: ISessionDemo[] = [
  // --- Sessions à venir ---
  { intitule: `${SST} - Recyclage`, theme: SECU, sousRubrique: 'SST', organisme: 'Interne', decalage: 13, etendue: 0, dureeHeures: 7, cout: 0, capacite: 10, confirmes: 9, attenteManager: 1, rejets: 1 },
  { intitule: "S'exprimer avec impact à l'oral", theme: SOFT, sousRubrique: 'Communication', organisme: 'UPTIMIST', decalage: 21, etendue: 1, dureeHeures: 14, cout: 1290, capacite: 12, confirmes: 12, attenteRH: 2, rejets: 1 },
  { intitule: 'Anglais collectif', theme: LANG, sousRubrique: 'Anglais', organisme: 'Connect Language Services', decalage: 26, etendue: 300, dureeHeures: 40, cout: 840, capacite: 12, confirmes: 8, attenteManager: 2, attenteRH: 2, lieu: 'Salle Campus' },
  { intitule: `${SST} - Initiale`, theme: SECU, sousRubrique: 'SST', organisme: 'SECURIPREV', decalage: 28, etendue: 1, dureeHeures: 14, cout: 123, capacite: 10, confirmes: 10, statut: 'fermee' },
  { intitule: 'Anglais par téléphone', theme: LANG, sousRubrique: 'Anglais', organisme: '7speaking', decalage: 33, etendue: 280, dureeHeures: 14, cout: 746, capacite: 20, confirmes: 9, attenteManager: 2, attenteRH: 1, lieu: 'Par téléphone' },
  { intitule: STRESS, theme: SOFT, sousRubrique: 'Gestion de soi', organisme: 'Lefebvre Dalloz', decalage: 36, etendue: 1, dureeHeures: 14, cout: 1180, capacite: 20, confirmes: 16, attenteManager: 1, attenteRH: 2, rejets: 1 },
  { intitule: 'Incendie (Bus)', theme: SECU, sousRubrique: 'Incendie', organisme: 'Safety Bus', decalage: 42, etendue: 0, dureeHeures: 1.5, cout: 51, capacite: 24, confirmes: 11, attenteManager: 2, attenteRH: 2, lieu: 'Parking principal' },
  { intitule: CHANGEMENT, theme: SOFT, sousRubrique: 'Assertivité/Leadership', organisme: 'CEGOS', decalage: 49, etendue: 1, dureeHeures: 14, cout: 1490, capacite: 12, confirmes: 10, attenteManager: 1, attenteRH: 1 },
  { intitule: IA, theme: DIGI, sousRubrique: 'Intelligence artificielle (IA)', organisme: 'Serda Formation', decalage: 55, etendue: 0, dureeHeures: 7, cout: 700, capacite: 15, confirmes: 13, attenteManager: 3, attenteRH: 2, rejets: 2, lieu: VISIO },
  { intitule: 'Com couleurs', theme: SOFT, sousRubrique: 'Communication', organisme: 'À identifier', decalage: 63, etendue: 0, dureeHeures: 7, cout: 590, capacite: 14, confirmes: 5, attenteManager: 3, attenteRH: 1 },
  { intitule: 'Excel Perfectionnement', theme: DIGI, sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', decalage: 70, etendue: 1, dureeHeures: 14, cout: 550, capacite: 8, confirmes: 3, attenteManager: 1, attenteRH: 1 },
  { intitule: 'Fondamentaux de la panification', theme: TECH, sousRubrique: PAIN, organisme: 'Baking Center', decalage: 77, etendue: 0, dureeHeures: 7, cout: 0, capacite: 16, confirmes: 7, attenteManager: 1, attenteRH: 2, lieu: 'Baking Center' },
  { intitule: 'Leader & Responsable - Niveau 1', theme: MGMT, sousRubrique: 'Perfectionnement managérial', organisme: 'Ekléo', decalage: 90, etendue: 84, dureeHeures: 42, cout: 3790, capacite: 8, confirmes: 6, attenteManager: 1, attenteRH: 1, rejets: 1 },
  { intitule: 'Introduction à la fermentation', theme: TECH, sousRubrique: PAIN, organisme: 'CPE Lyon', decalage: 98, etendue: 4, dureeHeures: 32, cout: 2375, capacite: 10, confirmes: 4, attenteManager: 2, lieu: 'CPE Lyon' },
  { intitule: 'Développer son impact & son influence', theme: SOFT, sousRubrique: 'Assertivité/Leadership', organisme: 'INTERACTIFS', decalage: 112, etendue: 2, dureeHeures: 21, cout: 1988, capacite: 10, confirmes: 2, attenteRH: 2 },
  { intitule: 'Habilitation Autoclave - Initiale', theme: SECU, sousRubrique: 'Autoclave', organisme: 'APAVE', decalage: 119, etendue: 0, dureeHeures: 7, cout: 200, capacite: 6, confirmes: 5, attenteRH: 1, lieu: LABO },
  { intitule: 'La méthode des 5S', theme: TECH, sousRubrique: 'Industriel', organisme: 'LEXOM', decalage: 132, etendue: 1, dureeHeures: 14, cout: 990, capacite: 10, confirmes: 4, attenteManager: 1 },
  { intitule: 'Gestion de projets', theme: PROJ, sousRubrique: 'Gestion de projets', organisme: 'SYNTHEX CONSULTING', decalage: 141, etendue: 1, dureeHeures: 14, cout: 595, capacite: 12, confirmes: 1, attenteManager: 1 },
  { intitule: 'Les clés du marketing digital', theme: TECH, sousRubrique: 'Marketing et Média / Web', organisme: 'CEGOS', decalage: 161, etendue: 1, dureeHeures: 14, cout: 1570, capacite: 12, confirmes: 0, statut: 'brouillon' },

  // --- Sessions en cours ---
  { intitule: 'Anglais individuel', theme: LANG, sousRubrique: 'Anglais', organisme: 'Connect Language Services', decalage: -95, etendue: 170, dureeHeures: 20, cout: 1500, capacite: 10, confirmes: 8, desistements: 1, lieu: 'Salle Campus' },
  { intitule: 'Parcours Manager de proximité', theme: MGMT, sousRubrique: 'Fondamentaux du management', organisme: 'KRONOS', decalage: -70, etendue: 120, dureeHeures: 70, cout: 1782, capacite: 12, confirmes: 11, rejets: 2 },

  // --- Sessions terminées ou annulées ---
  { intitule: STRESS, theme: SOFT, sousRubrique: 'Gestion de soi', organisme: 'Lefebvre Dalloz', decalage: -312, etendue: 1, dureeHeures: 14, cout: 1180, capacite: 16, confirmes: 13, desistements: 1, rejets: 1 },
  { intitule: 'Anglais collectif', theme: LANG, sousRubrique: 'Anglais', organisme: 'Connect Language Services', decalage: -318, etendue: 295, dureeHeures: 40, cout: 840, capacite: 14, confirmes: 14, desistements: 2, rejets: 1, lieu: 'Salle Campus' },
  { intitule: 'Excel Perfectionnement', theme: DIGI, sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', decalage: -281, etendue: 1, dureeHeures: 14, cout: 550, capacite: 8, confirmes: 7 },
  { intitule: `${SST} - Recyclage`, theme: SECU, sousRubrique: 'SST', organisme: 'Interne', decalage: -256, etendue: 0, dureeHeures: 7, cout: 0, capacite: 10, confirmes: 10 },
  { intitule: 'Maitriser les fondamentaux de la com digitale', theme: TECH, sousRubrique: 'Marketing et Média / Web', organisme: 'IB CEGOS', decalage: -224, etendue: 1, dureeHeures: 14, cout: 910, capacite: 10, confirmes: 5, rejets: 2 },
  { intitule: 'Gestes & Postures', theme: SECU, sousRubrique: 'Gestes & Postures', organisme: 'Securiform', decalage: -196, etendue: 0, dureeHeures: 7, cout: 150, capacite: 15, confirmes: 12, desistements: 1 },
  { intitule: 'Fondamentaux de la panification', theme: TECH, sousRubrique: PAIN, organisme: 'Baking Center', decalage: -168, etendue: 0, dureeHeures: 7, cout: 0, capacite: 16, confirmes: 14, lieu: 'Baking Center' },
  { intitule: 'Espagnol par téléphone', theme: LANG, sousRubrique: 'Espagnol', organisme: 'ETC Group', decalage: -140, etendue: 90, dureeHeures: 14, cout: 872, capacite: 8, confirmes: 0, rejets: 2, statut: 'annulee', lieu: 'Par téléphone' },
  { intitule: 'Confiance en soi', theme: SOFT, sousRubrique: 'Gestion de soi', organisme: 'CEGOS', decalage: -98, etendue: 1, dureeHeures: 14, cout: 1505, capacite: 10, confirmes: 6, rejets: 2 },
  { intitule: IA, theme: DIGI, sousRubrique: 'Intelligence artificielle (IA)', organisme: 'Serda Formation', decalage: -77, etendue: 0, dureeHeures: 7, cout: 700, capacite: 15, confirmes: 15, rejets: 3, lieu: VISIO },
  { intitule: 'Risques chimiques au laboratoire', theme: SECU, sousRubrique: 'Risques chimiques et biologiques', organisme: 'AFCIC', decalage: -56, etendue: 0, dureeHeures: 7, cout: 300, capacite: 12, confirmes: 9, lieu: LABO },
  { intitule: 'EA & Fixations des objectifs', theme: MGMT, sousRubrique: 'Fondamentaux du management', organisme: 'BALTHAZAR AKADEMY', decalage: -42, etendue: 1, dureeHeures: 14, cout: 300, capacite: 12, confirmes: 10, rejets: 1 },
  { intitule: 'Actualités sociales', theme: TECH, sousRubrique: 'Finances et Juridique', organisme: 'Fidal', decalage: -23, etendue: 0, dureeHeures: 7, cout: 672, capacite: 8, confirmes: 4, lieu: VISIO },
  { intitule: 'Gestion de projets', theme: PROJ, sousRubrique: 'Gestion de projets', organisme: 'SYNTHEX CONSULTING', decalage: -9, etendue: 1, dureeHeures: 14, cout: 595, capacite: 12, confirmes: 9, rejets: 1 }
];

/** Descriptions rédigées pour les intitulés du catalogue ; à défaut, un texte générique est composé. */
export const DESCRIPTIONS: Record<string, string> = {
  [STRESS]: 'Repérer les signaux du stress, comprendre ses propres réactions et acquérir des techniques simples pour retrouver du recul au quotidien.',
  "S'exprimer avec impact à l'oral": 'Structurer son message, poser sa voix et gagner en aisance devant un groupe grâce à des mises en situation filmées.',
  'Com couleurs': 'Identifier son profil de communication et adapter ses échanges à ceux de ses interlocuteurs pour mieux collaborer.',
  [CHANGEMENT]: "Cartographier les acteurs, anticiper les résistances et bâtir un plan d'accompagnement concret.",
  [IA]: 'Découvrir les usages des IA génératives, rédiger des consignes efficaces et connaître les règles de prudence à respecter en entreprise.',
  'Excel Perfectionnement': 'Maîtriser les tableaux croisés dynamiques, les fonctions de recherche et la mise en forme conditionnelle.',
  'Fondamentaux de la panification': 'Comprendre le rôle des ingrédients et les étapes clés de la fabrication du pain, en alternant théorie et pratique en fournil.',
  'Introduction à la fermentation': 'Acquérir les bases biologiques et techniques de la fermentation, du choix de la souche au suivi du procédé.',
  'Leader & Responsable - Niveau 1': 'Développer sa posture de leader, mobiliser son équipe et conduire les entretiens clés du management.',
  'Développer son impact & son influence': "Affirmer sa position, argumenter avec clarté et obtenir l'adhésion sans lien hiérarchique.",
  'Parcours Manager de proximité': "Un parcours en plusieurs modules pour piloter l'activité, animer son équipe et accompagner les compétences.",
  [`${SST} - Recyclage`]: 'Maintenir et actualiser ses compétences de sauveteur secouriste du travail.',
  [`${SST} - Initiale`]: "Savoir intervenir face à une situation d'accident et contribuer à la prévention des risques professionnels.",
  'Incendie (Bus)': "S'exercer à la manipulation des extincteurs et à l'évacuation dans une unité mobile.",
  'Habilitation Autoclave - Initiale': "Utiliser un autoclave en sécurité et connaître les obligations réglementaires de l'exploitant.",
  'Anglais collectif': 'Progresser en petit groupe sur les situations professionnelles courantes : réunions, courriels, présentations.',
  'Anglais par téléphone': "Des sessions courtes et régulières avec un formateur pour gagner en fluidité à l'oral.",
  'Anglais individuel': 'Un accompagnement personnalisé, construit à partir des besoins du poste.',
  'La méthode des 5S': 'Organiser durablement un espace de travail et impliquer son équipe dans la démarche.',
  'Gestion de projets': 'Cadrer, planifier et suivre un projet avec des outils directement applicables.'
};
