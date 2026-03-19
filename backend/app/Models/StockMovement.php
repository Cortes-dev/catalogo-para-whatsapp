<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StockMovement extends Model
{

public $timestamps = false;
const CREATE_AT = 'created_at';

    protected $fillable = [
        'product_id',
        'sale_id',
        'quantity',
        'type',
        'notes',
    ];

    protected $casts = [
        'quantity' => 'integer',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function sale()
    {
        return $this->belongsTo(Sale::class);
    }
}
