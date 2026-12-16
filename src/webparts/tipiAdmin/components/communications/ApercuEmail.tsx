import * as React from 'react';
import logoTipi from '../../assets/tipi-logo.png';
import { useTipi } from '../../etat/TipiContexte';
import { IFormation, ModeleId } from '../../modeles/types';
import { trouverModele } from '../../templates/modelesEmail';
import { construireVariables, remplacerVariables, rendreEmailHtml } from '../../templates/rendreEmail';
import styles from './communications.module.scss';

export interface IApercuEmailProps {
  modeleId: ModeleId;
  formation: IFormation;
  objet: string;
  corps: string;
  /** Destinataire affiché ; absent, un nom générique est utilisé. */
  destinataire?: { nom: string; email: string };
}

/** Aperçu fidèle de l'email, isolé des styles de la page dans une iframe sans script. */
export const ApercuEmail: React.FC<IApercuEmailProps> = ({ modeleId, formation, objet, corps, destinataire }) => {
  const { occupation } = useTipi();
  const [hauteur, setHauteur] = React.useState(640);
  const restantes = occupation(formation).restantes;
  const variables = construireVariables(formation, restantes, destinataire ? destinataire.nom : 'Prénom Nom');
  const html = rendreEmailHtml({
    modele: trouverModele(modeleId), formation, restantes, corps: remplacerVariables(corps, variables), urlLogo: logoTipi
  });

  const ajuster = (e: React.SyntheticEvent<HTMLIFrameElement>): void => {
    const iframe = e.currentTarget;
    const doc = iframe.contentDocument;
    if (doc && doc.body) {
      setHauteur(doc.body.scrollHeight);
      // L'iframe peut recevoir le focus : elle relaie Échap pour que la modale se ferme normalement.
      doc.addEventListener('keydown', touche => {
        if (touche.key === 'Escape') {
          iframe.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        }
      });
    }
  };

  return (
    <div className={styles.message}>
      <dl className={styles.enteteMessage}>
        <dt>De</dt><dd>Formation RH</dd>
        <dt>À</dt><dd>{destinataire ? `${destinataire.nom} <${destinataire.email}>` : 'Aucun destinataire'}</dd>
        <dt>Objet</dt><dd className={styles.objet}>{remplacerVariables(objet, variables)}</dd>
      </dl>
      <iframe className={styles.cadre} title="Aperçu de l’email" sandbox="allow-same-origin" srcDoc={html} style={{ height: hauteur }} onLoad={ajuster} />
    </div>
  );
};
