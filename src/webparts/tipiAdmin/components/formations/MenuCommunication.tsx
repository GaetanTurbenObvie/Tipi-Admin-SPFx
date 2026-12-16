import * as React from 'react';
import { Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from '@fluentui/react-components';
import {
  CalendarEdit20Regular, Mail20Regular, MailCheckmark20Regular, MegaphoneLoud20Regular,
  PeopleTeam20Regular, Seat20Regular
} from '@fluentui/react-icons';
import { useTipi } from '../../etat/TipiContexte';
import { ModeleId } from '../../modeles/types';

const ACTIONS: { modele: ModeleId; libelle: string; icone: React.ReactElement }[] = [
  { modele: 'nouvelle', libelle: 'Annoncer la formation', icone: <MegaphoneLoud20Regular /> },
  { modele: 'places', libelle: 'Annoncer les places disponibles', icone: <Seat20Regular /> },
  { modele: 'rappel', libelle: 'Informer les inscrits', icone: <PeopleTeam20Regular /> },
  { modele: 'confirmation', libelle: 'Confirmer les inscriptions', icone: <MailCheckmark20Regular /> },
  { modele: 'modification', libelle: 'Prévenir d’un changement de date', icone: <CalendarEdit20Regular /> }
];

/** Actions de communication d'une formation : ouvre l'éditeur avec le modèle adapté. */
export const MenuCommunication: React.FC<{ formationId: string; compact?: boolean }> = ({ formationId, compact }) => {
  const { naviguer } = useTipi();
  return (
    <Menu positioning="below-end">
      <MenuTrigger disableButtonEnhancement>
        {compact
          ? <Button appearance="subtle" icon={<Mail20Regular />} aria-label="Préparer une communication" title="Préparer une communication" />
          : <Button icon={<Mail20Regular />}>Communiquer</Button>}
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          {ACTIONS.map(a => (
            <MenuItem key={a.modele} icon={a.icone} onClick={() => naviguer('communications', { formationId, modeleId: a.modele })}>
              {a.libelle}
            </MenuItem>
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};
