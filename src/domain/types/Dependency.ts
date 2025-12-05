export type Dependency = {
    idparentquestion: number;
    freetextcondition?: { expectedValue: number }[];
    multiplechoicecondition?: { expectedchoice: number }[];
};