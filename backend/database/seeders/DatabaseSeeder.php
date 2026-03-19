<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Categorie;
use App\Models\Product;
use App\Models\Customer;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        // 1. Crea el usuario admin (el vendedor)
        User::create([
            'name'     => 'Admin',
            'email'    => 'admin@tienda.com',
            'password' => Hash::make('password123'),
        ]);

        // 2. Crea las categorías
        Categorie::factory(10)->create();

        // 3. Crea 100 productos distribuidos entre las categorías
        Product::factory(100)->create();

        // 4. Crea 20 clientes de prueba
        Customer::factory(20)->create();

        $this->command->info('✅ Base de datos lista con 100 productos!');
    }
}