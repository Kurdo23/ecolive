export interface User {
    id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    joinDate: string;
    status: 'active' | 'inactive';
    points: number;
    lastLogin: string;
    isAdmin: boolean;
    firstLogin: boolean;
    isSoftDeleted?: boolean;
}