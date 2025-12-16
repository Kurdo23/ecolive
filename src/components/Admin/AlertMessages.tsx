import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface AlertMessagesProps {
    successMessage?: string;
    errorMessage?: string;
}

export const AlertMessages: React.FC<AlertMessagesProps> = ({
                                                                successMessage,
                                                                errorMessage
                                                            }) => {
    return (
        <>
            {successMessage && (
                <Alert className="bg-green-50 border-green-200">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
                </Alert>
            )}

            {errorMessage && (
                <Alert className="bg-red-50 border-red-200">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">{errorMessage}</AlertDescription>
                </Alert>
            )}
        </>
    );
};