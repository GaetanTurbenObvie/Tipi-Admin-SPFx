import * as React from 'react';
import {
  Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, Field, Textarea
} from '@fluentui/react-components';
import { useTipi } from '../../etat/TipiContexte';
import { IDemande } from '../../modeles/types';
import { evaluerApprobation } from '../../services/operations';
import { estEnAttente } from '../../utilitaires/calculs';
import { pluriel } from '../../utilitaires/format';
import styles from './approbations.module.scss';

const NOMS_AFFICHES = 4;

/** Confirmation d'une approbation ou d'un rejet, à l'unité ou en groupe. */
const ModaleValidation: React.FC = () => {
  const {
    etat, jour, validation, demanderValidation, approuver, rejeter, notifier, trouverCollaborateur, trouverFormation
  } = useTipi();
  const [motif, setMotif] = React.useState('');
  const [erreur, setErreur] = React.useState(false);

  React.useEffect(() => { setMotif(''); setErreur(false); }, [validation]);

  const ids = validation ? validation.ids : [];
  const demandes = etat.demandes.filter(d => ids.indexOf(d.id) !== -1 && estEnAttente(d));
  const bilan = evaluerApprobation(etat, ids, jour);
  const rejet = !!validation && validation.action === 'rejeter';
  const traitables = rejet ? demandes.length : bilan.versRH.length + bilan.confirmees.length;

  const nommer = (liste: IDemande[]): string => {
    const noms = liste.slice(0, NOMS_AFFICHES).map(d => {
      const c = trouverCollaborateur(d.collaborateurId);
      return c ? c.nom : '';
    }).join(', ');
    const reste = liste.length - NOMS_AFFICHES;
    return reste > 0 ? `${noms} et ${pluriel(reste, 'autre', 'autres')}` : noms;
  };

  const fermer = (): void => demanderValidation(undefined);

  const confirmer = (): void => {
    if (rejet) {
      if (!motif.trim()) {
        setErreur(true);
        return;
      }
      const nombre = rejeter(ids, motif.trim());
      notifier({ titre: pluriel(nombre, 'demande rejetée', 'demandes rejetées'), detail: 'Le motif est enregistré dans l’historique.' });
    } else {
      const resultat = approuver(ids);
      const details = [
        resultat.versRH.length ? `${pluriel(resultat.versRH.length, 'demande transmise', 'demandes transmises')} aux RH` : '',
        resultat.confirmees.length ? pluriel(resultat.confirmees.length, 'inscription confirmée', 'inscriptions confirmées') : '',
        resultat.bloquees.length ? `${pluriel(resultat.bloquees.length, 'demande reste', 'demandes restent')} en attente` : ''
      ].filter(Boolean).join(', ');
      notifier({
        titre: pluriel(resultat.versRH.length + resultat.confirmees.length, 'demande approuvée', 'demandes approuvées'),
        detail: `${details}.`
      });
    }
    fermer();
  };

  const nombreTitre = pluriel(demandes.length, 'demande', 'demandes');

  return (
    <Dialog open={!!validation} onOpenChange={(_, d) => { if (!d.open) { fermer(); } }}>
      <DialogSurface style={{ maxWidth: 540 }}>
        <DialogBody>
          <DialogTitle>{rejet ? 'Rejeter' : 'Approuver'} {nombreTitre} ?</DialogTitle>
          <DialogContent>
            {rejet ? (
              <>
                <p className={styles.modaleTexte}>{nommer(demandes)}</p>
                <Field
                  label="Motif du rejet" required
                  validationState={erreur ? 'error' : 'none'}
                  validationMessage={erreur ? 'Indiquez un motif pour rejeter.' : undefined}
                  hint={demandes.length > 1 ? 'Le même motif est enregistré pour toutes les demandes.' : undefined}
                >
                  <Textarea value={motif} rows={4} resize="vertical" onChange={(_, d) => { setMotif(d.value); setErreur(false); }} />
                </Field>
              </>
            ) : (
              <ul className={styles.bilan}>
                {bilan.versRH.length > 0 && (
                  <li className={styles.bilanBleu}>
                    <strong>{bilan.versRH.length}</strong>
                    <div>
                      Validation manager, puis transmission au service RH
                      <span>{nommer(bilan.versRH)}</span>
                    </div>
                  </li>
                )}
                {bilan.confirmees.length > 0 && (
                  <li className={styles.bilanVert}>
                    <strong>{bilan.confirmees.length}</strong>
                    <div>
                      Validation RH, {bilan.confirmees.length > 1 ? 'inscriptions confirmées' : 'inscription confirmée'}
                      <span>{nommer(bilan.confirmees)}</span>
                    </div>
                  </li>
                )}
                {bilan.bloquees.length > 0 && (
                  <li className={styles.bilanOrange}>
                    <strong>{bilan.bloquees.length}</strong>
                    <div>
                      {bilan.bloquees.length > 1 ? 'Resteront' : 'Restera'} en attente, faute de place dans la session
                      {bilan.bloquees.slice(0, NOMS_AFFICHES).map(d => {
                        const c = trouverCollaborateur(d.collaborateurId);
                        const f = trouverFormation(d.formationId);
                        return <span key={d.id}>{c && c.nom} : {f && f.intitule}</span>;
                      })}
                    </div>
                  </li>
                )}
              </ul>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={fermer}>Annuler</Button>
            <Button appearance="primary" style={{ whiteSpace: 'nowrap' }} onClick={confirmer} disabled={traitables === 0} className={rejet ? styles.boutonRejet : undefined}>
              {rejet ? 'Rejeter' : 'Approuver'} {traitables > 1 ? `les ${traitables} demandes` : 'la demande'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default ModaleValidation;
