import { Trimestre } from '../modeles/types';

const deuxChiffres = (n: number): string => (n < 10 ? `0${n}` : `${n}`);

/** Convertit une date ISO (aaaa-mm-jj) en date locale, sans décalage de fuseau horaire. */
export const versDate = (iso: string): Date => {
  if (iso.length > 10) {
    return new Date(iso);
  }
  const [annee, mois, jour] = iso.split('-').map(Number);
  return new Date(annee, mois - 1, jour);
};

export const versIso = (date: Date): string =>
  `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;

export const aujourdhui = (): string => versIso(new Date());

export const ajouterJours = (iso: string, jours: number): string => {
  const date = versDate(iso);
  date.setDate(date.getDate() + jours);
  return versIso(date);
};

/** Décale une date tombant un week-end au lundi suivant. */
export const jourOuvre = (iso: string): string => {
  const jour = versDate(iso).getDay();
  return jour === 6 ? ajouterJours(iso, 2) : jour === 0 ? ajouterJours(iso, 1) : iso;
};

export const anneeDe = (iso: string): number => Number(iso.slice(0, 4));
export const moisDe = (iso: string): number => Number(iso.slice(5, 7)) - 1;
export const trimestreDe = (iso: string): Trimestre => `T${Math.floor(moisDe(iso) / 3) + 1}` as Trimestre;

export const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const MOIS_LONGS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
];

/** Format court pour les tableaux, avec espaces insécables : « 4 sept. 2027 ». */
export const formaterDate = (iso: string): string => {
  const date = versDate(iso);
  return `${date.getDate()}\u00a0${MOIS_COURTS[date.getMonth()]}\u00a0${date.getFullYear()}`;
};

export const formaterDateLongue = (iso: string): string => {
  const date = versDate(iso);
  return `${date.getDate() === 1 ? '1er' : date.getDate()} ${MOIS_LONGS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formaterDateHeure = (iso: string): string => {
  const date = versDate(iso);
  return `${formaterDate(versIso(date))} à ${deuxChiffres(date.getHours())}:${deuxChiffres(date.getMinutes())}`;
};

/** Période compacte : « 6 et 7 janv. 2027 », « 12 au 16 avr. 2027 » ou « 14 sept. 2026 au 3 mars 2027 ». */
export const formaterPeriodeCourte = (debut: string, fin: string): string => {
  if (debut === fin) {
    return formaterDate(debut);
  }
  if (debut.slice(0, 7) === fin.slice(0, 7)) {
    const liaison = versDate(fin).getDate() - versDate(debut).getDate() === 1 ? 'et' : 'au';
    return `${versDate(debut).getDate()}\u00a0${liaison}\u00a0${formaterDate(fin)}`;
  }
  return `${formaterDate(debut)} au\u00a0${formaterDate(fin)}`;
};

/** Période rédigée : « 4 mars 2027 », « du 4 au 5 mars 2027 » ou « du 4 mars au 2 avril 2027 ». */
export const formaterPeriode = (debut: string, fin: string): string => {
  const finLongue = formaterDateLongue(fin);
  if (debut === fin) {
    return finLongue;
  }
  let debutLong = formaterDateLongue(debut);
  if (debut.slice(0, 7) === fin.slice(0, 7)) {
    debutLong = debutLong.split(/\s/)[0];
  } else if (debut.slice(0, 4) === fin.slice(0, 4)) {
    debutLong = debutLong.replace(/\s\d{4}$/, '');
  }
  return `du ${debutLong} au ${finLongue}`;
};

export const joursEntre = (debut: string, fin: string): number =>
  Math.round((versDate(fin).getTime() - versDate(debut).getTime()) / 86400000);
