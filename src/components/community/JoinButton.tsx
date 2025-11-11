// components/community/JoinButton.tsx
import { useState } from "react";
import { supabase } from "@/api/supabaseClient";

export default function JoinButton({ community }: { community: { id: string; visibility: 'public'|'private' } }) {
    const [loading, setLoading] = useState(false);

    const join = async () => {
        setLoading(true);
        try {
            if (community.visibility === "public") {
                const { error } = await supabase.from("community_members").insert({
                    community_id: community.id,
                    // user_id = auth.uid() appliqué via RLS? Non, on doit l'envoyer:
                    // côté RLS on vérifie user_id = auth.uid()
                    user_id: (await supabase.auth.getUser()).data.user?.id
                });
                if (error) throw error;
                // toast success
            } else {
                const { error } = await supabase.from("community_join_requests").insert({
                    community_id: community.id,
                    user_id: (await supabase.auth.getUser()).data.user?.id
                });
                if (error) throw error;
                // toast success ("Demande envoyée")
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <button onClick={join} disabled={loading} className="btn">
            {community.visibility === "public" ? "Rejoindre" : "Demander à rejoindre"}
        </button>
    );
}
