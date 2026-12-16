import * as React from 'react';
import { FluentProvider, Spinner } from '@fluentui/react-components';
import { FournisseurTipi } from '../etat/TipiContexte';
import { IEtatTipi } from '../modeles/types';
import { THEME_TIPI } from '../theme/tipiTheme';
import Coque from './coque/Coque';
import { ITipiAdminProps } from './ITipiAdminProps';

/** Racine de l'application : thème TIPI, chargement des données puis affichage de la coque. */
const TipiAdmin: React.FC<ITipiAdminProps> = ({ userDisplayName, userPhotoUrl, depot }) => {
  const [etat, setEtat] = React.useState<IEtatTipi | undefined>(undefined);
  const [erreur, setErreur] = React.useState(false);

  React.useEffect(() => {
    let actif = true;
    depot.charger().then(
      donnees => { if (actif) { setEtat(donnees); } },
      () => { if (actif) { setErreur(true); } }
    );
    return () => { actif = false; };
  }, [depot]);

  return (
    <FluentProvider theme={THEME_TIPI} style={{ background: 'transparent' }}>
      {etat
        ? <FournisseurTipi depot={depot} etatInitial={etat} utilisateur={userDisplayName} photo={userPhotoUrl}><Coque /></FournisseurTipi>
        : erreur
          ? <p role="alert">Les données n’ont pas pu être chargées. Rechargez la page pour réessayer.</p>
          : <Spinner label="Chargement de TIPI" style={{ padding: 80 }} />}
    </FluentProvider>
  );
};

export default TipiAdmin;
