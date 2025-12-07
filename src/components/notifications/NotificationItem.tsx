import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Users, CheckCircle, XCircle, ShieldCheck } from "lucide-react";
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
  const { acceptGroupInvitation, declineGroupInvitation, markAsRead } = useNotificationStore();
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
    } catch (error) {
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

  // Déterminer l'icône selon le type de notification
  const getIcon = () => {
    switch (notification.type) {
      case "group_invitation":
        return <Users className="w-5 h-5 text-[#112A46]" />;
      case "promoted_to_moderator":
        return <ShieldCheck className="w-5 h-5 text-[#112A46]" />;
      default:
        return <Users className="w-5 h-5 text-[#112A46]" />;
    }
  };

  return (
    <>
      <div
        onClick={handleClick}
        className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
          !notification.isRead ? "bg-blue-50" : ""
        }`}
      >
        <div className="flex items-start gap-3">
          {/* Icône */}
          <div className="flex-shrink-0 mt-1">
            <div className="h-10 w-10 rounded-full bg-[#77DD77]/20 flex items-center justify-center">
              {getIcon()}
            </div>
          </div>

          {/* Contenu */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900">
              {notification.title}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {notification.message}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(notification.createdAt).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>

            {/* Actions pour les invitations */}
            {notification.type === "group_invitation" && (
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAccept();
                  }}
                  disabled={isLoading}
                  className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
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
                  className="border-red-300 text-red-700 hover:bg-red-50"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Refuser
                </Button>
              </div>
            )}
          </div>

          {/* Badge non lu */}
          {!notification.isRead && (
            <div className="flex-shrink-0">
              <div className="h-2 w-2 rounded-full bg-blue-500" />
            </div>
          )}
        </div>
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
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeclineConfirm}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              Oui, refuser
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
