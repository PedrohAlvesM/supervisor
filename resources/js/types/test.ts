export interface TestType {
    MultipleChoiceQuestions: MultipleChoiceQuestionType[];
    MultipleAnswerQuestions: MultipleAnswerQuestionType[];
    EssayQuestions: EssayQuestionType[];
    CodeQuestions: CodeQuestionType[];
    name: string;
}  

export interface MultipleChoiceQuestionType {
    choices: string[];
    indexCorrectChoice: number;
    statement: string;
    id: string;
}

export interface MultipleAnswerQuestionType {
    choices: string[];
    statement: string;
    indexCorrectChoices: Set<number>;
    id: string;
}

export interface EssayQuestionType {
    statement: string;
    answer: string;
    id: string;
}

export interface CodeQuestionType {
    statement: string
    id: string;
}