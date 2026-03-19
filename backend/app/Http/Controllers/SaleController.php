<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\Product;
use App\Models\Customer;
use App\Models\StockMovement;
use App\Http\Requests\StoreSaleRequest;
use App\Http\Requests\UpdateSaleRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SaleController extends Controller
{
    // GET /api/sales
    public function index()
    {
        try {
            $sales = Sale::with(['customer', 'items.product'])
                ->latest()
                ->get();

            return response()->json([
                'status' => 'success',
                'data'   => $sales,
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error obteniendo ventas: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudieron obtener las ventas.',
            ], 500);
        }
    }

    // GET /api/sales/{sale}
    public function show(Sale $sale)
    {
        return response()->json([
            'status' => 'success',
            'data'   => $sale->load(['customer', 'items.product']),
        ], 200);
    }

    // POST /api/sales — el corazón del sistema
    public function store(StoreSaleRequest $request)
    {
        try {
            $sale = DB::transaction(function () use ($request) {

                // 1. Busca o crea el cliente por teléfono
                $customer = Customer::firstOrCreate(
                    ['phone' => $request->customer_phone],
                    ['name'  => $request->customer_name ?? null]
                );

                // 2. Valida stock y calcula total
                $total = 0;
                $items = [];

                foreach ($request->items as $item) {
                    $product = Product::findOrFail($item['product_id']);

                    if ($product->stock < $item['quantity']) {
                        throw new \Exception(
                            "Stock insuficiente para: {$product->name}"
                        );
                    }

                    $total += $product->price * $item['quantity'];

                    $items[] = [
                        'product'  => $product,
                        'quantity' => $item['quantity'],
                        'price'    => $product->price,
                    ];
                }

                // 3. Crea la venta
                $sale = Sale::create([
                    'customer_id' => $customer->id,
                    'total_price' => $total,
                    'status'      => 'pending',
                    'notes'       => $request->notes ?? null,
                ]);

                // 4. Crea items, descuenta stock y registra movimientos
                foreach ($items as $item) {
                    $sale->items()->create([
                        'product_id' => $item['product']->id,
                        'quantity'   => $item['quantity'],
                        'unit_price' => $item['price'],
                    ]);

                    $item['product']->decrement('stock', $item['quantity']);

                    StockMovement::create([
                        'product_id' => $item['product']->id,
                        'sale_id'    => $sale->id,
                        'quantity'   => -$item['quantity'],
                        'type'       => 'web_sale',
                        'notes'      => "Venta web #{$sale->id}",
                    ]);
                }

                return $sale;
            });

            return response()->json([
                'status' => 'success',
                'data'   => $sale->load(['customer', 'items.product']),
            ], 201);

        } catch (\Exception $e) {
            Log::error('Error creando venta: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    // PUT /api/sales/{sale} — solo cambia el status
    public function update(UpdateSaleRequest $request, Sale $sale)
    {
        try {
            // No se puede cambiar una venta ya cancelada
            if ($sale->status === 'cancelled') {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'No se puede modificar una venta cancelada.',
                ], 422);
            }

            // Si se cancela, devuelve el stock
            if ($request->status === 'cancelled') {
                DB::transaction(function () use ($sale) {
                    foreach ($sale->items as $item) {
                        $item->product->increment('stock', $item->quantity);

                        StockMovement::create([
                            'product_id' => $item->product_id,
                            'sale_id'    => $sale->id,
                            'quantity'   => $item->quantity, // positivo = devuelve
                            'type'       => 'adjustment',
                            'notes'      => "Cancelación venta #{$sale->id}",
                        ]);
                    }

                    $sale->update(['status' => 'cancelled']);
                });
            } else {
                $sale->update(['status' => $request->status]);
            }

            return response()->json([
                'status'  => 'success',
                'message' => 'Venta actualizada correctamente.',
                'data'    => $sale->load(['customer', 'items.product']),
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error actualizando venta: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo actualizar la venta.',
            ], 500);
        }
    }

    // DELETE /api/sales/{sale}
    public function destroy(Sale $sale)
    {
        // Las ventas nunca se borran, solo se cancelan
        return response()->json([
            'status'  => 'error',
            'message' => 'Las ventas no se eliminan. Usa el status "cancelled".',
        ], 422);
    }
}