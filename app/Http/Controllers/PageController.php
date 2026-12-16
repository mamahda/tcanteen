<?php

namespace App\Http\Controllers;

use App\Models\Menu;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PageController
{
    public function home(Request $request)
    {
        $user = $request->user();

        if ($user && $user->role === 'admin') {
            return redirect()->route('dashboard.menu');
        }

        $menus = Menu::all();
        $orders = $user ? $user->orders()->with('menus')->latest()->get() : [];
        $cartCount = 0;

        if ($user && $user->cart) {
            $cartCount = (int) $user->cart->menus()->sum('menu_cart.quantity');
        }

        return Inertia::render('Home', [
            'initialMenus' => $menus,
            'initialOrders' => $orders,
            'initialCartCount' => $cartCount,
        ]);
    }

    public function login(Request $request)
    {
        if ($user = $request->user()) {
            return redirect()->route($user->role === 'admin' ? 'dashboard.menu' : 'home');
        }

        return Inertia::render('Login');
    }

    public function register(Request $request)
    {
        if ($user = $request->user()) {
            return redirect()->route($user->role === 'admin' ? 'dashboard.menu' : 'home');
        }

        return Inertia::render('Register');
    }

    public function order(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return redirect()->route('dashboard.menu');
        }

        $orders = $user->orders()->with(['menus', 'payment'])->latest()->get();
        $cartCount = $user->cart ? (int) $user->cart->menus()->sum('menu_cart.quantity') : 0;

        return Inertia::render('Order', [
            'initialOrders' => $orders,
            'initialCartCount' => $cartCount,
        ]);
    }

    public function menuAdmin()
    {
        return Inertia::render('MenuAdmin', [
            'initialMenus' => Menu::all(),
        ]);
    }

    public function orderAdmin()
    {
        return Inertia::render('OrderAdmin', [
            'initialOrders' => Order::with(['user', 'menus', 'payment'])->latest()->get(),
        ]);
    }
}
