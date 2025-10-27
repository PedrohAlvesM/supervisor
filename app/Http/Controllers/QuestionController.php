<?php

namespace App\Http\Controllers;

use App\Models\Test;
use App\Models\Question;

class QuestionController extends Controller
{
    public function storeMany(Test $test, array $questions)
    {
        $this->storeMultipleChoice($test, $questions['multiple_choice_questions'] ?? []);
        $this->storeMultipleAnswer($test, $questions['multiple_answer_questions'] ?? []);
        $this->storeCode($test, $questions['code_questions'] ?? []);
        $this->storeEssay($test, $questions['essay_questions'] ?? []);
    }

    private function storeMultipleChoice(Test $test, array $questions)
    {
        foreach ($questions as $index => $q) {
            $question = $test->questions()->create([
                'statement' => $q['statement'] ?? '',
                'type' => 'multiple',
            ]);
            $this->storeChoices($question, $q['choices'] ?? [], 'multiple', $q['answer'] ?? null);
        }
    }

    private function storeMultipleAnswer(Test $test, array $questions)
    {
        foreach ($questions as $index => $q) {
            $question = $test->questions()->create([
                'statement' => $q['statement'] ?? '',
                'type' => 'multiple_answer',
            ]);
            $this->storeChoices($question, $q['choices'] ?? [], 'multiple_answer', $q['answer'] ?? []);
        }
    }

    private function storeCode(Test $test, array $questions)
    {
        foreach ($questions as $q) {
            $test->questions()->create([
                'statement' => $q['statement'] ?? '',
                'type' => 'code',
            ]);
        }
    }

    private function storeEssay(Test $test, array $questions)
    {
        foreach ($questions as $q) {
            $test->questions()->create([
                'statement' => $q['statement'] ?? '',
                'type' => 'essay',
            ]);
        }
    }

    private function storeChoices(Question $question, array $choices, string $type, $answer)
    {
        $choicesData = [];
        foreach ($choices as $i => $choice) {

            $isCorrect = false; 

            if ($type === 'multiple' && (int)$i === (int)$answer) {
                $isCorrect = true;
            } elseif ($type === 'multiple_answer' && is_array($answer) && in_array((int)$i, $answer, true)) {
                $isCorrect = true;
            }

            $choicesData[] = [
                'text' => $choice['text'] ?? $choice['value'] ?? '',
                'is_correct' => $isCorrect,
                'choice_index' => $i,
            ];
        }

        if (!empty($choicesData)) {
            $question->choices()->createMany($choicesData);
        } 
    }
}