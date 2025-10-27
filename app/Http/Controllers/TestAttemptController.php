<?php

namespace App\Http\Controllers;

use App\Models\Test;
use App\Models\TestAttempt;
use App\Models\StudentAnswer;
use App\Models\StudentAnswerChoice;
use App\Models\QuestionChoice;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class TestAttemptController extends Controller
{
     public function show($id)
    {
        $test = Test::with(['questions.choices'])->findOrFail($id);

        $attempts = TestAttempt::with(['answers.question']) // Carrega só o necessário para os cálculos
            ->where('test_id', $id)
            ->get();

        if ($attempts->isEmpty()) {
            return Inertia::render('report', [
                'test' => $test->only(['id', 'name']), 
                'overview' => null,
                'students' => [],
                'message' => 'Nenhuma tentativa registrada ainda.'
            ]);
        }

        // overview
        $scores = $attempts->pluck('score')->filter(fn($s) => !is_null($s)); // Filtra scores nulos
        $totalAttemptsWithScore = $scores->count();
        $average = $totalAttemptsWithScore > 0 ? round($scores->sum() / $totalAttemptsWithScore, 2) : 0;
        $max = $scores->max() ?? 0;
        $min = $scores->min() ?? 0;

        $stdDev = 0;
        if ($totalAttemptsWithScore > 1) {
             $variance = $scores->map(fn($s) => pow($s - $average, 2))->sum() / $totalAttemptsWithScore;
             $stdDev = round(sqrt($variance), 2);
        }

        $passingLimit = 60;
        $approved = $scores->filter(fn($s) => $s >= $passingLimit)->count();
        $reproved = $totalAttemptsWithScore - $approved;
        $approvalRate = $totalAttemptsWithScore > 0 ? round(($approved / $totalAttemptsWithScore) * 100, 2) : 0;

        // individual perfomande
        $students = $attempts->map(function ($attempt) use ($test) { // Passa $test para ter acesso às questões
             $attempt->loadMissing(['answers.question', /* 'answers.selectedQuestionChoices' <- Tentar carregar a relação correta aqui */ ]);
             $answers = $attempt->answers;


            $correct = $answers->where('is_correct', true)->count();
            $incorrect = $answers->where('is_correct', false)->count();
            $blank = $answers->whereNull('is_correct')->count();

            $byType = $answers->groupBy(fn($a) => $a->question->type ?? 'unknown')
                              ->map(fn($group) => [
                                  'total' => $group->count(),
                                  'correct' => $group->where('is_correct', true)->count(),
                              ]);

             $detailedAnswers = $test->questions->map(function ($question) use ($attempt) {
                 $studentAnswer = $attempt->answers->firstWhere('question_id', $question->id);
                 $formattedStudentAnswer = null;
                 if ($studentAnswer) {
                     switch ($question->type) {
                         case 'multiple':
                              $choiceId = DB::table('student_answer_choices')->where('student_answer_id', $studentAnswer->id)->value('question_choice_id');
                              $formattedStudentAnswer = $choiceId ? QuestionChoice::find($choiceId)?->choice_index : null;
                             break;
                         case 'multiple_answer':
                              $choiceIds = DB::table('student_answer_choices')->where('student_answer_id', $studentAnswer->id)->pluck('question_choice_id');
                              $formattedStudentAnswer = QuestionChoice::whereIn('id', $choiceIds)->pluck('choice_index')->sort()->values()->toArray();
                             break;
                         case 'essay':
                         case 'code':
                             $formattedStudentAnswer = $studentAnswer->answer_text;
                             break;
                     }
                 }
                 return [
                     'question_id' => $question->id,
                     'question_text' => $question->statement,
                     'type' => $question->type, 
                     'student_answer' => $formattedStudentAnswer,
                 ];
             });


            return [
                'id' => $attempt->id,
                'student_name' => $attempt->student_name,
                'student_registration' => $attempt->student_registration,
                'score' => $attempt->score,
                'correct' => $correct,
                'incorrect' => $incorrect,
                'blank' => $blank,
                'by_type' => $byType,
                'detailed_answers' => $detailedAnswers, 
            ];
        })->sortByDesc('score')->values();

        $students = $students->map(function ($student, $index) {
            $student['rank'] = $index + 1;
            return $student;
        });

        // question analysis
        $questionStats = $test->questions->map(function ($question) use ($attempts) {
            $allAnswers = $attempts->pluck('answers')
                                   ->flatten()
                                   ->where('question_id', $question->id);

            $totalAnswers = $allAnswers->count();
            $correctAnswers = $allAnswers->where('is_correct', true)->count();
            $accuracyRate = $totalAnswers > 0 ? round(($correctAnswers / $totalAnswers) * 100, 2) : 0;

            $choiceDistribution = [];
            if (in_array($question->type, ['multiple', 'multiple_answer'])) { 
                foreach ($question->choices as $choice) {
                     $selectedCount = DB::table('student_answer_choices')
                            ->join('student_answers', 'student_answer_choices.student_answer_id', '=', 'student_answers.id')
                            ->whereIn('student_answers.test_attempt_id', $attempts->pluck('id')) // Filtra pelas tentativas desta prova
                            ->where('student_answers.question_id', $question->id)
                            ->where('student_answer_choices.question_choice_id', $choice->id)
                            ->count();

                    $choiceDistribution[] = [
                        'choice_text' => $choice->text,
                        'is_correct' => (bool) $choice->is_correct,
                        'selected_count' => $selectedCount,
                        'choice_index' => $choice->choice_index, 
                    ];
                }
            }

            return [
                'question_id' => $question->id,
                'question_text' => $question->statement,
                'type' => $question->type,
                'accuracy_rate' => $accuracyRate,
                'choice_distribution' => $choiceDistribution,
            ];
        });

        return Inertia::render('report', [ 
            'test' => [
                'id' => $test->id,
                'title' => $test->name, 
                'questions_stats' => $questionStats, 
                'questions' => $test->questions->map(function ($q) {
                    return [
                        'id' => $q->id,
                        'type' => $q->type,
                        'statement' => $q->statement,
                        'choices' => $q->choices->map(fn($c)=>[
                            'id' => $c->id,
                            'choice_index' => $c->choice_index,
                            'text' => $c->text,
                            'is_correct' => (bool) $c->is_correct,
                        ])->toArray()
                    ];
                })->toArray(),
            ],
            'overview' => [
                'total_attempts' => $attempts->count(),
                'average' => $average,
                'max' => $max,
                'min' => $min,
                'std_dev' => $stdDev,
                'approval_rate' => $approvalRate,
                'approved' => $approved,
                'reproved' => $reproved,
            ],
            'students' => $students,
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'test_id' => 'required|integer|exists:tests,id',
            'students' => 'required|array|min:1',
            'students.*.student_name' => 'required|string|min:3',
            'students.*.student_registration' => 'nullable|string|max:50',
            'students.*.answers' => 'required|array|min:1',
            'students.*.answers.*.question_id' => 'required|integer|exists:questions,id',
            'students.*.answers.*.type' => 'required|string|in:multiple,multiple_answer,essay,code',
            'students.*.answers.*.answer' => 'string',
        ]);

        $attempts = [];

        $attempts = [];

        foreach ($data['students'] as $studentData) {
            $attempt = DB::transaction(function () use ($data, $studentData) {

                $attempt = TestAttempt::create([
                    'test_id' => $data['test_id'],
                    'student_name' => $studentData['student_name'],
                    'student_registration' => $studentData['student_registration'] ?? null,
                ]);

                $totalQuestions = count($studentData['answers']);
                $correctCount = 0;

                foreach ($studentData['answers'] as $answerData) {
                    $questionType = $answerData['type'];

                    $studentAnswer = StudentAnswer::create([
                        'test_attempt_id' => $attempt->id,
                        'question_id' => $answerData['question_id'],
                        'answer_text' => in_array($questionType, ['essay', 'code']) ? $answerData['answer'] : null,
                        'is_correct' => null,
                    ]);

                    if ($questionType === 'multiple') {
                        $choice = QuestionChoice::where('question_id', $answerData['question_id'])
                            ->where('choice_index', $answerData['answer'])
                            ->first();

                        Log::Info("choice de multiple", ['choice'=>$choice]);
                        if ($choice) {
                            StudentAnswerChoice::create([
                                'student_answer_id' => $studentAnswer->id,
                                'question_choice_id' => $choice->id,
                            ]);

                            $studentAnswer->update(['is_correct' => $choice->is_correct]);

                            if ($choice->is_correct) {
                                $correctCount++;
                            }
                        }
                    }

                    if ($questionType === 'multiple_answer') {
                        // convert string "0, 2" to array
                        $answers = is_array($answerData['answer'])
                            ? $answerData['answer']
                            : explode(',', $answerData['answer']);

                        $answers = array_map('trim', $answers);
                        $answers = array_map('intval', $answers);

                        $chosenIndexes = [];

                        foreach ($answers as $index) {
                            $choice = QuestionChoice::where('question_id', $answerData['question_id'])
                                ->where('choice_index', $index)
                                ->first();

                            if ($choice) {
                                StudentAnswerChoice::create([
                                    'student_answer_id' => $studentAnswer->id,
                                    'question_choice_id' => $choice->id,
                                ]);
                                $chosenIndexes[] = $choice->choice_index;
                            }
                        }
                        
                        //check the correct answer
                        $correctIndexes = QuestionChoice::where('question_id', $answerData['question_id'])
                            ->where('is_correct', true)
                            ->pluck('choice_index')
                            ->map(fn($i) => (int) $i)
                            ->toArray();

                        $chosenIndexes = array_values(array_unique($chosenIndexes));
                        $correctIndexes = array_values(array_unique($correctIndexes));

                        $diffA = array_diff($chosenIndexes, $correctIndexes);
                        $diffB = array_diff($correctIndexes, $chosenIndexes);
                        $isCorrect = count($diffA) === 0 && count($diffB) === 0;

                        $studentAnswer->update(['is_correct' => $isCorrect]);

                        $isCorrect = $correctIndexes === $chosenIndexes;

                        $studentAnswer->update(['is_correct' => $isCorrect]);

                        if ($isCorrect) {
                            $correctCount++;
                        }
                    }
                }

                $score = $totalQuestions > 0 ? ($correctCount / $totalQuestions) * 100 : null;
                Log::Info("score", ['score'=>$score,'student' => $studentData]);
                $attempt->update(['score' => $score]);

                return $attempt;
            });

            $attempts[] = $attempt;
        }

        return redirect()->route("attempts.report", ['id'=>$data['test_id']]);
    }
}
