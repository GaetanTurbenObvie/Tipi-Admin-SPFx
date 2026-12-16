import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { ArrowLeft20Regular, Dismiss20Regular } from '@fluentui/react-icons';
import { useTipi } from '../../etat/TipiContexte';
import styles from './panneau.module.scss';

/** En-tête commun des panneaux latéraux. */
export const EntetePanneau: React.FC<{ titre: string; children?: React.ReactNode; retour?: () => void }> = ({ titre, children, retour }) => {
  const { ouvrirPanneau } = useTipi();
  const refTitre = React.useRef<HTMLHeadingElement>(null);
  // Quand le contenu du panneau change (formulaire → détail…), l'élément actif disparaît :
  // le focus revient sur le titre pour que la touche Échap et les lecteurs d'écran suivent.
  React.useEffect(() => { if (refTitre.current) { refTitre.current.focus(); } }, []);
  return (
    <header className={styles.entete}>
      {retour && <Button appearance="subtle" icon={<ArrowLeft20Regular />} aria-label="Revenir à la formation" onClick={retour} />}
      <div className={styles.enteteTextes}>
        <h2 ref={refTitre} tabIndex={-1} className={styles.titre}>{titre}</h2>
        {children && <div className={styles.sousTitre}>{children}</div>}
      </div>
      <Button appearance="subtle" icon={<Dismiss20Regular />} aria-label="Fermer le panneau" onClick={() => ouvrirPanneau(undefined)} />
    </header>
  );
};

/** Liste d'informations en lecture seule. */
export const Informations: React.FC<{ lignes: [string, React.ReactNode][] }> = ({ lignes }) => (
  <dl className={styles.infos}>
    {lignes.map(([libelle, valeur]) => <div key={libelle}><dt>{libelle}</dt><dd>{valeur}</dd></div>)}
  </dl>
);
