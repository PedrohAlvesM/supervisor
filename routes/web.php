<?php

use App\Http\Controllers\RoomController;
use App\Http\Controllers\TestController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TestAttemptController;
use App\Models\TestAttempt;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/login', fn () => Inertia::render('login'))->name('login');
Route::get('/signup', fn () => Inertia::render('signUp'))->name('signup');
Route::get('/', fn () => Inertia::render('login'))->name('login');
Route::get('/instructor/panel', fn () => Inertia::render('instructor/panel'))->name('instructor.panel');
Route::get('/instructor/profile', fn () => Inertia::render('instructor/profile'))->name('instructor.profile');
Route::get('/instructor/tests', fn () => Inertia::render('instructor/testManager'))->name('instructor.tests');
Route::get('instructor/settings', fn () => Inertia::render('instructor/settings'))->name('settings');
Route::get('test/create', fn () => Inertia::render('test/creator'))->name('create');
Route::get('/test/enter', fn () => Inertia::render('test/enter'))->name('test.enter');
Route::get('/error', fn () => Inertia::render('error'))->name('error');
Route::get('/404', fn () => Inertia::render('notFound'))->name('404');

Route::post('/signup', [UserController::class, 'store']);
Route::post('/login', [UserController::class, 'login']);

Route::post('/test', [TestController::class, 'store']);
Route::get('/test/{id}/edit', [TestController::class, 'show'])->name('test.edit');
Route::put('/test/{id}', [TestController::class, 'update'])->name('test.update');
Route::delete('/test/{id}', [TestController::class, 'destroy'])->name('test.destroy');
Route::get('/test', [TestController::class, 'index']);

Route::post('/user', [UserController::class, 'confirmUserByPassword']);
Route::put('/user/{id}', [UserController::class, 'update']);

Route::post('/signup', [UserController::class, 'store']);

Route::post('/room', [RoomController::class, 'store'])->name('room.store');
Route::post('/room/{id}/join', [RoomController::class, 'join'])->name('room.join');

Route::get('/test/instructor/{roomId}', [RoomController::class, 'showInstructor'])->name('test.instructor.show');
Route::get('/test/student/{roomId}', [RoomController::class, 'showStudent'])->name('test.student.show');

Route::post('/attempts', [TestAttemptController::class, 'store'])->name('attempts.store');
Route::get('/attempts/{id}', [TestAttemptController::class, 'show'])->name('attempts.report');