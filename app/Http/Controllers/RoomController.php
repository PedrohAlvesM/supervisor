<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Str;
use Inertia\Inertia;

class RoomController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|min:1',
            'testId' => 'required|integer'
        ]);

        try {
            $instructor = [
                'name' => $request->input('name'),
            ];

            $test = new TestController();
            $time = $test->showFull($request->get('testId'))['settings']['time_limit'];

            $room = [
                'id' => Str::random(8),
                'status' => 'waiting', //waiting | in_progress | finished
                'students' => new \stdClass(), //results in {} a empty map in TS
                'instructor' => $instructor,
                'test_id' => $request->get('testId'),
                'time_limit' => $time
            ];

            $roomKey = "room:{$room['id']}";

            if (Redis::exists($roomKey)) {
                return back()->with('error', 'Uma sala com esse ID já existe, tente novamente.');
            }

            Redis::set($roomKey, json_encode($room));

            return redirect()->route('test.instructor.show', ['roomId' => $room['id']]);
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function join(Request $request, $roomId)
    {
        $request->validate([
            'name' => 'required|string|min:1',
            'studentId' => 'sometimes|string|min:1',
        ]);

        if (strlen($roomId) !== 8) {
            return back()->with('error', 'ID da sala é inválido');
        }

        try {
            $roomKey = "room:{$roomId}";

            if (!Redis::exists($roomKey)) {
                return back()->with('error', 'Sala não encontrada');
            }

            $rawRoom = Redis::get($roomKey);
            $room = json_decode($rawRoom, true);

            $student = [
                'id' => Str::random(8),
                'name' => $request->input('name'),
            ];

            $room['students'][$student['id']] = $student;

            return redirect()->route('test.student.show', ['roomId' => $room['id']])->with(['student' => $student]);
        } catch (\Exception $e) {
            return back()->with('error', 'Erro desconhecido ao entrar na sala.');
        }
    }

    public function showInstructor($roomId)
    {
        $roomKey = "room:{$roomId}";
        if (!Redis::exists($roomKey)) {
            return redirect()->route('instructor.panel')->with('error', 'Sala não encontrada.');
        }

        $room = json_decode(Redis::get($roomKey), true);

        $testController = new TestController();
        $test = $testController->showFull($room['test_id']);

        return Inertia::render('test/instructor', [
            'test' => $test,
            'roomId' => $room['id'],
        ]);
    }

    public function showStudent($roomId)
    {
        $roomKey = "room:{$roomId}";
        if (!Redis::exists($roomKey)) {
            return redirect()->route('test.enter')->with('error', 'Sala não encontrada.');
        }

        $room = json_decode(Redis::get($roomKey), true);
        
        $testController = new TestController();
        $test = $testController->showFull($room['test_id']);
        $student = session('student');

        return Inertia::render('test/student', [
            'test' => $test,
            'student' => $student,
            'instructorId' => $room['instructor']['id'] ?? null, 
            'roomId' => $room['id']
        ]);
    }
}
