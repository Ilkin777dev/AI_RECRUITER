<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PositionController;
use App\Http\Controllers\InterviewController;
use App\Http\Controllers\AnswerController;

Route::get('/users', [AuthController::class, 'index']);

Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);

Route::middleware('auth:sanctum')->get('/me', function (Request $request) {
    $user = $request->user()->load('candidateProfile.position');

    return response()->json([
        'user' => $user,
    ]);
});

// Position APIs

Route::get('/positions', [PositionController::class, 'index']);

Route::post('/positions', [PositionController::class, 'store']);

// Interview APIs

Route::middleware('auth:sanctum')->post(
    '/interviews/start',
    [InterviewController::class, 'start']
);

// Answers APIs

Route::middleware('auth:sanctum')->post(
    '/questions/{question}/answer',
    [AnswerController::class, 'store']
);

// Finish the interview endpoint
Route::middleware('auth:sanctum')->post(
    '/interviews/{interview}/finish',
    [InterviewController::class, 'finish']
);