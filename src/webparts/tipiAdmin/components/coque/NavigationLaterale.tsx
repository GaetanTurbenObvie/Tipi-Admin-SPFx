import * as React from 'react';
import {
  Board20Filled, Board20Regular, CheckmarkCircle20Filled, CheckmarkCircle20Regular,
  HatGraduation20Filled, HatGraduation20Regular, History20Filled, History20Regular, Mail20Filled, Mail20Regular,
  PeopleTeam20Filled, PeopleTeam20Regular
} from '@fluentui/react-icons';
import { PageId, useTipi } from '../../etat/TipiContexte';
import styles from './coque.module.scss';

const RUBRIQUES: { id: PageId; libelle: string; icone: React.ReactElement; iconeActive: React.ReactElement }[] = [
  { id: 'tableauDeBord', libelle: 'Tableau de bord', icone: <Board20Regular />, iconeActive: <Board20Filled /> },
  { id: 'formations', libelle: 'Formations', icone: <HatGraduation20Regular />, iconeActive: <HatGraduation20Filled /> },
  { id: 'inscriptions', libelle: 'Inscriptions', icone: <PeopleTeam20Regular />, iconeActive: <PeopleTeam20Filled /> },
  { id: 'approbations', libelle: 'Approbations', icone: <CheckmarkCircle20Regular />, iconeActive: <CheckmarkCircle20Filled /> },
  { id: 'communications', libelle: 'Communications', icone: <Mail20Regular />, iconeActive: <Mail20Filled /> },
  { id: 'historique', libelle: 'Historique', icone: <History20Regular />, iconeActive: <History20Filled /> }
];

const NavigationLaterale: React.FC = () => {
  const { page, naviguer } = useTipi();
  return (
    <nav className={styles.navigation} aria-label="Navigation TIPI">
      <ul className={styles.liens}>
        {RUBRIQUES.map(r => {
          const actif = r.id === page;
          return (
            <li key={r.id}>
              <button
                type="button" title={r.libelle} aria-current={actif ? 'page' : undefined}
                className={`${styles.lien} ${actif ? styles.lienActif : ''}`} onClick={() => naviguer(r.id)}
              >
                {actif ? r.iconeActive : r.icone}
                <span className={styles.libelleNav}>{r.libelle}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default NavigationLaterale;
