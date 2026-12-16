/**
 * Photo de profil SharePoint de l'utilisateur connecté.
 * Le profil est consulté d'abord : sans photo, SharePoint renverrait une silhouette générique
 * à la place des initiales. Renvoie `undefined` s'il n'y a pas de photo ou si la lecture échoue.
 */
export const chargerPhotoProfil = async (urlSite: string, adresse: string): Promise<string | undefined> => {
  try {
    const reponse = await fetch(`${urlSite}/_api/SP.UserProfiles.PeopleManager/GetMyProperties?$select=PictureUrl`, {
      headers: { Accept: 'application/json;odata=nometadata' }, credentials: 'same-origin'
    });
    const profil: { PictureUrl?: string } = reponse.ok ? await reponse.json() : {};
    return profil.PictureUrl && adresse
      ? `${urlSite}/_layouts/15/userphoto.aspx?size=M&username=${encodeURIComponent(adresse)}`
      : undefined;
  } catch {
    return undefined;
  }
};
