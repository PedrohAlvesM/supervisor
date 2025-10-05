<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTestRequest;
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
            'message' => "Prova '{$test->name}' criada com sucesso",
            'redirect' => route('instructor.panel'),
        ]);
    }

    //overwrites the old questions
    public function update(Request $request, $id)
    {
        $test = Test::where('instructor_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|string|min:3',
            'settings.time_limit' => 'sometimes|integer|min:1',
            'settings.max_students' => 'sometimes|integer|min:1',
            'settings.randomize_questions' => 'sometimes|boolean',
            'settings.block_copy_paste' => 'sometimes|boolean',

            'questions' => 'sometimes|array|min:1',
            'questions.*.text' => 'required_with:questions|string|min:3',
            'questions.*.choices' => 'required_with:questions|array|min:2',
            'questions.*.choices.*.text' => 'required|string',
            'questions.*.answer_id' => 'nullable|integer'
        ]);

        return DB::transaction(function () use ($test, $data) {
            if (isset($data['name'])) {
                $test->update(['name' => $data['name']]);
            }

            if (isset($data['settings'])) {
                $test->settings()->update($data['settings']);
            }

            if (isset($data['questions'])) {
                $test->questions()->delete();

                foreach ($data['questions'] as $qData) {
                    $question = $test->questions()->create([
                        'text' => $qData['text'],
                    ]);

                    $choices = [];
                    foreach ($qData['choices'] as $choiceData) {
                        $choices[] = $question->choices()->create([
                            'text' => $choiceData['text'],
                        ]);
                    }

                    if (!empty($qData['answer_id']) && isset($choices[$qData['answer_id']])) {
                        $question->answer()->create([
                            'choice_id' => $choices[$qData['answer_id']]->id
                        ]);
                    }
                }
            }

            return response()->json($test->load('settings', 'questions.choices', 'questions.answer'));
        });
    }

    public function destroy(Request $request, $id)
    {
        $test = Test::where('instructor_id', $request->user()->id)->findOrFail($id);

        $test->delete();

        return response()->json(['message' => 'Test deleted successfully']);
    }
}
