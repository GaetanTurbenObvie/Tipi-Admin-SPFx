import * as React from 'react';
import { Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle } from '@fluentui/react-components';
import { useTipi } from '../../etat/TipiContexte';
import { trouverDestinataire } from '../../utilitaires/calculs';
import { formaterDateHeure } from '../../utilitaires/dates';
import { pluriel } from '../../utilitaires/format';
import { ApercuEmail } from './ApercuEmail';
import styles from './communications.module.scss';

/** Relecture d'une communication déjà simulée. */
export const ModaleCommunication: React.FC<{ id: string | undefined; fermer: () => void }> = ({ id, fermer }) => {
  const { etat, trouverFormation } = useTipi();
  const communication = etat.communications.filter(c => c.id === id)[0];
  const formation = communication && trouverFormation(communication.formationId);
  return (
    <Dialog open={!!communication && !!formation} onOpenChange={(_, d) => { if (!d.open) { fermer(); } }}>
      <DialogSurface style={{ maxWidth: 720 }}>
        {communication && formation && (
          <DialogBody>
            <DialogTitle>Envoi simulé</DialogTitle>
            <DialogContent>
              <p className={styles.mention}>
                {formaterDateHeure(communication.date)}, par {communication.auteur}. {pluriel(communication.destinataires.length, 'destinataire', 'destinataires')} : {' '}
                {communication.destinataires.slice(0, 6).map(d => trouverDestinataire(etat, d).nom).join(', ')}
                {communication.destinataires.length > 6 ? '…' : '.'}
              </p>
              <ApercuEmail
                modeleId={communication.modeleId} formation={formation} objet={communication.objet} corps={communication.corps}
                destinataire={trouverDestinataire(etat, communication.destinataires[0])}
              />
            </DialogContent>
            <DialogActions><Button onClick={fermer}>Fermer</Button></DialogActions>
          </DialogBody>
        )}
      </DialogSurface>
    </Dialog>
  );
};
