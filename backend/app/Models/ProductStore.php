<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductStore extends Model
{
    use HasFactory;
    protected $fillable = [
        'product_id',
        'priceroot',
        'quantity',
        'dateimport',
        'created_at',
        'created_by',
        'updated_at',
        'updated_by',
    ];
    protected $table="productstores";
    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
}
