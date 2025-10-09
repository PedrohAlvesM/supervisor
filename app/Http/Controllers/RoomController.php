<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class RoomController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|min:1',
        ]);

        try {
            $instructor = [
                'id' => Str::random(8),
                'name' => $request->input('name'),
            ];

            $students = []; //students[student[idx]]

            $room = [
                'id' => Str::random(8),
                'status' => true,
                'students' => $students,
                'instructor' => $instructor,
            ];

            $roomKey = "room:{$room['id']}";

            if (Redis::exists($roomKey)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Room already exists'
                ], 409);
            }

            Redis::set($roomKey, json_encode($room));

            if (config('app.debug')) {
                Log::info("[API] New Room Created: " . json_encode($room));
            }

            return response()->json([
                'success' => true,
                'message' => 'Room was created successfully',
                'data' => $room['id'],
            ], 200);

        } catch (\Exception $e) {
            if (config('app.debug')) {
                Log::error("[API] Unknown Error attempting to create a new Room: {$e->getMessage()}");
            }
            return response()->json([
                'success' => false,
                'message' => 'Unknown Error'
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
            return response()->json([
                'success' => false,
                'message' => 'Invalid room ID'
            ], 400);
        }

        try {
            $roomKey = "room:{$roomId}";

            if (!Redis::exists($roomKey)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Room not found'
                ], 404);
            }

            $rawRoom = Redis::get($roomKey);
            $room = json_decode($rawRoom, true);

            $student = [
                'id' => Str::random(8),
                'studentId' => $request->input('studentId'),
                'name' => $request->input('name'),
            ];

            $room['students'][$student['id']] = $student;

            Redis::set($roomKey, json_encode($room));

            if (config('app.debug')) {
                Log::info("[API] New Student joined Room {$roomId}");
            }

            return response()->json([
                'success' => true,
                'message' => 'Connected to Room successfully',
            ], 200);

        } catch (\Exception $e) {
            if (config('app.debug')) {
                Log::error("[API] Unknown Error attempting to join Room: {$e->getMessage()}");
            }
            return response()->json([
                'success' => false,
                'message' => 'Unknown Error'
            ], 500);
        }
    }
}
