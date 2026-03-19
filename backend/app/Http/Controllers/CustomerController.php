<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Http\Requests\StoreCustomerRequest;
use App\Http\Requests\UpdateCustomerRequest;
use Illuminate\Support\Facades\Log;

class CustomerController extends Controller
{
    // GET /api/customers
    public function index()
    {
        try {
            $customers = Customer::withCount('sales')->latest()->get();

            return response()->json([
                'status' => 'success',
                'data'   => $customers,
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error obteniendo clientes: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudieron obtener los clientes.',
            ], 500);
        }
    }

    // GET /api/customers/{customer}
    public function show(Customer $customer)
    {
        return response()->json([
            'status' => 'success',
            // Carga el historial de ventas del cliente
            'data'   => $customer->load(['sales.items.product']),
        ], 200);
    }

    // POST /api/customers
    public function store(StoreCustomerRequest $request)
    {
        try {
            $customer = Customer::create($request->validated());

            return response()->json([
                'status' => 'success',
                'data'   => $customer,
            ], 201);

        } catch (\Exception $e) {
            Log::error('Error creando cliente: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo crear el cliente.',
            ], 500);
        }
    }

    // PUT /api/customers/{customer}
    public function update(UpdateCustomerRequest $request, Customer $customer)
    {
        try {
            $customer->update($request->validated());

            return response()->json([
                'status'  => 'success',
                'message' => 'Cliente actualizado correctamente.',
                'data'    => $customer,
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error actualizando cliente: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo actualizar el cliente.',
            ], 500);
        }
    }

    // DELETE /api/customers/{customer}
    public function destroy(Customer $customer)
    {
        try {
            // Protección: no borrar si tiene ventas registradas
            if ($customer->sales()->exists()) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'No puedes eliminar un cliente con ventas registradas.',
                ], 422);
            }

            $customer->delete();

            return response()->json([
                'status'  => 'success',
                'message' => 'Cliente eliminado correctamente.',
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error eliminando cliente: ' . $e->getMessage());

            return response()->json([
                'status'  => 'error',
                'message' => 'No se pudo eliminar el cliente.',
            ], 500);
        }
    }
}