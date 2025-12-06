export interface PendingRequest {
    idUser: string;
    name: string | null;
    lastname: string | null;
    username: string | null;
    requestedAt: string; // Date format ISO
}
