import * as React from 'react';
import { OverlayDrawer } from '@fluentui/react-components';
import { Panneau, useTipi } from '../../etat/TipiContexte';
import DetailFormation from '../formations/DetailFormation';
import FormulaireFormation from '../formations/FormulaireFormation';
import DetailInscription from '../inscriptions/DetailInscription';
import styles from '../panneaux/panneau.module.scss';

/** Hôte unique des panneaux latéraux : détail d'une formation, d'une inscription ou formulaire. */
const PanneauLateral: React.FC = () => {
  const { panneau, validation, ouvrirPanneau } = useTipi();
  // Le dernier contenu reste affiché pendant l'animation de fermeture.
  const dernier = React.useRef<Panneau | undefined>(undefined);
  if (panneau) {
    dernier.current = panneau;
  }
  // Échap reste actif même si l'élément qui avait le focus vient de disparaître ou d'être
  // désactivé (après un enregistrement, par exemple) : le panneau ne reçoit alors plus la touche.
  const ecouter = !!panneau && !validation;
  React.useEffect(() => {
    if (!ecouter) {
      return undefined;
    }
    const surTouche = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && (!document.activeElement || document.activeElement === document.body)) {
        ouvrirPanneau(undefined);
      }
    };
    document.addEventListener('keydown', surTouche);
    return () => document.removeEventListener('keydown', surTouche);
  }, [ecouter, ouvrirPanneau]);
  const contenu = panneau || dernier.current;
  return (
    <OverlayDrawer
      open={!!panneau} position="end" className={styles.surface} aria-label="Détail"
      style={{ width: 'min(680px, 100vw)', maxWidth: '100vw', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      onOpenChange={(_, donnees) => { if (!donnees.open) { ouvrirPanneau(undefined); } }}
    >
      {contenu && contenu.type === 'formation' && <DetailFormation key={contenu.id} id={contenu.id} suite={contenu.suite} />}
      {contenu && contenu.type === 'inscription' && <DetailInscription key={contenu.id} id={contenu.id} depuisFormation={contenu.depuisFormation} consultation={contenu.consultation} />}
      {contenu && contenu.type === 'formulaire' && <FormulaireFormation key={contenu.id || 'nouvelle'} id={contenu.id} />}
    </OverlayDrawer>
  );
};

export default PanneauLateral;
