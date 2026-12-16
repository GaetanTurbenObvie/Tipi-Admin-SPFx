import * as React from 'react';
import logoTipi from '../../assets/tipi-logo.png';
import { PageId, useTipi } from '../../etat/TipiContexte';
import { Avatar } from '../commun/Identite';
import RechercheGlobale from './RechercheGlobale';
import styles from './coque.module.scss';

const TITRES: Record<PageId, { titre: string; sousTitre: string }> = {
  tableauDeBord: { titre: 'Tableau de bord', sousTitre: 'Vue d’ensemble de l’activité formation' },
  formations: { titre: 'Formations', sousTitre: 'Catalogue, places et inscrits' },
  inscriptions: { titre: 'Inscriptions', sousTitre: 'Suivi des demandes des collaborateurs' },
  approbations: { titre: 'Approbations', sousTitre: 'Demandes en attente de validation' },
  communications: { titre: 'Communications', sousTitre: 'Messages aux collaborateurs, envoi simulé' },
  historique: { titre: 'Historique', sousTitre: 'Toutes les actions réalisées' }
};

const EnTete: React.FC = () => {
  const { page, utilisateur, photo } = useTipi();
  return (
    <header className={styles.entete}>
      <img className={styles.logo} src={logoTipi} alt="TIPI" width={92} height={52} />
      <div className={styles.titres}>
        <h2 className={styles.titre}>{TITRES[page].titre}</h2>
        <p className={styles.sousTitre}>{TITRES[page].sousTitre}</p>
      </div>
      <div className={styles.outils}>
        <RechercheGlobale />
        <span className={styles.utilisateur} title={utilisateur}><Avatar nom={utilisateur} photo={photo} /></span>
      </div>
    </header>
  );
};

export default EnTete;
