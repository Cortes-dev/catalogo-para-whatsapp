<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use Illuminate\Support\Facades\Log;

class SaleItemController extends Controller
{
    // GET /api/sales/{sale}/items
    public function index(Sale $sale)
    {
        try {
            return response()->json([
                'status' => 'success',
                'data'   => $sale->items()->with('product')->get(),
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error obteniendo items de venta: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudieron obtener los items.',
            ], 500);
        }
    }
}