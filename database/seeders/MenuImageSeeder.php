<?php

namespace Database\Seeders;

use App\Models\Menu;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Memasang foto bawaan ke menu yang belum punya gambar.
 * Aman dijalankan berulang: menu yang sudah punya gambar tidak disentuh.
 */
class MenuImageSeeder extends Seeder
{
	public function run(): void
	{
		$source = database_path('seeders/images/menus');
		$disk = Storage::disk('public');

		// Gambar cadangan yang dipakai Menu::image_url saat gambar tidak ada
		if (! $disk->exists('menus/file-not-found.jpg')) {
			$disk->put('menus/file-not-found.jpg', file_get_contents("$source/file-not-found.jpg"));
		}

		foreach (Menu::whereNull('image')->get() as $menu) {
			$file = Str::slug($menu->name) . '.jpg';

			if (! file_exists("$source/$file")) {
				continue;
			}

			$disk->put("menus/$file", file_get_contents("$source/$file"));
			$menu->update(['image' => "menus/$file"]);
		}
	}
}
