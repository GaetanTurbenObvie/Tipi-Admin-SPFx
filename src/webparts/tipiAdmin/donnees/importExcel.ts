/**
 * Données issues de data/Demo_Formation.xlsx (campagne 2025), converties en TypeScript.
 *
 * Règles de conversion :
 *  - les demandes d'une même formation, d'un même organisme et de mêmes dates forment une session ;
 *  - les intitulés, thèmes, sous-rubriques, managers et statuts sont conservés ;
 *  - les lignes sans intitulé exploitable ne sont pas reprises ;
 *  - l'âge, le genre, le contrat et les commentaires libres sont volontairement exclus.
 */
export interface ISessionExcel {
  id: string;
  intitule: string;
  theme: string;
  sousRubrique: string;
  organisme: string;
  dateDebut: string;
  dateFin: string;
  dureeHeures: number;
  cout: number;
}

export interface IDemandeExcel {
  id: string;
  formationId: string;
  collaborateur: string;
  direction: string;
  manager: string;
  dateDemande: string;
  statut: 'approuvee' | 'rejetee';
  niveauRejet?: 'manager' | 'rh';
  desistement?: boolean;
  coutPedagogique?: number;
  coutAnnexes?: number;
  heuresCommandees?: number;
  heuresRealisees?: number;
}

export const SESSIONS_EXCEL: ISessionExcel[] = [
  { id: 'F25-001', intitule: 'Yeast extracts, inactive dry yeast and yeast cell walls', theme: 'Technique/métier', sousRubrique: 'Panification / Levure / Fermentation', organisme: 'Institut Léon Lesaffre', dateDebut: '2025-01-05', dateFin: '2025-12-19', dureeHeures: 24, cout: 0 },
  { id: 'F25-002', intitule: 'Anglais collectif', theme: 'Langues', sousRubrique: 'Anglais', organisme: 'Connect Language Services', dateDebut: '2025-01-20', dateFin: '2025-12-19', dureeHeures: 40, cout: 840 },
  { id: 'F25-003', intitule: 'Anglais individuel', theme: 'Langues', sousRubrique: 'Anglais', organisme: 'Connect Language Services', dateDebut: '2025-01-27', dateFin: '2025-12-19', dureeHeures: 20, cout: 1640 },
  { id: 'F25-004', intitule: 'RPS et Harcèlement moral & sexuel', theme: 'Management', sousRubrique: 'Fondamentaux du management', organisme: 'KRONOS', dateDebut: '2025-01-28', dateFin: '2025-01-28', dureeHeures: 7, cout: 0 },
  { id: 'F25-005', intitule: 'Anglais binôme', theme: 'Langues', sousRubrique: 'Anglais', organisme: 'Connect Language Services', dateDebut: '2025-01-29', dateFin: '2025-12-10', dureeHeures: 40, cout: 1640 },
  { id: 'F25-006', intitule: 'EA & Fixations des objectifs', theme: 'Management', sousRubrique: 'Fondamentaux du management', organisme: 'BALTHAZAR AKADEMY', dateDebut: '2025-01-30', dateFin: '2025-01-31', dureeHeures: 14, cout: 300 },
  { id: 'F25-007', intitule: 'Maitriser les fondamentaux de la com digitale', theme: 'Technique/métier', sousRubrique: 'Marketing et Média / Web', organisme: 'IB CEGOS', dateDebut: '2025-02-17', dateFin: '2025-02-18', dureeHeures: 7, cout: 910 },
  { id: 'F25-008', intitule: 'Atelier du management - Co-dev', theme: 'Management', sousRubrique: 'Atelier du management - Co-dev', organisme: 'À identifier', dateDebut: '2025-02-17', dateFin: '2025-02-17', dureeHeures: 7, cout: 0 },
  { id: 'F25-009', intitule: 'Management de projets innovation', theme: 'Management de projets', sousRubrique: 'Management de projets innovation', organisme: 'SYNTHEX CONSULTING', dateDebut: '2025-02-17', dateFin: '2025-02-21', dureeHeures: 35, cout: 1305 },
  { id: 'F25-010', intitule: 'Bilan de compétences', theme: 'Développement Soft Skills', sousRubrique: 'Autre - Développement Soft Skills', organisme: 'À identifier', dateDebut: '2025-02-17', dateFin: '2025-02-17', dureeHeures: 7, cout: 0 },
  { id: 'F25-011', intitule: 'Développer son impact & son influence', theme: 'Développement Soft Skills', sousRubrique: 'Assertivité/Leadership', organisme: 'INTERACTIFS', dateDebut: '2025-02-17', dateFin: '2025-02-21', dureeHeures: 34, cout: 1988 },
  { id: 'F25-012', intitule: 'Parcours Manager de proximité', theme: 'Management', sousRubrique: 'Fondamentaux du management', organisme: 'KRONOS', dateDebut: '2025-02-17', dateFin: '2025-05-18', dureeHeures: 70, cout: 1782 },
  { id: 'F25-013', intitule: 'Savoir utiliser les IA génératives avec ChatGPT', theme: 'Outils digitaux', sousRubrique: 'Intelligence artificielle (IA)', organisme: 'Serda Formation', dateDebut: '2025-02-17', dateFin: '2025-02-17', dureeHeures: 7, cout: 700 },
  { id: 'F25-014', intitule: 'SAP LEARNING JOURNEY', theme: 'Technique/métier', sousRubrique: 'Autre - Technique/métier', organisme: 'SAP', dateDebut: '2025-02-17', dateFin: '2025-05-18', dureeHeures: 100, cout: 1260 },
  { id: 'F25-015', intitule: 'Espagnol par téléphone', theme: 'Langues', sousRubrique: 'Espagnol', organisme: 'ETC Group', dateDebut: '2025-02-21', dateFin: '2025-06-13', dureeHeures: 14, cout: 872 },
  { id: 'F25-016', intitule: 'Anglais par téléphone', theme: 'Langues', sousRubrique: 'Anglais', organisme: '7speaking', dateDebut: '2025-02-24', dateFin: '2025-12-31', dureeHeures: 14, cout: 746 },
  { id: 'F25-017', intitule: 'Excel VBA Perfectionnement', theme: 'Outils digitaux', sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', dateDebut: '2025-02-24', dateFin: '2025-02-25', dureeHeures: 16, cout: 900 },
  { id: 'F25-018', intitule: 'Sauveteur Secouriste au Travail (SST) - Recyclage', theme: 'Sécurité', sousRubrique: 'SST', organisme: 'Interne', dateDebut: '2025-02-27', dateFin: '2025-02-27', dureeHeures: 7, cout: 0 },
  { id: 'F25-019', intitule: 'Actualités sociales', theme: 'Technique/métier', sousRubrique: 'Finances et Juridique', organisme: 'Fidal', dateDebut: '2025-03-21', dateFin: '2025-03-21', dureeHeures: 7, cout: 0 },
  { id: 'F25-020', intitule: 'Introduction à la fermentation', theme: 'Technique/métier', sousRubrique: 'Panification / Levure / Fermentation', organisme: 'CPE Lyon', dateDebut: '2025-03-31', dateFin: '2025-04-04', dureeHeures: 32, cout: 2375 },
  { id: 'F25-021', intitule: 'Habilitation Autoclave - Initiale', theme: 'Sécurité', sousRubrique: 'Autoclave', organisme: 'APAVE', dateDebut: '2025-04-22', dateFin: '2025-04-22', dureeHeures: 7, cout: 200 },
  { id: 'F25-022', intitule: 'Amélioration process ETAFI', theme: 'Technique/métier', sousRubrique: 'Autre - Technique/métier', organisme: 'CEGID', dateDebut: '2025-05-12', dateFin: '2025-05-12', dureeHeures: 7, cout: 0 },
  { id: 'F25-023', intitule: 'Sauveteur Secouriste au Travail (SST) - Initiale', theme: 'Sécurité', sousRubrique: 'SST', organisme: 'SECURIPREV', dateDebut: '2025-06-03', dateFin: '2025-06-04', dureeHeures: 21, cout: 123 },
  { id: 'F25-024', intitule: 'Les clés du marketing digital', theme: 'Technique/métier', sousRubrique: 'Autre - Technique/métier', organisme: 'CEGOS', dateDebut: '2025-06-10', dateFin: '2025-06-11', dureeHeures: 14, cout: 1570 },
  { id: 'F25-025', intitule: 'Actualités sociales', theme: 'Technique/métier', sousRubrique: 'Finances et Juridique', organisme: 'Fidal', dateDebut: '2025-06-12', dateFin: '2025-06-12', dureeHeures: 7, cout: 672 },
  { id: 'F25-026', intitule: 'Recrutement', theme: 'Management', sousRubrique: 'Fondamentaux du management', organisme: 'Interne', dateDebut: '2025-06-20', dateFin: '2025-06-20', dureeHeures: 7, cout: 0 },
  { id: 'F25-027', intitule: 'Gestion de projets', theme: 'Management de projets', sousRubrique: 'Gestion de projets', organisme: 'SYNTHEX CONSULTING', dateDebut: '2025-06-26', dateFin: '2025-06-27', dureeHeures: 14, cout: 595 },
  { id: 'F25-028', intitule: 'Habilitation Autoclave - Initiale', theme: 'Sécurité', sousRubrique: 'Autoclave', organisme: 'APAVE', dateDebut: '2025-07-03', dateFin: '2025-07-03', dureeHeures: 10.5, cout: 200 },
  { id: 'F25-029', intitule: 'Gestion des priorités', theme: 'Développement Soft Skills', sousRubrique: 'Autre - Développement Soft Skills', organisme: 'À identifier', dateDebut: '2025-08-18', dateFin: '2025-08-19', dureeHeures: 14, cout: 1500 },
  { id: 'F25-030', intitule: 'Formation - Clarifier ses idées avec la carte mentale', theme: 'Développement Soft Skills', sousRubrique: 'Autre - Développement Soft Skills', organisme: 'CEGOS', dateDebut: '2025-08-18', dateFin: '2025-08-19', dureeHeures: 14, cout: 1500 },
  { id: 'F25-031', intitule: 'Sauveteur Secouriste au Travail (SST) - Initiale', theme: 'Sécurité', sousRubrique: 'SST', organisme: 'SECURIPREV', dateDebut: '2025-09-03', dateFin: '2025-09-04', dureeHeures: 21, cout: 123 },
  { id: 'F25-032', intitule: 'Leader & Responsable - Niveau 1', theme: 'Management', sousRubrique: 'Perfectionnement managérial', organisme: 'Ekléo', dateDebut: '2025-09-08', dateFin: '2026-02-13', dureeHeures: 42, cout: 3790 },
  { id: 'F25-033', intitule: 'Initiation PC et Windows', theme: 'Outils digitaux', sousRubrique: 'Sharepoint/Office 365', organisme: 'EVOLUTION NORD', dateDebut: '2025-09-08', dateFin: '2025-09-08', dureeHeures: 7, cout: 770 },
  { id: 'F25-034', intitule: 'Excel', theme: 'Outils digitaux', sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', dateDebut: '2025-09-15', dateFin: '2025-09-16', dureeHeures: 14, cout: 550 },
  { id: 'F25-035', intitule: 'Fondamentaux de la panification', theme: 'Technique/métier', sousRubrique: 'Panification / Levure / Fermentation', organisme: 'Baking Center', dateDebut: '2025-10-07', dateFin: '2025-10-07', dureeHeures: 7, cout: 0 },
  { id: 'F25-036', intitule: 'Actualités sociales', theme: 'Technique/métier', sousRubrique: 'Finances et Juridique', organisme: 'Fidal', dateDebut: '2025-10-10', dateFin: '2025-10-10', dureeHeures: 7, cout: 672 },
  { id: 'F25-037', intitule: 'Excel Perfectionnement', theme: 'Outils digitaux', sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', dateDebut: '2025-10-16', dateFin: '2025-10-17', dureeHeures: 14, cout: 550 },
  { id: 'F25-038', intitule: 'Excel Perfectionnement', theme: 'Outils digitaux', sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', dateDebut: '2025-11-13', dateFin: '2025-11-14', dureeHeures: 14, cout: 550 },
  { id: 'F25-039', intitule: 'Excel Perfectionnement - macros', theme: 'Outils digitaux', sousRubrique: 'Bureautique', organisme: 'EVOLUTION NORD', dateDebut: '2025-11-17', dateFin: '2025-11-17', dureeHeures: 14, cout: 550 },
  { id: 'F25-040', intitule: 'Gestes & Postures', theme: 'Sécurité', sousRubrique: 'Gestes & Postures', organisme: 'Securiform', dateDebut: '2025-11-17', dateFin: '2025-11-17', dureeHeures: 7, cout: 150 },
  { id: 'F25-041', intitule: 'Industrial Fermentation of yeast', theme: 'Technique/métier', sousRubrique: 'Panification / Levure / Fermentation', organisme: 'Institut Léon Lesaffre', dateDebut: '2025-11-17', dateFin: '2025-11-21', dureeHeures: 32, cout: 0 },
  { id: 'F25-042', intitule: 'Confiance en soi', theme: 'Développement Soft Skills', sousRubrique: 'Autre - Développement Soft Skills', organisme: 'CEGOS', dateDebut: '2025-11-19', dateFin: '2025-11-20', dureeHeures: 14, cout: 1505 },
  { id: 'F25-043', intitule: 'Fondamentaux de la panification', theme: 'Technique/métier', sousRubrique: 'Panification / Levure / Fermentation', organisme: 'Baking Center', dateDebut: '2025-11-20', dateFin: '2025-11-20', dureeHeures: 7, cout: 0 },
  { id: 'F25-044', intitule: 'Risques chimiques au laboratoire', theme: 'Sécurité', sousRubrique: 'Risques chimiques et biologiques', organisme: 'AFCIC', dateDebut: '2025-11-20', dateFin: '2025-11-20', dureeHeures: 14, cout: 300 },
  { id: 'F25-045', intitule: 'Sauveteur Secouriste au Travail (SST) - Initiale', theme: 'Sécurité', sousRubrique: 'SST', organisme: 'SECURIPREV', dateDebut: '2025-11-20', dateFin: '2025-11-21', dureeHeures: 21, cout: 123 },
  { id: 'F25-046', intitule: 'Incendie (Bus)', theme: 'Sécurité', sousRubrique: 'Incendie', organisme: 'Safety Bus', dateDebut: '2025-11-26', dateFin: '2025-11-26', dureeHeures: 1.5, cout: 51 },
  { id: 'F25-047', intitule: 'Gestion de projets', theme: 'Management de projets', sousRubrique: 'Gestion de projets', organisme: 'SYNTHEX CONSULTING', dateDebut: '2025-11-27', dateFin: '2025-11-28', dureeHeures: 14, cout: 595 },
  { id: 'F25-048', intitule: 'La méthode des 5S', theme: 'Technique/métier', sousRubrique: 'Industriel', organisme: 'LEXOM', dateDebut: '2025-11-27', dateFin: '2025-11-28', dureeHeures: 14, cout: 990 },
  { id: 'F25-049', intitule: 'Actualités sociales', theme: 'Technique/métier', sousRubrique: 'Finances et Juridique', organisme: 'Fidal', dateDebut: '2025-12-11', dateFin: '2025-12-11', dureeHeures: 7, cout: 0 }
];

export const DEMANDES_EXCEL: IDemandeExcel[] = [
  { id: 'D25-001', formationId: 'F25-016', collaborateur: 'Charlotte Masson', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-07-23', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 8.5 },
  { id: 'D25-002', formationId: 'F25-016', collaborateur: 'Laura Bourgeois', direction: 'NSH', manager: 'Mélanie Nguyen', dateDemande: '2024-08-28', statut: 'approuvee', coutPedagogique: 864.6, heuresCommandees: 14, heuresRealisees: 9 },
  { id: 'D25-003', formationId: 'F25-002', collaborateur: 'Claire Pierre', direction: 'DO', manager: 'Bastien Lemoine', dateDemande: '2024-08-29', statut: 'approuvee', coutPedagogique: 1066.68, heuresCommandees: 40, heuresRealisees: 9 },
  { id: 'D25-004', formationId: 'F25-047', collaborateur: 'Claire Pierre', direction: 'DO', manager: 'Bastien Lemoine', dateDemande: '2024-08-29', statut: 'approuvee', desistement: true },
  { id: 'D25-005', formationId: 'F25-027', collaborateur: 'Alexandre Dubois', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-02', statut: 'approuvee', coutPedagogique: 647.57, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-006', formationId: 'F25-020', collaborateur: 'Sarah Brun', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-03', statut: 'approuvee', coutPedagogique: 2375, heuresCommandees: 32, heuresRealisees: 32 },
  { id: 'D25-007', formationId: 'F25-008', collaborateur: 'Bastien Renard', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-05', statut: 'rejetee', niveauRejet: 'manager' },
  { id: 'D25-008', formationId: 'F25-016', collaborateur: 'Océane Brun', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-05', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 21, heuresRealisees: 13.5 },
  { id: 'D25-009', formationId: 'F25-032', collaborateur: 'Sophie Blanc', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-05', statut: 'approuvee', coutPedagogique: 3790, heuresCommandees: 28, heuresRealisees: 28 },
  { id: 'D25-010', formationId: 'F25-003', collaborateur: 'Pierre Meunier', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-05', statut: 'approuvee', coutPedagogique: 1500, heuresCommandees: 20, heuresRealisees: 20 },
  { id: 'D25-011', formationId: 'F25-009', collaborateur: 'Manon Legrand', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-05', statut: 'approuvee', desistement: true },
  { id: 'D25-012', formationId: 'F25-043', collaborateur: 'Théo Garnier', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-06', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-013', formationId: 'F25-020', collaborateur: 'Théo Garnier', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-06', statut: 'approuvee', coutPedagogique: 2375, heuresCommandees: 32, heuresRealisees: 32 },
  { id: 'D25-014', formationId: 'F25-049', collaborateur: 'Océane Brun', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-06', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-015', formationId: 'F25-019', collaborateur: 'Océane Brun', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-06', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-016', formationId: 'F25-025', collaborateur: 'Océane Brun', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-06', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-017', formationId: 'F25-036', collaborateur: 'Océane Brun', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-06', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-018', formationId: 'F25-002', collaborateur: 'Justine Lemaire', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 1103.32, heuresCommandees: 40, heuresRealisees: 40 },
  { id: 'D25-019', formationId: 'F25-002', collaborateur: 'Charlotte Masson', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 1111.54, heuresCommandees: 40, heuresRealisees: 37 },
  { id: 'D25-020', formationId: 'F25-003', collaborateur: 'Romain Lopez', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 1536, heuresCommandees: 20, heuresRealisees: 20 },
  { id: 'D25-021', formationId: 'F25-001', collaborateur: 'Romain Lopez', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-09', statut: 'approuvee' },
  { id: 'D25-022', formationId: 'F25-018', collaborateur: 'Romain Lopez', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-023', formationId: 'F25-010', collaborateur: 'Audrey Morin', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-09', statut: 'rejetee', niveauRejet: 'rh' },
  { id: 'D25-024', formationId: 'F25-035', collaborateur: 'Céline Rolland', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-025', formationId: 'F25-002', collaborateur: 'Fabien Guerin', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 1066.68, heuresCommandees: 40, heuresRealisees: 35.5 },
  { id: 'D25-026', formationId: 'F25-011', collaborateur: 'Quentin Gautier', direction: 'NSH', manager: 'Mélanie Nguyen', dateDemande: '2024-09-09', statut: 'rejetee', niveauRejet: 'rh' },
  { id: 'D25-027', formationId: 'F25-027', collaborateur: 'Manon Duval', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-09', statut: 'approuvee', coutPedagogique: 647.5, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-028', formationId: 'F25-002', collaborateur: 'Sébastien Leroy', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-10', statut: 'approuvee', coutPedagogique: 1112.11, heuresCommandees: 40, heuresRealisees: 34 },
  { id: 'D25-029', formationId: 'F25-033', collaborateur: 'Sébastien Leroy', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-10', statut: 'approuvee', coutPedagogique: 235, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-030', formationId: 'F25-046', collaborateur: 'Sébastien Leroy', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-10', statut: 'approuvee', desistement: true },
  { id: 'D25-031', formationId: 'F25-023', collaborateur: 'Marion Nguyen', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-10', statut: 'approuvee', coutPedagogique: 123.75, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-032', formationId: 'F25-016', collaborateur: 'Théo Garnier', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-10', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 5.5 },
  { id: 'D25-033', formationId: 'F25-011', collaborateur: 'Yann Martinez', direction: 'NSH', manager: 'Mélanie Nguyen', dateDemande: '2024-09-11', statut: 'approuvee', desistement: true },
  { id: 'D25-034', formationId: 'F25-034', collaborateur: 'Amélie Leroy', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-11', statut: 'approuvee', coutPedagogique: 470, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-035', formationId: 'F25-043', collaborateur: 'Amélie Leroy', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-11', statut: 'approuvee', coutPedagogique: 0 },
  { id: 'D25-036', formationId: 'F25-046', collaborateur: 'Samuel Morel', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-11', statut: 'approuvee', desistement: true, coutPedagogique: 66.21, heuresCommandees: 1.5, heuresRealisees: 0 },
  { id: 'D25-037', formationId: 'F25-031', collaborateur: 'Samuel Morel', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-11', statut: 'approuvee', coutPedagogique: 99, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-038', formationId: 'F25-021', collaborateur: 'Marie Caron', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-11', statut: 'approuvee', coutPedagogique: 134.37, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-039', formationId: 'F25-040', collaborateur: 'Charlotte Roy', direction: 'NSH', manager: 'Mélanie Nguyen', dateDemande: '2024-09-11', statut: 'approuvee' },
  { id: 'D25-040', formationId: 'F25-002', collaborateur: 'Marie Caron', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-11', statut: 'approuvee', coutPedagogique: 1066.68, heuresCommandees: 40, heuresRealisees: 33 },
  { id: 'D25-041', formationId: 'F25-042', collaborateur: 'Laura Bourgeois', direction: 'NSH', manager: 'Mélanie Nguyen', dateDemande: '2024-09-11', statut: 'approuvee', coutPedagogique: 1272, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-042', formationId: 'F25-043', collaborateur: 'Ludovic Dupont', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-13', statut: 'approuvee', coutPedagogique: 0 },
  { id: 'D25-043', formationId: 'F25-044', collaborateur: 'Ludovic Dupont', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-13', statut: 'approuvee', coutPedagogique: 66.67, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-044', formationId: 'F25-046', collaborateur: 'Ludovic Dupont', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-13', statut: 'approuvee', desistement: true },
  { id: 'D25-045', formationId: 'F25-026', collaborateur: 'Hélène Nicolas', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-13', statut: 'approuvee', coutPedagogique: 0, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-046', formationId: 'F25-004', collaborateur: 'Hélène Nicolas', direction: 'LO', manager: 'Romain Fournier', dateDemande: '2024-09-13', statut: 'approuvee', coutPedagogique: 264.29, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-047', formationId: 'F25-003', collaborateur: 'Justine Lemaire', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-13', statut: 'approuvee', coutPedagogique: 1500, heuresCommandees: 23.5, heuresRealisees: 23.5 },
  { id: 'D25-048', formationId: 'F25-029', collaborateur: 'Justine Lemaire', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-13', statut: 'rejetee', niveauRejet: 'rh' },
  { id: 'D25-049', formationId: 'F25-016', collaborateur: 'Romain Lopez', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-13', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 8 },
  { id: 'D25-050', formationId: 'F25-006', collaborateur: 'Delphine Perez', direction: 'D&D & TECH', manager: 'Manon Thomas', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 397.28, coutAnnexes: 33.91, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-051', formationId: 'F25-012', collaborateur: 'Delphine Perez', direction: 'D&D & TECH', manager: 'Manon Thomas', dateDemande: '2024-09-16', statut: 'approuvee', desistement: true },
  { id: 'D25-052', formationId: 'F25-003', collaborateur: 'Delphine Perez', direction: 'D&D & TECH', manager: 'Manon Thomas', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1500, heuresCommandees: 20, heuresRealisees: 20 },
  { id: 'D25-053', formationId: 'F25-003', collaborateur: 'Sébastien Fournier', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1538, heuresCommandees: 20, heuresRealisees: 20 },
  { id: 'D25-054', formationId: 'F25-005', collaborateur: 'Charlotte Martin', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1640, heuresCommandees: 40, heuresRealisees: 37.5 },
  { id: 'D25-055', formationId: 'F25-003', collaborateur: 'Céline Leroux', direction: 'M4B', manager: 'Julien Perez', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1538, heuresCommandees: 20, heuresRealisees: 8 },
  { id: 'D25-056', formationId: 'F25-003', collaborateur: 'Samuel Clément', direction: 'D&D & TECH', manager: 'Manon Thomas', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1500, heuresCommandees: 20, heuresRealisees: 20 },
  { id: 'D25-057', formationId: 'F25-002', collaborateur: 'Léa Sanchez', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1112.11, heuresCommandees: 40, heuresRealisees: 37 },
  { id: 'D25-058', formationId: 'F25-045', collaborateur: 'Sandrine Martinez', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 165, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-059', formationId: 'F25-007', collaborateur: 'Océane François', direction: 'DEO', manager: 'Clémence Pierre', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1352, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-060', formationId: 'F25-017', collaborateur: 'Clément Richard', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 990, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-061', formationId: 'F25-016', collaborateur: 'Étienne Marchand', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-062', formationId: 'F25-003', collaborateur: 'Pauline Roux', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1500, heuresCommandees: 20, heuresRealisees: 12 },
  { id: 'D25-063', formationId: 'F25-002', collaborateur: 'Clément Richard', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 1066.68, heuresCommandees: 40, heuresRealisees: 32.5 },
  { id: 'D25-064', formationId: 'F25-016', collaborateur: 'Océane Martinez', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-16', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 3 },
  { id: 'D25-065', formationId: 'F25-032', collaborateur: 'Romain Dumont', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-17', statut: 'rejetee', niveauRejet: 'rh' },
  { id: 'D25-066', formationId: 'F25-016', collaborateur: 'Margaux Muller', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 13.5 },
  { id: 'D25-067', formationId: 'F25-015', collaborateur: 'Camille Mathieu', direction: 'M4B', manager: 'Julien Perez', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 812, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-068', formationId: 'F25-006', collaborateur: 'Camille Mathieu', direction: 'M4B', manager: 'Julien Perez', dateDemande: '2024-09-17', statut: 'approuvee', desistement: true },
  { id: 'D25-069', formationId: 'F25-005', collaborateur: 'Marie Olivier', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 1640, heuresCommandees: 40, heuresRealisees: 34 },
  { id: 'D25-070', formationId: 'F25-041', collaborateur: 'Sarah Brun', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-17', statut: 'approuvee' },
  { id: 'D25-071', formationId: 'F25-022', collaborateur: 'Marie Olivier', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'rejetee', niveauRejet: 'manager' },
  { id: 'D25-072', formationId: 'F25-028', collaborateur: 'Marion Bourgeois', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-17', statut: 'approuvee' },
  { id: 'D25-073', formationId: 'F25-032', collaborateur: 'Quentin Fabre', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-17', statut: 'rejetee', niveauRejet: 'rh' },
  { id: 'D25-074', formationId: 'F25-003', collaborateur: 'Sandrine André', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 1500, heuresCommandees: 20, heuresRealisees: 20 },
  { id: 'D25-075', formationId: 'F25-015', collaborateur: 'Damien Nicolas', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 812, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-076', formationId: 'F25-013', collaborateur: 'Théo Sanchez', direction: 'M4B', manager: 'Julien Perez', dateDemande: '2024-09-17', statut: 'approuvee', desistement: true },
  { id: 'D25-077', formationId: 'F25-016', collaborateur: 'Théo Sanchez', direction: 'M4B', manager: 'Julien Perez', dateDemande: '2024-09-17', statut: 'approuvee', desistement: true },
  { id: 'D25-078', formationId: 'F25-030', collaborateur: 'Théo Sanchez', direction: 'M4B', manager: 'Julien Perez', dateDemande: '2024-09-17', statut: 'rejetee', niveauRejet: 'rh' },
  { id: 'D25-079', formationId: 'F25-016', collaborateur: 'Lucie Leroux', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 6 },
  { id: 'D25-080', formationId: 'F25-039', collaborateur: 'Lucie Leroux', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 320, heuresCommandees: 7, heuresRealisees: 7 },
  { id: 'D25-081', formationId: 'F25-016', collaborateur: 'Valérie Lemoine', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 720.5, heuresCommandees: 14, heuresRealisees: 10.5 },
  { id: 'D25-082', formationId: 'F25-037', collaborateur: 'Manon Gautier', direction: 'DEO', manager: 'Clémence Pierre', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 520, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-083', formationId: 'F25-038', collaborateur: 'Valérie Lemoine', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 520, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-084', formationId: 'F25-011', collaborateur: 'Fabien Guerin', direction: 'LO', manager: 'Florence Richard', dateDemande: '2024-09-17', statut: 'approuvee', desistement: true },
  { id: 'D25-085', formationId: 'F25-014', collaborateur: 'Étienne Lopez', direction: 'D&D & TECH', manager: 'Manon Thomas', dateDemande: '2024-09-17', statut: 'rejetee', niveauRejet: 'manager' },
  { id: 'D25-086', formationId: 'F25-002', collaborateur: 'Karine Dumas', direction: 'LIST', manager: 'Stéphanie Dupuis', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 1112.11, heuresCommandees: 40, heuresRealisees: 36 },
  { id: 'D25-087', formationId: 'F25-038', collaborateur: 'Océane Martinez', direction: 'DF', manager: 'Raphaël Petit', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 520, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-088', formationId: 'F25-048', collaborateur: 'Léa Sanchez', direction: 'LIST', manager: 'Clément Legrand', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 1990, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-089', formationId: 'F25-024', collaborateur: 'Karine Robert', direction: 'NSH', manager: 'Mélanie Nguyen', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 1352, heuresCommandees: 14, heuresRealisees: 14 },
  { id: 'D25-090', formationId: 'F25-015', collaborateur: 'Laetitia Lefèvre', direction: 'DRH', manager: 'Claire Olivier', dateDemande: '2024-09-17', statut: 'approuvee', coutPedagogique: 812, heuresCommandees: 14, heuresRealisees: 14 }
];
