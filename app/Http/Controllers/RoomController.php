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

            $room = [
                'id' => Str::random(8),
                'status' => true,
                'students' => new \stdClass(), //results in {} a empty map in TS
                'instructor' => $instructor,
                'test_id' => $request->get('testId')
            ];

            $roomKey = "room:{$room['id']}";

            if (Redis::exists($roomKey)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Room already exists'
                ], 409);
            }

            Redis::set($roomKey, json_encode($room));

            $test = new TestController();
            $t = $test->showFull($request->get('testId'));

            return Inertia::render('test/instructor', [
                'test' => $t,
                'roomId' => $room['id']
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function join(Request $request, $roomId)
    {
        $request->validate([
            'name' => 'required|string|min:1',
            'studentId' => 'sometimes|string|min:1',
        ]);

        if (strlen($roomId) !== 8) {
            return Inertia::render('test/enter', [
                'success' => false,
                'message' => 'ID da sala é inválido'
            ]);
        }

        try {
            $roomKey = "room:{$roomId}";

            if (!Redis::exists($roomKey)) {
                return Inertia::render('test/enter', [
                    'success' => false,
                    'message' => 'Sala não encontrada'
                ]);
            }

            $rawRoom = Redis::get($roomKey);
            $room = json_decode($rawRoom, true);

            $student = [
                'id' => Str::random(8),
                'name' => $request->input('name'),
            ];

            $room['students'][$student['id']] = $student;

            Redis::set($roomKey, json_encode($room));

            $testController = new TestController();
            $test = $testController->showFull($room['test_id']);

            return Inertia::render('test/student', 
                    [
                        'test' => $test,
                        'instructorId' => $room['instructor']['id'],
                        'roomId' => $room['id']
                    ]);
        } catch (\Exception $e) {
            return Inertia::render('test/enter', [
                'success' => false,
                'message' => 'Erro desconhecido'
            ]);
        }
    }
}
