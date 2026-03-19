<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Rutas públicas
Route::post('/login', [App\Http\Controllers\AuthController::class, 'login']);
Route::post('/register', [App\Http\Controllers\AuthController::class, 'register']);

Route::get('/categories', [App\Http\Controllers\CategorieController::class, 'index']);
Route::get('/products', [App\Http\Controllers\ProductController::class, 'index']);
Route::get('/products/{id}', [App\Http\Controllers\ProductController::class, 'show']);

// Rutas protegidas
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [App\Http\Controllers\AuthController::class, 'logout']);
    Route::get('/me', [App\Http\Controllers\AuthController::class, 'me']);

    Route::apiResource('categories', App\Http\Controllers\CategorieController::class)->except(['index']);
    Route::apiResource('products', App\Http\Controllers\ProductController::class)->except(['index', 'show']);
    Route::apiResource('customers', App\Http\Controllers\CustomerController::class);
    Route::apiResource('sales', App\Http\Controllers\SaleController::class);
    Route::get('/sales/{sale}/items', [App\Http\Controllers\SaleItemController::class, 'index']); // ← corregido
    Route::apiResource('stock-movements', App\Http\Controllers\StockMovementController::class);
});