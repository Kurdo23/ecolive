import { useCarbonStore } from "@/store/useCarbonStore.ts";
import { useCategoryStore } from "@/store/useCategoryStore.ts";
import { useEvolutionStore } from "@/store/useEvolutionStore.ts";
import { useQuestionaryStore } from "@/store/useQuestionaryStore.ts";

/**
 * Réinitialise tous les stores liés au dashboard
 * pour forcer le rechargement des données.
 *
 * À appeler après la validation d'un nouveau questionnaire.
 */
export function resetDashboardStores() {
    useQuestionaryStore.getState().reset();

    if (useCarbonStore.getState().reset) {
        useCarbonStore.getState().reset();
    }

    if (useCategoryStore.getState().reset) {
        useCategoryStore.getState().reset();
    }

    if (useEvolutionStore.getState().reset) {
        useEvolutionStore.getState().reset();
    }
}