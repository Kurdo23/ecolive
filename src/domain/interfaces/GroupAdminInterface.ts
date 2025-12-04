export interface GroupProfile {
    idGroup: number;
    name: string;
    description: string;
    logo: string;
    isOpen: boolean;
    isCertified: boolean;
    isPublic: boolean;
    isSoftDelete: boolean;
    created_at: string;
}

export interface GroupStats {
    totalGroups: number;
    activeGroups: number;
    inactiveGroups: number;
    totalMembers: number;
    totalPoints: number;
    lastUpdated: string;
}

export interface PaginationData {
    currentPage: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasMore: boolean;
}

export interface CompleteGroupSummary {
    stats: GroupStats;
    groups: GroupProfile[];
    pagination: {
        currentPage: number;
        pageSize: number;
        totalCount: number;
        totalPages: number;
        hasMore: boolean;
    };
}