import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Search, UserPlus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useModerationStore } from "@/store/useModerationStore";

interface InviteMembersTabProps {
  idGroup: number;
}

/**
 * Onglet pour inviter des utilisateurs à rejoindre le groupe
 * Visible uniquement pour les modérateurs
 */
export function InviteMembersTab({ idGroup }: InviteMembersTabProps) {
  const {
    searchResults,
    isLoadingSearch,
    isLoadingAction,
    searchUsers,
    inviteUser,
    clearSearchResults,
  } = useModerationStore();

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        searchUsers(idGroup, searchQuery);
      } else {
        clearSearchResults();
      }
    }, 500); // Relance la recherche après 0.5s

    return () => clearTimeout(timer);
  }, [searchQuery, idGroup, searchUsers, clearSearchResults]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      clearSearchResults();
      return;
    }

    await searchUsers(idGroup, searchQuery);
  };

  const handleInvite = async (userId: string, userName: string) => {
    try {
      await inviteUser(idGroup, userId);
      toast.success(`Invitation envoyée à ${userName}`);
    } catch {
      toast.error("Erreur lors de l'invitation");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold">Inviter des membres</h3>
        <p className="text-sm text-muted-foreground">
          Recherchez des utilisateurs par username ou email pour les inviter à rejoindre le groupe.
        </p>
      </div>

      {/* Barre de recherche */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Rechercher par username ou email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
            className="pl-10"
          />
        </div>
        <Button
          onClick={handleSearch}
          disabled={isLoadingSearch || !searchQuery.trim()}
          className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
        >
          {isLoadingSearch ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Rechercher
            </>
          )}
        </Button>
      </div>

      {/* Résultats de recherche */}
      {searchResults.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {searchResults.length} utilisateur{searchResults.length > 1 ? "s" : ""} trouvé{searchResults.length > 1 ? "s" : ""}
          </p>
          {searchResults.map((user) => (
            <Card key={user.idUser} className="border-[#b8e6c2] bg-white/80 hover:bg-white/30 transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-[#77DD77]/20 text-[#112A46]">
                        {(user.name?.[0] ?? user.username?.[0] ?? user.email[0]).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {user.name && user.lastname
                          ? `${user.name} ${user.lastname}`
                          : user.username ?? "Utilisateur"}
                      </p>
                      {user.username && (
                        <p className="text-xs text-muted-foreground">
                          @{user.username}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={() =>
                      handleInvite(
                        user.idUser,
                        user.name && user.lastname
                          ? `${user.name} ${user.lastname}`
                          : user.username ?? user.email
                      )
                    }
                    disabled={isLoadingAction}
                    className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    Inviter
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : searchQuery && !isLoadingSearch ? (
        <Card className="border-[#b8e6c2] bg-white/80">
          <CardContent className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Aucun utilisateur trouvé pour "{searchQuery}"
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
