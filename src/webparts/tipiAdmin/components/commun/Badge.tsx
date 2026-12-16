import * as React from 'react';
import { STATUTS_DEMANDE, STATUTS_FORMATION, Tonalite } from '../../modeles/statuts';
import { IDemande, StatutFormationAffiche } from '../../modeles/types';
import styles from './commun.module.scss';

export const Badge: React.FC<{ tonalite: Tonalite; children: React.ReactNode }> = ({ tonalite, children }) => (
  <span className={`${styles.badge} ${styles[tonalite]}`}>{children}</span>
);

export const BadgeDemande: React.FC<{ demande: IDemande }> = ({ demande }) => {
  const { libelle, tonalite } = STATUTS_DEMANDE[demande.statut];
  return (
    <>
      <Badge tonalite={tonalite}>{libelle}</Badge>
      {demande.desistement && <span className={styles.mention}>Désistement</span>}
    </>
  );
};

export const BadgeFormation: React.FC<{ statut: StatutFormationAffiche }> = ({ statut }) => (
  <Badge tonalite={STATUTS_FORMATION[statut].tonalite}>{STATUTS_FORMATION[statut].libelle}</Badge>
);
