import * as React from 'react';
import { Checkmark16Filled, Dismiss16Filled } from '@fluentui/react-icons';
import { IDemande } from '../../modeles/types';
import styles from './commun.module.scss';

type EtatEtape = 'faite' | 'active' | 'attente' | 'rejetee';

const CLASSES: Record<EtatEtape, string> = {
  faite: styles.etapeFaite, active: styles.etapeActive, attente: '', rejetee: styles.etapeRejetee
};
const LIBELLES: Record<EtatEtape, string> = {
  faite: 'validé', active: 'en attente', attente: 'à venir', rejetee: 'rejeté'
};

const Etape: React.FC<{ nom: string; etat: EtatEtape }> = ({ nom, etat }) => (
  <span className={`${styles.etape} ${CLASSES[etat]}`} title={`${nom} : ${LIBELLES[etat]}`}>
    <span className={styles.etapePastille} aria-hidden="true">
      {etat === 'faite' && <Checkmark16Filled />}
      {etat === 'rejetee' && <Dismiss16Filled />}
    </span>
    {nom}
  </span>
);

/** Circuit de validation en deux niveaux : manager puis RH. */
export const EtapesValidation: React.FC<{ demande: IDemande }> = ({ demande }) => {
  const { statut, niveauRejet } = demande;
  const manager: EtatEtape = statut === 'enAttenteManager' ? 'active' : niveauRejet === 'manager' ? 'rejetee' : 'faite';
  const rh: EtatEtape =
    statut === 'enAttenteRH' ? 'active'
      : statut === 'approuvee' ? 'faite'
        : niveauRejet === 'rh' ? 'rejetee' : 'attente';
  return (
    <span className={styles.etapes} role="img" aria-label={`Manager : ${LIBELLES[manager]}. RH : ${LIBELLES[rh]}.`}>
      <Etape nom="Manager" etat={manager} />
      <span className={styles.etapeLien} />
      <Etape nom="RH" etat={rh} />
    </span>
  );
};
