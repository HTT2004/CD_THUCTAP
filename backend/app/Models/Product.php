<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'slug',
        'category_id',
        'image',
        'price',
        'quantity',
        'created_by',
        'updated_by',
    ];


    protected $table='products';

    public function productStore()
    {
        return $this->hasOne(ProductStore::class, 'product_id');
    }
    public function productSale()
    {
        return $this->hasOne(ProductSale::class, 'product_id');
    }

}
