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

    // Mostra um usuário específico
    public function show(User $user)
    {
        return response()->json($user);
    }

    // Atualiza um usuário
    public function update(Request $request, User $user)
    {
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

        return Inertia('instructor/panel', [
            //also return saved the tests
        ]);
    }

    // Deleta um usuário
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
}