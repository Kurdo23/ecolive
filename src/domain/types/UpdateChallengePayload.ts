import type { CreateChallengePayload } from "./CreateChallengePayload";

export type UpdateChallengePayload = Partial<Omit<CreateChallengePayload, 'idGroup'>>;
