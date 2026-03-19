<?php

namespace Database\Factories;

use App\Models\Categorie;
use Illuminate\Database\Eloquent\Factories\Factory;
use Str;

/**
 * @extends Factory<Categorie>
 */
class CategorieFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition()
    {
        $name = fake()->unique()->randomElement([
            'Ropa Hombre',
            'Ropa Mujer',
            'Ropa Niños',
            'Calzado',
            'Accesorios',
            'Bolsas',
            'Deportivo',
            'Temporada',
            'Ofertas',
            'Nuevos Ingresos'
        ]);

        return [
            'name' => $name,
            'slug' => Str::slug($name),
        ];
    }
}
