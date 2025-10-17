export interface ClientMessage {
    questionType: 'MultipleChoiceQuestion' | 'MultipleAnswerQuestion' | 'EssayQuestion' | 'CodeQuestion';
    data: string | number[];
}