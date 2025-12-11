import type {Choice} from "@/domain/types/Choice.ts";
import type {Dependency} from "@/domain/types/Dependency.ts";
import type {Coefficient} from "@/domain/interfaces/Coefficient.ts";

export type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string };
    MultipleChoicesAnswer?: Choice[];
    Coeficient: Coefficient[];
    questiondependency?: Dependency[];
};