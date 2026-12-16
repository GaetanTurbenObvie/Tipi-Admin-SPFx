import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Version } from '@microsoft/sp-core-library';
import type { IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';

import * as strings from 'TipiAdminWebPartStrings';
import TipiAdmin from './components/TipiAdmin';
import { ITipiAdminProps } from './components/ITipiAdminProps';
import { DepotLocal } from './services/DepotLocal';
import { IDepotTipi } from './services/IDepotTipi';
import { chargerPhotoProfil } from './services/photoProfil';

export default class TipiAdminWebPart extends BaseClientSideWebPart<Record<string, never>> {
  private _root: Root | undefined;
  private _photo: string | undefined;

  /** Point de remplacement de la source de données (listes SharePoint, API…). */
  private readonly _depot: IDepotTipi = new DepotLocal();

  protected async onInit(): Promise<void> {
    await super.onInit();
    const { user, web } = this.context.pageContext;
    // Sans attendre : l'application s'affiche avec les initiales, puis avec la photo si elle existe.
    chargerPhotoProfil(web.absoluteUrl.replace(/\/$/, ''), user.email).then(
      photo => {
        this._photo = photo;
        if (photo && this._root) {
          this.render();
        }
      },
      () => undefined
    );
  }

  public render(): void {
    const element: React.ReactElement<ITipiAdminProps> = React.createElement(TipiAdmin, {
      userDisplayName: this.context.pageContext.user.displayName,
      userPhotoUrl: this._photo,
      depot: this._depot
    });

    if (!this._root) {
      this._root = createRoot(this.domElement);
    }

    this._root.render(element);
  }

  protected onDispose(): void {
    this._root?.unmount();
    this._root = undefined;
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [{ header: { description: strings.PropertyPaneDescription }, groups: [] }]
    };
  }
}
