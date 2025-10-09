<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(User::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        Auth::login($user);
        Inertia::share('user', $user);
        return redirect()->route('instructor.panel');
    }

    public function show($id)
    {
        $user = User::find($id);
        return response()->json($user);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email'    => 'sometimes|required|email|unique:users,email,' . $user->id,
            'password' => 'sometimes|required|string|min:8',
        ]);

        if (isset($validated['name'])) {
            $user->name = $validated['name'];
        }

        if (isset($validated['email'])) {
            $user->email = $validated['email'];
        }

        if (isset($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        Auth::logout();
        return response()->json([
            'message' => "Dados atualizados com sucesso",
            'redirect' => route('login'),
        ]);
    }

    public function destroy(User $user)
    {
        $user->delete();
        return response()->json(null, 204);
    }

    public function login(Request $request) {
        $data = $request->validate([
            'email'=>['required'],
            'password'=>['required']
        ]); 

        if (Auth::attempt(['email'=>$data['email'], 'password'=>$data['password']])) {
            $request->session()->regenerate();
            $user = Auth::user();

            Inertia::share('user', $user);
            return redirect()->route('instructor.panel');
        }
        return redirect()->back()->with('error', 'email or password incorrect.');
    }

    public function confirmUserByPassword(Request $request) {
        $data = $request->validate([
            'password' => ['required'],
            'id' => ['required']
        ]);

        $user = User::find($data['id']);
        
        if (Hash::check($data['password'], $user->password)) {
            return response()->json([
                'success' => true,
                'user' => $user
            ]);
        }
        return response()->json([
            'success' => false,
            'user' => null
        ]);
    }
}