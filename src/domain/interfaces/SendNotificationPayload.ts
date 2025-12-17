export interface SendNotificationPayload {
    recipientId: string;
    subject: string;
    message: string;
    type?: 'admin_message' | 'system' | 'info';
}