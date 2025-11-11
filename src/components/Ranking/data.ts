import type {UserRank} from "./types";

export const seedCommunities = [
    { id: "c1", name: "Communauté A" },
    { id: "c2", name: "Communauté B" },
];

export const seedUsers: UserRank[] = [
    { id: "u1", name: "Alice", email: "alice@example.com", community_id: "c1", monthly_avg: 255, previous_month_avg: 280 },
    { id: "u2", name: "Bob", email: "bob@example.com", community_id: "c1", monthly_avg: 280, previous_month_avg: 300 },
    { id: "u3", name: "Charlie", email: "charlie@example.com", community_id: "c2", monthly_avg: 298, previous_month_avg: 360 },
    { id: "u4", name: "Denise", email: "denise@example.com", community_id: "c2", monthly_avg: 306, previous_month_avg: 310 },
    { id: "u5", name: "Ethan", email: "ethan@example.com", community_id: "c1", monthly_avg: 365, previous_month_avg: 400 },
    { id: "u6", name: "Fiona", email: "fiona@example.com", community_id: "c1", monthly_avg: 385, previous_month_avg: 410 },
    { id: "u7", name: "George", email: "george@example.com", community_id: "c2", monthly_avg: 480, previous_month_avg: 500 },
    { id: "u8", name: "Hana", email: "hana@example.com", community_id: "c2", monthly_avg: 482, previous_month_avg: 490 },
    { id: "u9", name: "Alice", email: "alice@example.com", community_id: "c1", monthly_avg: 255, previous_month_avg: 280 },
    { id: "u10", name: "Bob", email: "bob@example.com", community_id: "c1", monthly_avg: 280, previous_month_avg: 300 },
    { id: "u11", name: "Charlie", email: "charlie@example.com", community_id: "c2", monthly_avg: 298, previous_month_avg: 360 },
    { id: "u12", name: "Denise", email: "denise@example.com", community_id: "c2", monthly_avg: 306, previous_month_avg: 310 },
    { id: "u13", name: "Ethan", email: "ethan@example.com", community_id: "c1", monthly_avg: 365, previous_month_avg: 400 },
    { id: "u14", name: "Fiona", email: "fiona@example.com", community_id: "c1", monthly_avg: 385, previous_month_avg: 410 },
    { id: "u15", name: "George", email: "george@example.com", community_id: "c2", monthly_avg: 480, previous_month_avg: 500 },
    { id: "u16", name: "Hana", email: "hana@example.com", community_id: "c2", monthly_avg: 482, previous_month_avg: 490 },
];
