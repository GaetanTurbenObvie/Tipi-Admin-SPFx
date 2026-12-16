import { IFormation } from '../modeles/types';
import { COULEURS } from '../theme/tipiTheme';
import { formaterPeriode } from '../utilitaires/dates';
import { formaterNombre, pluriel } from '../utilitaires/format';
import { IModeleEmail } from './modelesEmail';

/** Construit la valeur de chaque variable pour un destinataire et une formation. */
export const construireVariables = (
  formation: IFormation, restantes: number, collaborateur: string
): Record<string, string> => ({
  collaborateur,
  formation: formation.intitule,
  date: formation.dateDebut === formation.dateFin
    ? `le ${formaterPeriode(formation.dateDebut, formation.dateFin)}`
    : formaterPeriode(formation.dateDebut, formation.dateFin),
  horaires: formation.horaires || 'horaires à confirmer',
  lieu: formation.lieu || 'à confirmer',
  organisme: formation.organisme,
  duree: pluriel(formation.dureeHeures, 'heure', 'heures'),
  places: pluriel(restantes, 'place', 'places'),
  description: formation.description
});

/** Remplace les variables connues ; une variable inconnue reste visible pour être corrigée. */
export const remplacerVariables = (texte: string, variables: Record<string, string>): string =>
  texte.replace(/\{\{\s*(\w+)\s*\}\}/g, (brut, cle: string) =>
    Object.prototype.hasOwnProperty.call(variables, cle) ? variables[cle] : brut);

const echapper = (texte: string): string =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ligne = (libelle: string, valeur: string): string => `
  <tr>
    <td style="padding:7px 16px 7px 0;color:${COULEURS.tipiTaupeFonce};font-size:13px;white-space:nowrap;vertical-align:top">${libelle}</td>
    <td style="padding:7px 0;font-size:14px;font-weight:600;vertical-align:top">${echapper(valeur)}</td>
  </tr>`;

/** Email HTML complet (mise en page en tableaux et styles en ligne, compatibles Outlook). */
export const rendreEmailHtml = (options: {
  modele: IModeleEmail;
  formation: IFormation;
  restantes: number;
  corps: string;
  urlLogo: string;
}): string => {
  const { modele, formation, restantes, corps, urlLogo } = options;
  const paragraphes = corps.split(/\n\s*\n/)
    .filter(p => p.trim())
    .map(p => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6">${echapper(p.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('');
  const taux = formation.capacite > 0
    ? Math.min(100, Math.round(((formation.capacite - restantes) / formation.capacite) * 100)) : 100;

  const jauge = modele.afficherPlaces ? `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">
      <tr><td style="background:${COULEURS.tipiTrait};border-radius:4px;font-size:0;line-height:0">
        <div style="width:${taux}%;height:8px;background:${COULEURS.tipiBleu};border-radius:4px"></div>
      </td></tr>
      <tr><td style="padding-top:8px;font-size:13px;color:${COULEURS.tipiEncreDouce}">
        ${formaterNombre(restantes)} sur ${formaterNombre(formation.capacite)} places encore disponibles
      </td></tr>
    </table>` : '';

  const bouton = modele.bouton ? `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 6px"><tr>
      <td style="background:${COULEURS.tipiBleu};border-radius:8px;padding:13px 24px;color:#ffffff;font-size:15px;font-weight:600">${echapper(modele.bouton)}</td>
    </tr></table>` : '';

  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:${COULEURS.tipiBeigePale};font-family:'Segoe UI',Arial,sans-serif;color:${COULEURS.tipiEncre}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden">
  <tr><td style="background:${COULEURS.tipiBleu};padding:20px 32px">
    <img src="${echapper(urlLogo)}" alt="TIPI" width="92" style="display:block;border:0;color:#ffffff;font-size:22px">
  </td></tr>
  <tr><td style="padding:30px 32px 8px">
    <div style="font-size:13px;font-weight:600;color:${COULEURS.tipiTaupeFonce};margin-bottom:6px">${echapper(modele.surtitre)}</div>
    <h1 style="margin:0 0 22px;font-size:24px;line-height:1.25;color:${COULEURS.tipiBleu}">${echapper(formation.intitule)}</h1>
    ${paragraphes}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;background:${COULEURS.tipiFond};border-radius:10px"><tr><td style="padding:14px 20px 18px">
      <table role="presentation" cellpadding="0" cellspacing="0">
        ${ligne('Date', formaterPeriode(formation.dateDebut, formation.dateFin))}
        ${ligne('Horaires', formation.horaires || 'À confirmer')}
        ${ligne('Lieu', formation.lieu || 'À confirmer')}
        ${ligne('Organisme', formation.organisme)}
        ${ligne('Durée', pluriel(formation.dureeHeures, 'heure', 'heures'))}
      </table>${jauge}
    </td></tr></table>
    ${bouton}
  </td></tr>
  <tr><td style="padding:20px 32px 28px;font-size:13px;line-height:1.5;color:${COULEURS.tipiEncreDouce}">
    Le service Ressources humaines<br>Message préparé avec TIPI, votre espace formation.
  </td></tr>
</table></body></html>`;
};
