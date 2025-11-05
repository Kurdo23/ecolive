import SearchBar from "../components/Ranking/SearchBar";
import TypeToggle from "../components/Ranking/TypeToggle";
import CommunitySelector from "../components/Ranking/CommunitySelector";
import RankingTable from "../components/Ranking/RankingTable";
import Pagination from "../components/Ranking/Pagination";
import { seedUsers, seedCommunities } from "../components/Ranking/data";
import type {UserRank} from "../components/Ranking/types";
import {useMemo, useState} from "react";

const PAGE_SIZE = 8;

export default function RankingPage() {
    const [query, setQuery] = useState("");
    const [type, setType] = useState<"co2" | "effort">("co2");
    const [community, setCommunity] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const users: UserRank[] = seedUsers;
    const communities = seedCommunities;

    // filter by community + search
    const filtered = useMemo(() => {
        return users.filter((u) => {
            const byCommunity = community ? u.community_id === community : true;
            const matchesQuery =
                !query ||
                (u.name ?? "").toLowerCase().includes(query.toLowerCase()) ||
                (u.email ?? "").toLowerCase().includes(query.toLowerCase());
            return byCommunity && matchesQuery;
        });
    }, [users, community, query]);

    // sort
    const sorted = useMemo(() => {
        const copy = [...filtered];
        if (type === "co2") {
            copy.sort((a, b) => (a.monthly_avg ?? Infinity) - (b.monthly_avg ?? Infinity));
        } else {
            // effort: reduction previous - current, biggest reduction first
            copy.sort((a, b) => {
                const ra = (a.previous_month_avg ?? 0) - (a.monthly_avg ?? 0);
                const rb = (b.previous_month_avg ?? 0) - (b.monthly_avg ?? 0);
                return rb - ra;
            });
        }
        return copy;
    }, [filtered, type]);

    // pagination
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // simulate logged user id
    const currentUserId = "u3";

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Top controls */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <SearchBar value={query} onChange={setQuery} placeholder="Rechercher" />
                    <TypeToggle
                        type={type}
                        setType={(t) => {
                            setType(t);
                            setPage(1);
                        }}
                    />
                </div>

                <div className="flex items-center gap-4">
                    <CommunitySelector
                        communities={communities}
                        value={community}
                        onChange={(c) => {
                            setCommunity(c);
                            setPage(1);
                        }}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white shadow rounded border">
                <RankingTable rows={paginated} offset={(page - 1) * PAGE_SIZE} currentUserId={currentUserId} />
            </div>

            {/* Footer / pagination */}
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-600">
                    {Math.min((page - 1) * PAGE_SIZE + 1, total)} - {Math.min(page * PAGE_SIZE, total)} de {total} utilisateurs
                </div>
                <Pagination page={page} setPage={setPage} totalPages={totalPages} />
            </div>
        </div>
    );
}
