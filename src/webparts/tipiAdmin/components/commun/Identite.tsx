import * as React from 'react';
import { Tonalite } from '../../modeles/statuts';
import { initiales } from '../../utilitaires/format';
import styles from './commun.module.scss';

const TONALITES: Tonalite[] = ['bleu', 'taupe', 'vert', 'orange'];

/** Photo de la personne ou, à défaut, pastille d'initiales ; la teinte dépend du nom et reste donc stable d'une page à l'autre. */
export const Avatar: React.FC<{ nom: string; photo?: string }> = ({ nom, photo }) => {
  const [illisible, setIllisible] = React.useState(false);
  if (photo && !illisible) {
    return <img className={`${styles.avatar} ${styles.photo}`} src={photo} alt="" onError={() => setIllisible(true)} />;
  }
  const somme = nom.split('').reduce((total, lettre) => total + lettre.charCodeAt(0), 0);
  return (
    <span className={`${styles.avatar} ${styles[TONALITES[somme % TONALITES.length]]}`} aria-hidden="true">
      {initiales(nom)}
    </span>
  );
};

/** Collaborateur : initiales, nom et information secondaire. */
export const Identite: React.FC<{ nom: string; detail?: string }> = ({ nom, detail }) => (
  <div className={styles.identite}>
    <Avatar nom={nom} />
    <div className={styles.identiteTexte}>
      <div className={styles.principal}>{nom}</div>
      {detail && <div className={styles.secondaire}>{detail}</div>}
    </div>
  </div>
);

/** Deux lignes de texte : principale et secondaire. */
export const DeuxLignes: React.FC<{ titre: React.ReactNode; detail?: React.ReactNode; leger?: boolean }> =
  ({ titre, detail, leger }) => (
    <div>
      <div className={leger ? undefined : styles.principal}>{titre}</div>
      {detail && <div className={styles.secondaire}>{detail}</div>}
    </div>
  );
