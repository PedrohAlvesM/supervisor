import Test from "@/Components/test";
import { TestType } from "@/types/test";

export default function Root(): JSX.Element {
  const TestQuestions: TestType = {
    name: "Programação I",
  
    MultipleChoiceQuestions: [
      {
        id: crypto.randomUUID(),
        statement: "Marque a tecnologia abaixo que é uma linguagem de programação",
        choices: ["HTML", "CSS", "JSON", "Javascript"],
        indexCorrectChoice: 3,
      },
      {
        id: crypto.randomUUID(),
        statement: "Marque a opção abaixo que melhor descreve o tipo de rede LAN",
        choices: [
          "Rede internacional de computadores (Ex. Internet)",
          "Rede metropolitana distribuída de computadores (Ex. Rede de uma cidade)",
          "Rede local de computadores (Ex. Rede residencial)",
          "Rede geograficamente distribuída de computadores (Ex. Rede de um país)",
        ],
        indexCorrectChoice: 2,
      },
    ],
  
    MultipleAnswerQuestions: [
      {
        id: crypto.randomUUID(),
        statement: "Marque as linguagens abaixo que apresentam a feature de tipagem estática",
        choices: ["Javascript", "Java", "C", "Python"],
        indexCorrectChoices: new Set([1, 2]),
      },
    ],
  
    EssayQuestions: [
      {
        id: crypto.randomUUID(),
        statement: "Explique o funcionamento da estrutura de dado Pilha.",
        answer: "",
      },
      {
        id: crypto.randomUUID(),
        statement: "Explique o funcionamento de Ponteiros",
        answer: "",
      },
    ],
  
    CodeQuestions: [],
  };  

  return (
    <div className="grid grid-cols-2 gap-1 min-h-screen bg-gray-950 text-white">
      <Test name={TestQuestions.name} 
      MultipleChoiceQuestions={TestQuestions.MultipleChoiceQuestions}
      MultipleAnswerQuestions={TestQuestions.MultipleAnswerQuestions}
      EssayQuestions={TestQuestions.EssayQuestions}
      CodeQuestions={TestQuestions.CodeQuestions}
      />
    </div>
  );
}
