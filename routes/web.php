<?php

use App\Http\Controllers\PageController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\SalesController;
use App\Http\Controllers\WebAuthController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [PageController::class, 'home'])->name('home');

Route::get('/login', [PageController::class, 'login'])->name('login');
Route::post('/login', [WebAuthController::class, 'login'])->name('login.attempt');

Route::get('/register', [PageController::class, 'register'])->name('register');
Route::post('/register', [WebAuthController::class, 'register'])->name('register.store');

Route::post('/logout', [WebAuthController::class, 'logout'])
    ->middleware('auth')
    ->name('logout');

Route::get('/order', [PageController::class, 'order'])
    ->middleware(['auth', 'role:customer'])
    ->name('order');

Route::get('/orders/{order}/invoice', [PaymentController::class, 'invoice'])->middleware('auth');

Route::prefix('dashboard')
    ->middleware(['auth', 'role:admin'])
    ->group(function () {
        Route::get('/sales', [SalesController::class, 'index'])->name('dashboard.sales');
        Route::get('/sales/report', [SalesController::class, 'report']);
        Route::get('/menu', [PageController::class, 'menuAdmin'])->name('dashboard.menu');
        Route::get('/order', [PageController::class, 'orderAdmin'])->name('dashboard.order');
    });

Route::fallback(function () {
    return Inertia::render('404')->toResponse(request())->setStatusCode(404);
});
