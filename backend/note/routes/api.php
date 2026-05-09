<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\NoteController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| Ici on met toutes les routes API du projet
*/

// 🔹 TEST API
Route::get('/test', function () {
    return response()->json([
        'message' => 'API fonctionne ✔'
    ]);
});

// 🔐 AUTH (inscription + connexion)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// 🔒 ROUTES PROTÉGÉES (nécessitent login Sanctum)
Route::middleware('auth:sanctum')->group(function () {

    // logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // CRUD NOTES
    Route::get('/notes', [NoteController::class, 'index']);      // afficher toutes les notes
    Route::post('/notes', [NoteController::class, 'store']);     // ajouter note
    Route::put('/notes/{id}', [NoteController::class, 'update']); // modifier note
    Route::delete('/notes/{id}', [NoteController::class, 'destroy']); // supprimer note
});