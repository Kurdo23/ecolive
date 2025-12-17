import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Users, CheckCircle, XCircle, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNotificationStore } from "@/store/useNotificationStore";
import type { Notification } from "@/domain/types/Notification";
import type { GroupInvitationData } from "@/domain/types/Notification";

interface NotificationItemProps {
  notification: Notification;
  onClose: () => void;
}

/**
 * Composant pour afficher une notification individuelle
 * Gère les actions d'acceptation/refus pour les invitations de groupe
 */
export function NotificationItem({ notification, onClose }: NotificationItemProps) {
  const navigate = useNavigate();
  const { acceptGroupInvitation, declineGroupInvitation, markAsRead, deleteNotification } = useNotificationStore();
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Fonction pour supprimer la notification
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLoading(true);
    try {
      await deleteNotification(notification.id);
      toast.success("Notification supprimée");
    } catch {
      toast.error("Erreur lors de la suppression");
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour accepter l'invitation
  const handleAccept = async () => {
    if (notification.type !== "group_invitation") return;

    setIsLoading(true);
    try {
      const data = notification.data as GroupInvitationData;
      await acceptGroupInvitation(data.idGroup, notification.id);

      toast.success(`Vous avez rejoint la communauté ${data.groupName} !`);
      onClose();
      navigate(`/groups/${data.idGroup}`);
    } catch {
      toast.error("Erreur lors de l'acceptation de l'invitation");
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour confirmer le refus
  const handleDeclineConfirm = async () => {
    if (notification.type !== "group_invitation") return;

    setIsLoading(true);
    try {
      const data = notification.data as GroupInvitationData;
      await declineGroupInvitation(data.idGroup, notification.id);

      toast.info(`Vous avez refusé l'invitation à ${data.groupName}`);
      setShowDeclineDialog(false);
      onClose();
    } catch (error) {
      console.error("Erreur lors du refus:", error);
      toast.error("Erreur lors du refus de l'invitation");
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction pour gérer le clic sur la notification
  const handleClick = () => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }

    // Si ce n'est pas une invitation, naviguer vers le groupe
    if (notification.type !== "group_invitation") {
      const data = notification.data as { idGroup?: number };
      if (data.idGroup) {
        navigate(`/groups/${data.idGroup}`);
        onClose();
      }
    }
  };

  // Déterminer l'icône et la couleur selon le type de notification
  const getIconConfig = () => {
    switch (notification.type) {
      case "group_invitation":
        return {
          icon: <Users className="w-5 h-5" />,
          bgColor: "bg-blue-100",
          iconColor: "text-blue-600",
          accentColor: "border-blue-200"
        };
      case "promoted_to_moderator":
        return {
          icon: <ShieldCheck className="w-5 h-5" />,
          bgColor: "bg-amber-100",
          iconColor: "text-amber-700",
          accentColor: "border-amber-200"
        };
      default:
        return {
          icon: <Users className="w-5 h-5" />,
          bgColor: "bg-gray-100",
          iconColor: "text-gray-600",
          accentColor: "border-gray-200"
        };
    }
  };

  const iconConfig = getIconConfig();

  return (
      <>
        <div
            onClick={handleClick}
            className={`group relative px-5 py-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50/30 transition-all cursor-pointer border-l-4 ${
                !notification.isRead
                    ? `bg-gradient-to-r from-blue-50/50 to-transparent ${iconConfig.accentColor}`
                    : "border-transparent hover:border-gray-200"
            }`}
        >
          <div className="flex items-start gap-4">
            {/* Icône avec animation */}
            <div className="flex-shrink-0 mt-0.5">
              <div className={`h-11 w-11 rounded-xl ${iconConfig.bgColor} ${iconConfig.iconColor} flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-sm`}>
                {iconConfig.icon}
              </div>
            </div>

            {/* Contenu */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm font-semibold ${
                    !notification.isRead ? "text-[#112A46]" : "text-gray-700"
                }`}>
                  {notification.title}
                </p>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Badge non lu */}
                  {!notification.isRead && (
                      <div className="mt-1">
                        <div className="h-2.5 w-2.5 rounded-full bg-blue-500 shadow-sm animate-pulse" />
                      </div>
                  )}

                  {/* Bouton de suppression */}
                  <button
                      onClick={handleDelete}
                      disabled={isLoading}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded-md text-gray-400 hover:text-red-600 disabled:opacity-50"
                      aria-label="Supprimer la notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                {notification.message}
              </p>

              <p className="text-xs text-gray-400 mt-2 font-medium">
                {new Date(notification.createdAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>

              {/* Actions pour les invitations */}
              {notification.type === "group_invitation" && (
                  <div className="flex gap-2 mt-4">
                    <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAccept();
                        }}
                        disabled={isLoading}
                        className="bg-green-600 text-white hover:bg-green-700 shadow-sm hover:shadow-md transition-all"
                    >
                      <CheckCircle className="w-4 h-4 mr-1.5" />
                      Accepter
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeclineDialog(true);
                        }}
                        disabled={isLoading}
                        className="border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400 transition-all"
                    >
                      <XCircle className="w-4 h-4 mr-1.5" />
                      Refuser
                    </Button>
                  </div>
              )}
            </div>
          </div>

          {/* Séparateur subtil */}
          <div className="absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        </div>

        {/* Dialog de confirmation pour refuser */}
        <AlertDialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Refuser cette invitation ?</AlertDialogTitle>
              <AlertDialogDescription>
                Êtes-vous sûr de vouloir refuser l'invitation à rejoindre{" "}
                <span className="font-semibold">
                {(notification.data as GroupInvitationData).groupName}
              </span>{" "}
                ? Vous pourrez toujours demander à rejoindre cette communauté plus tard.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isLoading}>
                Annuler
              </AlertDialogCancel>
              <AlertDialogAction
                  disabled={isLoading}
                  className="bg-red-600 text-white hover:bg-red-700"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDeclineConfirm();
                  }}
              >
                {isLoading ? "Refus en cours..." : "Oui, refuser"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
  );
}