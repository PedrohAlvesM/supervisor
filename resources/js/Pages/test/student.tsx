import Test from "@/Components/test";
import { FullTest, Test as TestType } from "@/types/test";
import{ PageProps } from '@inertiajs/core';
import { usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { SavedTest, toFullTest } from "@/types/saved/savedSchemas";

type CustomPageProps = PageProps & {
  test: SavedTest,
  roomId: string,
};

export default function StudentTest(): JSX.Element {
    const pageProps = usePage<CustomPageProps>().props;
    const [test, setTest] = useState<FullTest | null>(null);

    useEffect(()=> {
        setTest(toFullTest(pageProps.test));
    }, []);


    return (
        <div className="grid grid-cols-2 gap-1 min-h-screen bg-gray-950 text-white">
            {test && 
                <Test
                    id={test.id}
                    name={test.name}
                    MultipleChoiceQuestions={test.MultipleChoiceQuestions}
                    MultipleAnswerQuestions={test.MultipleAnswerQuestions}
                    EssayQuestions={test.EssayQuestions}
                    CodeQuestions={test.CodeQuestions}
                />
            }
        </div>
    );
}
