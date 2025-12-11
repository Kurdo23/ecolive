/**
 * Types de notifications possibles dans l'application
 */
export type NotificationType =
  | "group_invitation"           // Invitation à rejoindre un groupe
  | "group_request_approved"     // Demande d'adhésion approuvée
  | "group_request_rejected"     // Demande d'adhésion rejetée
  | "new_member_joined"          // Nouveau membre a rejoint le groupe
  | "promoted_to_moderator"      // Promu modérateur
  | "demoted_from_moderator";    // Rétrogradé de modérateur
