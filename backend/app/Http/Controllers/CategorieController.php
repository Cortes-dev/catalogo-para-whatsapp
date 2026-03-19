<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategorieRequest;
use App\Http\Requests\UpdateCategorieRequest;
use App\Models\Categorie;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CategorieController extends Controller
{
    // GET /api/categories — público
    public function index()
    {
        $categories = Categorie::all();

        return response()->json([
            'status' => 'success',
            'data' => $categories,
        ], 200);
    }

    // POST /api/categories
    public function store(StoreCategorieRequest $request)
    {
        try {
            $category = Categorie::create([
                'name' => $request->name,
                'slug' => Str::slug($request->name),
            ]);

            return response()->json([
                'status' => 'success',
                'data' => $category,
            ], 201);
        } catch (\Exception $e) {
            Log::error('Error creando categoría: ' . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'No se pudo crear la categoría.',
            ], 500);
        }
    }

    // GET /api/categories/{categorie}
    public function show(Categorie $categorie)
    {
        return response()->json([
            'status' => 'success',
            'data' => $categorie,
        ], 200);
    }

    // PUT /api/categories/{categorie}
    public function update(UpdateCategorieRequest $request, Categorie $categorie)
    {
        try {
            $categorie->update([
                'name' => $request->name,
                'slug' => Str::slug($request->name),
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Categoría actualizada correctamente.',
                'data' => $categorie,
            ], 200);
        } catch (\Exception $e) {
            Log::error('Error actualizando categoría: ' . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'No se pudo actualizar la categoría.',
            ], 500);
        }
    }

    // DELETE /api/categories/{categorie}
    public function destroy(Categorie $categorie)
    {
        try {
            $categorie->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'Categoría eliminada correctamente.',
            ], 204);
        } catch (\Exception $e) {
            Log::error('Error eliminando categoría: ' . $e->getMessage());

            return response()->json([
                'status' => 'error',
                'message' => 'No se pudo eliminar la categoría.',
            ], 500);
        }
    }
}
