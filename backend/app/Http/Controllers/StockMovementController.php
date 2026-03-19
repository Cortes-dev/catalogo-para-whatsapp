<?php

namespace App\Http\Controllers;

use App\Models\StockMovement;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StockMovementController extends Controller
{
    // GET /api/stock-movements
    public function index(Request $request)
    {
        try {
            $query = StockMovement::with(['product', 'sale'])
                ->orderBy('created_at', 'desc');

            // Filtrar por producto: /api/stock-movements?product_id=3
            if ($request->has('product_id')) {
                $query->where('product_id', $request->product_id);
            }

            // Filtrar por tipo: /api/stock-movements?type=restock
            if ($request->has('type')) {
                $query->where('type', $request->type);
            }

            return response()->json([
                'status' => 'success',
                'data'   => $query->get(),
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error obteniendo movimientos: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudieron obtener los movimientos.',
            ], 500);
        }
    }

    // POST /api/stock-movements — ajuste manual del vendedor
    public function store(Request $request)
    {
        try {
            $request->validate([
                'product_id' => 'required|exists:products,id',
                'quantity'   => 'required|integer|not_in:0',
                'type'       => 'required|in:local_sale,adjustment,restock',
                'notes'      => 'nullable|string|max:255',
            ]);

            $product = Product::findOrFail($request->product_id);

            // Protección: no dejar stock negativo
            if ($product->stock + $request->quantity < 0) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'El ajuste dejaría el stock en negativo.',
                ], 422);
            }

            $movement = StockMovement::create([
                'product_id' => $request->product_id,
                'quantity'   => $request->quantity,
                'type'       => $request->type,
                'notes'      => $request->notes,
            ]);

            // Aplica el cambio al producto
            $product->increment('stock', $request->quantity);

            return response()->json([
                'status' => 'success',
                'data'   => $movement->load('product'),
            ], 201);

        } catch (\Exception $e) {
            Log::error('Error creando movimiento de stock: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo registrar el movimiento.',
            ], 500);
        }
    }
}