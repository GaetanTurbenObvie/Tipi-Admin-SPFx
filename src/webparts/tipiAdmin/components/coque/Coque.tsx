import * as React from 'react';
import { PageId, useTipi } from '../../etat/TipiContexte';
import ModaleValidation from '../approbations/ModaleValidation';
import PageApprobations from '../pages/PageApprobations';
import PageCommunications from '../pages/PageCommunications';
import PageFormations from '../pages/PageFormations';
import PageHistorique from '../pages/PageHistorique';
import PageInscriptions from '../pages/PageInscriptions';
import PageTableauDeBord from '../pages/PageTableauDeBord';
import EnTete from './EnTete';
import NavigationLaterale from './NavigationLaterale';
import PanneauLateral from './PanneauLateral';
import { useHauteurDisponible } from './useHauteurDisponible';
import styles from './coque.module.scss';

const PAGES: Record<PageId, React.FC> = {
  tableauDeBord: PageTableauDeBord,
  formations: PageFormations,
  inscriptions: PageInscriptions,
  approbations: PageApprobations,
  communications: PageCommunications,
  historique: PageHistorique
};

/** Pages dont la mise en page est fixe : seul leur tableau défile. */
const PAGES_FIXES: PageId[] = ['formations', 'inscriptions', 'approbations', 'historique'];

/** Structure générale : en-tête, navigation, page active, panneau latéral et modales. */
const Coque: React.FC = () => {
  const { page, cleNavigation } = useTipi();
  const Page = PAGES[page];
  const racine = React.useRef<HTMLDivElement>(null);
  const hauteur = useHauteurDisponible(racine);
  return (
    <div ref={racine} className={styles.application} style={{ height: hauteur }}>
      <EnTete />
      <div className={styles.corps}>
        <NavigationLaterale />
        {/* La clé force une page neuve à chaque navigation : filtres transmis et défilement en haut. */}
        <main className={styles.contenu} key={cleNavigation}>
          <div className={`${styles.page} ${PAGES_FIXES.indexOf(page) !== -1 ? styles.pageFixe : ''}`}><Page /></div>
        </main>
      </div>
      <PanneauLateral />
      <ModaleValidation />
    </div>
  );
};

export default Coque;
