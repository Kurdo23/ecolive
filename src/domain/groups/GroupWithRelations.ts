import type {GroupMember} from "@/domain/groups/GroupMember.ts";
import type {GroupChallengeSummary} from "@/domain/groups/GroupChallengeSummary.ts";
import type {Group} from "@/domain/groups/Group.ts";

export interface GroupWithRelations extends Group {
    members: GroupMember[];
    challenges: GroupChallengeSummary[];
}