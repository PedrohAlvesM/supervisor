<?php

use App\Http\Controllers\RoomController;
use App\Http\Controllers\TestController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TestAttemptController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

Route::get('/login', fn () => Inertia::render('login'))->name('login');
Route::get('/signup', fn () => Inertia::render('signUp'))->name('signup');
Route::get('/', fn () => Inertia::render('login')); //

Route::post('/signup', [UserController::class, 'store']);
Route::post('/login', [UserController::class, 'login']);

Route::get('/test/enter', fn () => Inertia::render('test/enter'))->name('test.enter');
Route::post('/room/{id}/join', [RoomController::class, 'join'])->name('room.join'); 

Route::get('/error', fn () => Inertia::render('error'))->name('error');
Route::get('/404', fn () => Inertia::render('notFound'))->name('404');

Route::middleware(['auth'])->group(function () {

    Route::get('/instructor/panel', fn () => Inertia::render('instructor/panel'))->name('instructor.panel');
    Route::get('/instructor/profile', fn () => Inertia::render('instructor/profile'))->name('instructor.profile');
    Route::get('/instructor/tests', fn () => Inertia::render('instructor/testManager'))->name('instructor.tests');
    Route::get('/instructor/settings', fn () => Inertia::render('instructor/settings'))->name('settings');

    Route::get('/test/create', fn () => Inertia::render('test/creator'))->name('create'); 
    Route::post('/test', [TestController::class, 'store'])->name('test.store'); 
    Route::get('/test', [TestController::class, 'index'])->name('test.index'); 
    Route::get('/test/{id}/edit', [TestController::class, 'show'])->name('test.edit'); 
    Route::put('/test/{id}', [TestController::class, 'update'])->name('test.update'); 
    Route::delete('/test/{id}', [TestController::class, 'destroy'])->name('test.destroy'); 

    Route::post('/user', [UserController::class, 'confirmUserByPassword'])->name('user.confirmPassword'); 
    Route::put('/user/{id}', [UserController::class, 'update'])->name('user.update'); 

    Route::post('/room', [RoomController::class, 'store'])->name('room.store'); 

    Route::get('/test/instructor/{roomId}', [RoomController::class, 'showInstructor'])->name('test.instructor.show');
    Route::get('/test/student/{roomId}', [RoomController::class, 'showStudent'])->name('test.student.show');

    Route::post('/attempts', [TestAttemptController::class, 'store'])->name('attempts.store'); 
    Route::get('/attempts/{id}', [TestAttemptController::class, 'show'])->name('report.show'); 

});

Route::post('/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();
    return redirect('/'); 
})->middleware('auth')->name('logout'); 