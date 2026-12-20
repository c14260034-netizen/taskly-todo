<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\TodoApiController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/todos', [TodoApiController::class, 'index']);
Route::post('/todos', [TodoApiController::class, 'store']);
Route::put('/todos/{id}', [TodoApiController::class, 'update']);
Route::delete('/todos/{id}', [TodoApiController::class, 'destroy']);
