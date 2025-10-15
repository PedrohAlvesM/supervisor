<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTestRequest;
use App\Http\Requests\UpdateTestRequest;
use App\Models\Test;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TestController extends Controller
{
    public function index(Request $request)
    {
        $instructorId = $request->user()->id;

        $tests = Test::with(['settings'])
            ->where('instructor_id', $instructorId)
            ->get();

        return response()->json($tests);
    }

    public function show($id)
    {
        $test = Test::with([
            'settings',
            'questions.choices',
            'questions.answer'
        ])->findOrFail($id);

        return Inertia::render('test/creator', [
            'test' => $test,
        ]);
    }

    public function store(StoreTestRequest $request)
    {
        $data = $request->validated();
        $questionController = new QuestionController();

        $test = DB::transaction(function () use ($data, $questionController) {

            $test = Test::create([
                'name' => $data['name'],
                'instructor_id' => Auth::id()
            ]);

            $test->settings()->create([
                'time_limit' => $data['settings']['timeLimit'],
                'max_students' => $data['settings']['maxStudents'],
                'randomize_questions' => $data['settings']['randomizeQuestions'],
                'block_copy_paste' => $data['settings']['blockCopyPaste'],
            ]);

            $questionController->storeMany($test, [
                'multiple_choice_questions' => $data['MultipleChoiceQuestions'] ?? [],
                'multiple_answer_questions' => $data['MultipleAnswerQuestions'] ?? [],
                'code_questions' => $data['CodeQuestions'] ?? [],
                'essay_questions' => $data['EssayQuestions'] ?? [],
            ]);
            return $test;
        });

        return response()->json([
            'test' => $test,
            'message' => "Prova '{$test->name}' criada com sucesso",
            'redirect' => route('instructor.panel'),
        ]);
    }

    public function update(UpdateTestRequest $request, int $id)
    {
        $data = $request->validated();
        if (empty($data)) return Response()->json(['message' => 'Não é possivel atualizar uma prova vazia', 
                                                   'redirect' => route('instructor.panel')]);

        $questionController = new QuestionController();

        $test = Test::with(['settings', 'questions'])->findOrFail($id);

        $t = DB::transaction(function () use ($test, $data, $questionController) {
            $test->update([
                'name' => $data['name'] ?? $test->name,
            ]);

            if (isset($data['settings'])) {
                $test->settings->update([
                    'time_limit' => $data['settings']['timeLimit'] ?? $test->settings->time_limit,
                    'max_students' => $data['settings']['maxStudents'] ?? $test->settings->max_students,
                    'randomize_questions' => $data['settings']['randomizeQuestions'] ?? $test->settings->randomize_questions,
                    'block_copy_paste' => $data['settings']['blockCopyPaste'] ?? $test->settings->block_copy_paste,
                ]);
            }

            $test->questions()->each(function ($question) {
                $question->choices()->delete();
            });
            $test->questions()->delete();

            $questionController->storeMany($test, [
                'multiple_choice_questions' => $data['MultipleChoiceQuestions'] ?? [],
                'multiple_answer_questions' => $data['MultipleAnswerQuestions'] ?? [],
                'code_questions' => $data['CodeQuestions'] ?? [],
                'essay_questions' => $data['EssayQuestions'] ?? [],
            ]);

            return $test;
        });

        return response()->json([
            'test' => $t,
            'message' => "Prova '{$test->name}' atualizada com sucesso!",
            'redirect' => route('instructor.panel'),
        ]);
    }
    public function destroy(Request $request, $id)
    {
        $test = Test::where('instructor_id', $request->user()->id)->findOrFail($id);

        $test->delete();

        return response()->json(['message' => 'Test deleted successfully']);
    }

    public function showFull($id) {
        return Test::with([
            'settings',
            'questions.choices',
        ])->find($id);
    }
}
