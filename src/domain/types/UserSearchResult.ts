/**
 * Résultat de recherche d'utilisateur
 * Utilisé pour afficher les utilisateurs qu'on peut inviter à un groupe
 */
export interface UserSearchResult {
  idUser: string;
  name: string | null;
  lastname: string | null;
  username: string | null;
  email: string;
}
