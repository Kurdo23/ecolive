import React from 'react';
import { Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ReportSearchBarProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    filterStatus: 'all' | 'pending' | 'reviewed' | 'dismissed';
    onFilterChange: (value: 'all' | 'pending' | 'reviewed' | 'dismissed') => void;
}

/**
 * Barre de recherche et filtres pour les signalements
 */
export const ReportSearchBar: React.FC<ReportSearchBarProps> = ({
    searchTerm,
    onSearchChange,
    filterStatus,
    onFilterChange
}) => {
    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Barre de recherche */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou pseudo..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                    </div>

                    {/* Filtre par status */}
                    <div className="flex gap-2">
                        <select
                            value={filterStatus}
                            onChange={(e) => onFilterChange(e.target.value as typeof filterStatus)}
                            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="pending">En attente</option>
                            <option value="reviewed">Traités</option>
                            <option value="dismissed">Ignorés</option>
                        </select>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
