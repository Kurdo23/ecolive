import type {Choice} from "@/domain/types/Choice.ts";
import type {Dependency} from "@/domain/types/Dependency.ts";

export type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string };
    MultipleChoicesAnswer?: Choice[];
    questiondependency?: Dependency[];
};