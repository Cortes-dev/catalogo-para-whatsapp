<?php

namespace Database\Factories;

use App\Models\Categorie;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    public function definition()
    {
        $products = [
            'Playera básica blanca', 'Playera básica negra', 'Playera básica gris',
            'Playera polo azul', 'Playera polo verde', 'Playera polo roja',
            'Camisa de lino blanca', 'Camisa de lino beige', 'Camisa cuadros azul',
            'Camisa cuadros verde', 'Blusa floral rosa', 'Blusa floral azul',
            'Blusa manga larga blanca', 'Blusa manga larga negra',
            'Pantalón skinny negro', 'Pantalón skinny azul', 'Pantalón skinny gris',
            'Pantalón jogger gris', 'Pantalón jogger negro', 'Pantalón de vestir negro',
            'Pantalón de vestir gris', 'Pantalón de vestir azul',
            'Jeans slim fit azul', 'Jeans slim fit negro', 'Jeans slim fit gris',
            'Jeans rectos azul', 'Jeans rectos negro', 'Jeans rotos azul',
            'Jeans rotos negro', 'Short deportivo negro', 'Short deportivo gris',
            'Short deportivo azul', 'Short de mezclilla azul', 'Short de mezclilla negro',
            'Falda midi negra', 'Falda midi azul', 'Falda midi floral',
            'Falda mini negra', 'Falda mini azul', 'Vestido casual negro',
            'Vestido casual blanco', 'Vestido floral rosa', 'Vestido floral azul',
            'Vestido floral verde', 'Sudadera con capucha gris', 'Sudadera con capucha negra',
            'Sudadera con capucha azul', 'Sudadera crop blanca', 'Sudadera crop rosa',
            'Chamarra de mezclilla azul', 'Chamarra de mezclilla negra',
            'Chamarra bomber negra', 'Chamarra bomber verde', 'Chamarra bomber café',
            'Chamarra impermeable negra', 'Chamarra impermeable azul',
            'Abrigo gris', 'Abrigo negro', 'Abrigo café',
            'Tenis casual blancos', 'Tenis casual negros', 'Tenis casual grises',
            'Tenis deportivos negros', 'Tenis deportivos blancos', 'Tenis deportivos azules',
            'Zapatos de vestir negros', 'Zapatos de vestir cafés',
            'Botas cortas negras', 'Botas cortas cafés', 'Botas cortas grises',
            'Sandalias negras', 'Sandalias beige', 'Sandalias cafés',
            'Huaraches cafés', 'Huaraches negros',
            'Cinturón de piel negro', 'Cinturón de piel café',
            'Cinturón casual negro', 'Cinturón casual azul',
            'Gorra bordada negra', 'Gorra bordada blanca', 'Gorra bordada azul',
            'Gorra snapback negra', 'Gorra snapback gris',
            'Sombrero café', 'Sombrero beige', 'Beanie gris', 'Beanie negro',
            'Bolsa tote negra', 'Bolsa tote beige', 'Bolsa crossbody negra',
            'Bolsa crossbody café', 'Mochila casual negra', 'Mochila casual gris',
            'Cartera de piel negra', 'Cartera de piel café',
            'Lentes de sol negros', 'Lentes de sol café', 'Reloj casual negro',
            'Collar plata', 'Collar dorado', 'Aretes plata', 'Aretes dorados',
            'Pulsera plata', 'Anillo plata', 'Calcetines pack blanco',
            'Calcetines pack negro', 'Pijama gris', 'Traje de baño azul',
        ];

        return [
            'category_id' => Categorie::inRandomOrder()->first()?->id ?? 1,
            'name'        => fake()->unique()->randomElement($products),
            'description' => fake()->sentence(12),
            'price'       => fake()->randomElement([
                99, 149, 199, 249, 299, 349, 399, 449, 499,
                549, 599, 699, 799, 899, 999, 1199, 1499
            ]),
            'stock'       => fake()->numberBetween(0, 50),
            'status'      => fake()->randomElement(['active', 'active', 'active', 'inactive']),
            'image_path'  => null,
        ];
    }
}