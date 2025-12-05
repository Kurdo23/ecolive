export interface DashboardStats {
    users: {
        total: number;
        activeToday: number;
        newThisMonth: number;
        activeThisMonth: number;
        active: number
        inactive: number;
        newUsers: number;
    };
    challenges: {
        name: string;
        participantCount: number;
        idChallenge: number;
    }[];
    usersByMonth: {
        month: string;
        year: number;
        count: number;
    }[];
    lastUpdated: string;
}
/*interface UserGrowthData {
    mois: string;
    utilisateurs: number;
}

interface CarbonEvolutionData {
    mois: string;
    moyenne: number;
}

interface ChallengeParticipationData {
    défi: string;
    participants: number;
}

interface UserCategoryData {
    name: string;
    value: number;
    color: string;
}

interface UserTableData {
    category: string;
    count: number;
    percentage: number;
    evolution: number;
}

interface ChallengeTableData {
    name: string;
    participants: number;
    completionRate: number;
    averageImpact: number;
}

interface MainStats {
    totalUsers: number;
    totalChallenges: number;
    avgCarbonReduction: number;
    activeToday: number;
    newUsersThisMonth: number;
}

interface CarbonStats {
    totalReduction: number;
    bestProgress: number;
    globalObjectiveProgress: number;
}
*/