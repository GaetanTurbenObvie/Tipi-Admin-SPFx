import * as React from 'react';
import {
  Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, Field, Input, Spinner, Textarea
} from '@fluentui/react-components';
import {
  CalendarClock20Regular, CalendarEdit20Regular, ChevronLeft20Regular, ChevronRight20Regular, Dismiss12Regular,
  MailCheckmark20Regular, MegaphoneLoud20Regular, Seat20Regular, Send20Regular
} from '@fluentui/react-icons';
import { DUREE_SIMULATION_ENVOI } from '../../config/regles';
import { useTipi } from '../../etat/TipiContexte';
import { ModeleId } from '../../modeles/types';
import { MODELES_EMAIL, trouverModele, VARIABLES } from '../../templates/modelesEmail';
import { estAVenir, trouverDestinataire, trouverInscrits } from '../../utilitaires/calculs';
import { formaterDate, formaterDateHeure } from '../../utilitaires/dates';
import { pluriel } from '../../utilitaires/format';
import { Carte } from '../commun/Carte';
import { EtatVide } from '../commun/EtatVide';
import { ListeChoix } from '../commun/Filtres';
import { ApercuEmail } from '../communications/ApercuEmail';
import styles from '../communications/communications.module.scss';
import { ModaleCommunication } from '../communications/ModaleCommunication';
import { SelecteurPersonnes } from '../communications/SelecteurPersonnes';

const ICONES: Record<ModeleId, React.ReactElement> = {
  nouvelle: <MegaphoneLoud20Regular />, places: <Seat20Regular />,
  confirmation: <MailCheckmark20Regular />, rappel: <CalendarClock20Regular />, modification: <CalendarEdit20Regular />
};

const DESTINATAIRES_AFFICHES = 6;
const CLES_VARIABLES = VARIABLES.map(v => v.cle);

const PageCommunications: React.FC = () => {
  const { etat, jour, parametres, trouverFormation, occupation, envoyerCommunication, notifier, naviguer } = useTipi();

  const formations = etat.formations
    .filter(f => estAVenir(f, jour) || f.id === parametres.formationId)
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut));

  const [modeleId, setModeleId] = React.useState<ModeleId>(parametres.modeleId || 'nouvelle');
  const modele = trouverModele(modeleId);
  const [formationId, setFormationId] = React.useState(parametres.formationId || (formations[0] ? formations[0].id : ''));
  /** Inscrits à la session, repris d'office par les messages qui leur sont destinés. */
  const inscritsDe = (id: string): string[] => trouverInscrits(etat, id).map(c => c.id);
  const [choisis, setChoisis] = React.useState<string[]>(modele.destinataires === 'inscrits' ? inscritsDe(formationId) : []);
  const [objet, setObjet] = React.useState(modele.objet);
  const [corps, setCorps] = React.useState(modele.corps);
  const [tousVisibles, setTousVisibles] = React.useState(false);
  const [apercu, setApercu] = React.useState(0);
  const [confirmation, setConfirmation] = React.useState(false);
  const [envoi, setEnvoi] = React.useState(false);
  const [relue, setRelue] = React.useState<string | undefined>(undefined);

  const zoneCorps = React.useRef<HTMLTextAreaElement>(null);
  const minuterie = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(minuterie.current), []);

  const formation = trouverFormation(formationId);
  if (!formation) {
    return <Carte titre="Nouvelle communication"><EtatVide titre="Aucune formation à venir" texte="Créez une formation pour préparer une communication." /></Carte>;
  }

  const destinataires = choisis.map(id => trouverDestinataire(etat, id));
  const pourInscrits = modele.destinataires === 'inscrits';
  const inscritsRetires = pourInscrits ? inscritsDe(formationId).filter(id => choisis.indexOf(id) === -1) : [];
  // Inutile d'inviter à s'inscrire une personne dont la demande est déjà en attente ou acceptée.
  const dejaDemandeurs = pourInscrits ? [] : choisis.filter(id => etat.demandes.some(d =>
    d.formationId === formationId && d.collaborateurId === id && d.statut !== 'rejetee' && !d.desistement));
  const visibles = tousVisibles ? destinataires : destinataires.slice(0, DESTINATAIRES_AFFICHES);
  const indice = Math.min(apercu, Math.max(0, destinataires.length - 1));
  const modifie = objet !== modele.objet || corps !== modele.corps;

  const inconnues = (`${objet} ${corps}`.match(/\{\{\s*\w+\s*\}\}/g) || [])
    .filter(v => CLES_VARIABLES.indexOf(v.replace(/[{}\s]/g, '')) === -1);

  const choisirModele = (id: ModeleId): void => {
    const choisi = trouverModele(id);
    setModeleId(id);
    setObjet(choisi.objet);
    setCorps(choisi.corps);
    // Les personnes déjà choisies sont gardées d'une annonce à l'autre.
    if (choisi.destinataires === 'inscrits' || pourInscrits) {
      setChoisis(choisi.destinataires === 'inscrits' ? inscritsDe(formationId) : []);
    }
    setApercu(0);
  };

  /** Insère une variable à l'emplacement du curseur dans le corps du message. */
  const inserer = (cle: string): void => {
    const zone = zoneCorps.current;
    const debut = zone ? zone.selectionStart : corps.length;
    const fin = zone ? zone.selectionEnd : corps.length;
    const variable = `{{${cle}}}`;
    setCorps(corps.slice(0, debut) + variable + corps.slice(fin));
    window.setTimeout(() => {
      if (zone) {
        zone.focus();
        zone.setSelectionRange(debut + variable.length, debut + variable.length);
      }
    }, 0);
  };

  /** Simulation : aucun appel réseau, l'envoi est seulement enregistré dans l'historique local. */
  const envoyer = (): void => {
    setEnvoi(true);
    minuterie.current = window.setTimeout(() => {
      envoyerCommunication({ modeleId, formationId, objet, corps, destinataires: destinataires.map(c => c.id) });
      setEnvoi(false);
      setConfirmation(false);
      notifier({
        titre: 'Envoi simulé',
        detail: `${pluriel(destinataires.length, 'destinataire', 'destinataires')}. Aucun email réel n’a été envoyé.`,
        action: { libelle: 'Voir l’historique', executer: () => naviguer('historique') }
      });
    }, DUREE_SIMULATION_ENVOI);
  };

  return (
    <div className={styles.page}>
      <div className={styles.modeles} role="group" aria-label="Modèles d’email">
        {MODELES_EMAIL.map(m => (
          <button
            key={m.id} type="button" title={m.usage} aria-pressed={m.id === modeleId} onClick={() => choisirModele(m.id)}
            className={`${styles.modele} ${m.id === modeleId ? styles.modeleActif : ''}`}
          >
            {ICONES[m.id]}
            <strong>{m.titre}</strong>
          </button>
        ))}
      </div>

      <div className={styles.atelier}>
        <Carte titre="Message" actions={modifie ? <Button size="small" appearance="subtle" onClick={() => { setObjet(modele.objet); setCorps(modele.corps); }}>Rétablir le modèle</Button> : undefined}>
          <div className={styles.champs}>
            <Field label="Formation">
              <ListeChoix
                libelle="Formation" valeur={formationId} largeur="100%"
                onChange={id => {
                  setFormationId(id);
                  setApercu(0);
                  if (pourInscrits) {
                    setChoisis(inscritsDe(id));
                  }
                }}
                options={formations.map(f => ({ valeur: f.id, libelle: `${f.intitule} (${formaterDate(f.dateDebut)})` }))}
              />
            </Field>

            <div>
              <div className={styles.titreDestinataires}>
                <span>{pourInscrits ? 'Destinataires : les inscrits à la session' : 'Destinataires'}</span>
                {inscritsRetires.length > 0 && <Button size="small" appearance="subtle" onClick={() => setChoisis(inscritsRetires.concat(choisis))}>Remettre tous les inscrits</Button>}
                {destinataires.length > 1 && <Button size="small" appearance="subtle" onClick={() => setChoisis([])}>Tout retirer</Button>}
              </div>
              <SelecteurPersonnes annuaire={etat.collaborateurs} choisis={choisis} onAjouter={ids => setChoisis(c => c.concat(ids.filter(id => c.indexOf(id) === -1)))} />
              {destinataires.length === 0 ? (
                <p className={styles.mention} style={{ margin: '8px 0 0' }}>
                  {pourInscrits ? 'Personne n’est inscrit à cette session pour l’instant.' : 'Choisissez à qui envoyer ce message.'}
                </p>
              ) : (
                <div className={styles.destinataires}>
                  {visibles.map(c => (
                    <span key={c.id} className={styles.destinataire} title={c.email}>
                      {c.nom}
                      <button type="button" className={styles.retirer} aria-label={`Retirer ${c.nom}`} title="Retirer" onClick={() => setChoisis(choisis.filter(id => id !== c.id))}><Dismiss12Regular /></button>
                    </span>
                  ))}
                  {destinataires.length > DESTINATAIRES_AFFICHES && (
                    <Button size="small" appearance="subtle" onClick={() => setTousVisibles(!tousVisibles)}>
                      {tousVisibles ? 'Réduire' : `et ${pluriel(destinataires.length - DESTINATAIRES_AFFICHES, 'autre', 'autres')}`}
                    </Button>
                  )}
                </div>
              )}
              {dejaDemandeurs.length > 0 && (
                <p className={`${styles.avertissement} ${styles.avertissementAction}`}>
                  {pluriel(dejaDemandeurs.length, 'personne a déjà', 'personnes ont déjà')} une demande pour cette session.
                  <Button size="small" onClick={() => setChoisis(choisis.filter(id => dejaDemandeurs.indexOf(id) === -1))}>{dejaDemandeurs.length > 1 ? 'Les retirer' : 'La retirer'}</Button>
                </p>
              )}
            </div>

            <Field label="Objet" required validationState={objet.trim() ? 'none' : 'error'} validationMessage={objet.trim() ? undefined : 'Saisissez un objet.'}>
              <Input value={objet} onChange={(_, d) => setObjet(d.value)} />
            </Field>
            <Field label="Message" required validationState={corps.trim() ? 'none' : 'error'} validationMessage={corps.trim() ? undefined : 'Saisissez un message.'}>
              <Textarea textarea={{ ref: zoneCorps, style: { minHeight: 290, maxHeight: 'none', lineHeight: 1.55 } }} resize="vertical" value={corps} onChange={(_, d) => setCorps(d.value)} />
            </Field>
            <div className={styles.variables}>
              <span className={styles.variablesTitre}>Insérer :</span>
              {VARIABLES.map(v => (
                <button key={v.cle} type="button" className={styles.variable} title={`Insérer {{${v.cle}}}`} onClick={() => inserer(v.cle)}>{v.libelle}</button>
              ))}
            </div>
            {modele.afficherPlaces && occupation(formation).restantes === 0 && (
              <p className={styles.avertissement}>Cette session est complète. Augmentez le nombre de places ou choisissez une autre formation avant d’envoyer ce message.</p>
            )}
            {inconnues.length > 0 && <p className={styles.avertissement} role="alert">Variable inconnue : {inconnues.join(', ')}. Elle ne sera pas remplacée.</p>}

            <div className={styles.piedEditeur}>
              <span className={styles.mention}>Simulation : aucun email réel ne sera envoyé.</span>
              <Button
                appearance="primary" icon={<Send20Regular />} onClick={() => setConfirmation(true)}
                disabled={destinataires.length === 0 || !objet.trim() || !corps.trim()}
              >
                {destinataires.length === 0 ? 'Envoyer' : `Envoyer à ${pluriel(destinataires.length, 'destinataire', 'destinataires')}`}
              </Button>
            </div>
          </div>
        </Carte>

        <Carte
          titre="Aperçu"
          actions={destinataires.length > 1 ? (
            <span className={styles.parcours}>
              <Button size="small" appearance="subtle" icon={<ChevronLeft20Regular />} aria-label="Destinataire précédent" disabled={indice === 0} onClick={() => setApercu(indice - 1)} />
              {indice + 1} sur {destinataires.length}
              <Button size="small" appearance="subtle" icon={<ChevronRight20Regular />} aria-label="Destinataire suivant" disabled={indice === destinataires.length - 1} onClick={() => setApercu(indice + 1)} />
            </span>
          ) : undefined}
        >
          <ApercuEmail modeleId={modeleId} formation={formation} objet={objet} corps={corps} destinataire={destinataires[indice]} />
        </Carte>
      </div>

      <Carte titre="Derniers envois simulés">
        {etat.communications.length === 0
          ? <span className={styles.mention}>Les messages envoyés pendant la démonstration apparaîtront ici.</span>
          : (
            <ul className={styles.envois}>
              {etat.communications.slice(0, 5).map(c => {
                const f = trouverFormation(c.formationId);
                return (
                  <li key={c.id}>
                    <button type="button" className={styles.envoi} onClick={() => setRelue(c.id)}>
                      <strong>{trouverModele(c.modeleId).titre}{f ? ` : ${f.intitule}` : ''}</strong>
                      <span>{formaterDateHeure(c.date)}</span>
                      <span>{pluriel(c.destinataires.length, 'destinataire', 'destinataires')}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
      </Carte>

      <Dialog open={confirmation} onOpenChange={(_, d) => { if (!envoi) { setConfirmation(d.open); } }}>
        <DialogSurface style={{ maxWidth: 480 }}>
          <DialogBody>
            <DialogTitle>Simuler l’envoi à {pluriel(destinataires.length, 'destinataire', 'destinataires')} ?</DialogTitle>
            <DialogContent>
              Le message « {modele.titre} » pour {formation.intitule} sera ajouté à l’historique. Aucun email réel ne quittera votre navigateur.
            </DialogContent>
            <DialogActions>
              <Button disabled={envoi} onClick={() => setConfirmation(false)}>Annuler</Button>
              <Button appearance="primary" style={{ whiteSpace: 'nowrap' }} disabled={envoi} icon={envoi ? <Spinner size="tiny" /> : <Send20Regular />} onClick={envoyer}>
                {envoi ? 'Envoi en cours' : 'Simuler l’envoi'}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
      <ModaleCommunication id={relue} fermer={() => setRelue(undefined)} />
    </div>
  );
};

export default PageCommunications;
