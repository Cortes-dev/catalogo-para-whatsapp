<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    // GET /api/products — público
    public function index(Request $request)
    {
        try {
            $query = Product::with('category')->where('status', 'active');

            // Filtro por categoría: /api/products?category_id=2
            if ($request->has('category_id')) {
                $query->where('category_id', $request->category_id);
            }

            // Búsqueda por nombre: /api/products?search=playera
            if ($request->has('search')) {
                $query->where('name', 'like', '%' . $request->search . '%');
            }

            return response()->json([
                'status' => 'success',
                'data'   => $query->get(),
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error obteniendo productos: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudieron obtener los productos.',
            ], 500);
        }
    }

    // GET /api/products/{product} — público
    public function show(Product $product)
    {
        return response()->json([
            'status' => 'success',
            'data'   => $product->load('category'),
        ], 200);
    }

    // POST /api/products
    public function store(StoreProductRequest $request)
    {
        try {
            $data = $request->validated();

            // Manejo de imagen
            if ($request->hasFile('image')) {
                $data['image_path'] = $request->file('image')
                    ->store('products', 'public');
            }

            $product = Product::create($data);

            return response()->json([
                'status' => 'success',
                'data'   => $product->load('category'),
            ], 201);

        } catch (\Exception $e) {
            Log::error('Error creando producto: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo crear el producto.',
            ], 500);
        }
    }

    // PUT /api/products/{product}
    public function update(UpdateProductRequest $request, Product $product)
    {
        try {
            $data = $request->validated();

            // Si sube nueva imagen, borra la anterior
            if ($request->hasFile('image')) {
                if ($product->image_path) {
                    Storage::disk('public')->delete($product->image_path);
                }
                $data['image_path'] = $request->file('image')
                    ->store('products', 'public');
            }

            $product->update($data);

            return response()->json([
                'status'  => 'success',
                'message' => 'Producto actualizado correctamente.',
                'data'    => $product->load('category'),
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error actualizando producto: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo actualizar el producto.',
            ], 500);
        }
    }

    // DELETE /api/products/{product}
    public function destroy(Product $product)
    {
        try {
            // Soft delete: solo desactiva, no borra
            // Así se conserva el historial de ventas
            $product->update(['status' => 'inactive']);

            return response()->json([
                'status'  => 'success',
                'message' => 'Producto desactivado correctamente.',
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error eliminando producto: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo eliminar el producto.',
            ], 500);
        }
    }
}