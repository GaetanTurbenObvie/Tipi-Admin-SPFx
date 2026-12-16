import * as React from 'react';
import { CheckmarkCircle24Regular, DismissCircle24Regular, PersonClock24Regular, PeopleCommunity24Regular } from '@fluentui/react-icons';
import { STATUTS_DEMANDE, Tonalite } from '../../modeles/statuts';
import { StatutDemande } from '../../modeles/types';
import { COULEURS } from '../../theme/tipiTheme';
import { formaterNombre, formaterTaux } from '../../utilitaires/format';
import styles from './graphiques.module.scss';

const COULEUR_TONALITE: Record<Tonalite, string> = {
  orange: COULEURS.tipiOrange, bleu: COULEURS.tipiBleuVif, vert: COULEURS.tipiVert,
  rouge: COULEURS.tipiRouge, taupe: COULEURS.tipiTaupe, neutre: COULEURS.tipiBeige
};

const ICONES: Record<StatutDemande, React.ReactElement> = {
  enAttenteManager: <PersonClock24Regular />, enAttenteRH: <PeopleCommunity24Regular />,
  approuvee: <CheckmarkCircle24Regular />, rejetee: <DismissCircle24Regular />
};

// Demi-cercle de gauche à droite ; sa longueur est ramenée à 100 par `pathLength`.
const ARC = 'M 11 60 A 49 49 0 0 1 109 60';

export interface IJaugesStatutsProps {
  donnees: { statut: StatutDemande; nombre: number }[];
  onStatut: (statut: StatutDemande) => void;
}

/** Part de chaque statut dans l'ensemble des demandes. Chaque jauge ouvre la liste filtrée correspondante. */
export const JaugesStatuts: React.FC<IJaugesStatutsProps> = ({ donnees, onStatut }) => {
  const total = donnees.reduce((somme, d) => somme + d.nombre, 0);
  return (
    <ul className={styles.jauges}>
      {donnees.map(({ statut, nombre }) => {
        const { libelle, tonalite } = STATUTS_DEMANDE[statut];
        const couleur = COULEUR_TONALITE[tonalite];
        const part = total ? nombre / total : 0;
        return (
          <li key={statut}>
            <button
              type="button" className={styles.jauge} onClick={() => onStatut(statut)}
              title={`${libelle} : ${formaterTaux(part)} des demandes`}
            >
              <span className={styles.jaugeDessin} style={{ color: couleur }}>
                <svg viewBox="0 0 120 60" width="100%" aria-hidden="true">
                  <path d={ARC} fill="none" stroke={couleur} strokeWidth="18" opacity="0.18" />
                  {nombre > 0 && (
                    <path className={styles.jaugeArc} d={ARC} fill="none" stroke={couleur} strokeWidth="18" pathLength={100} strokeDasharray={`${part * 100} 100`} />
                  )}
                </svg>
                <span className={styles.jaugeIcone}>{ICONES[statut]}</span>
              </span>
              <span className={styles.jaugeValeur}><strong>{formaterNombre(nombre)}</strong> / {formaterNombre(total)}</span>
              <span className={styles.jaugeLibelle}>{libelle}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
