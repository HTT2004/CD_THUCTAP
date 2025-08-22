<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Cart;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class CartController extends Controller
{
    // Thêm sản phẩm vào giỏ hàng
    public function store(Request $request)
    {
        // Validate the incoming request data
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1'
        ]);

        // Kiểm tra xem sản phẩm đã tồn tại trong giỏ hàng chưa
        $cartItem = Cart::where('user_id', $request->user_id)
                        ->where('product_id', $request->product_id)
                        ->first();

        if ($cartItem) {
            // Nếu sản phẩm đã tồn tại, cập nhật số lượng
            $cartItem->quantity += $request->quantity;
            $cartItem->save();
        } else {
            // Nếu chưa, thêm sản phẩm mới vào giỏ hàng
            Cart::create([
                'user_id' => $request->user_id,
                'product_id' => $request->product_id,
                'quantity' => $request->quantity
            ]);
        }

        return response()->json([
            'status' => true,
            'message' => 'Sản phẩm đã được thêm vào giỏ hàng thành công.'
        ], 201);
    }

    // Hiển thị giỏ hàng của một người dùng
    public function showCart($user_id)
    {
        // Kiểm tra user_id hợp lệ
        if (!is_numeric($user_id) || $user_id <= 0) {
            return response()->json([
                'status' => false,
                'message' => 'ID người dùng không hợp lệ.'
            ], 400);
        }

        $today = Carbon::now()->format('Y-m-d H:i:s');

        // Sử dụng leftJoin để lấy thông tin sản phẩm, kho và khuyến mãi (nếu có)
        $cartItems = Cart::where('carts.user_id', $user_id)
            ->join('products', 'carts.product_id', '=', 'products.id')
            ->leftJoin('productstores', 'products.id', '=', 'productstores.product_id')
            ->leftJoin('productsales', function ($join) use ($today) {
                $join->on('products.id', '=', 'productsales.product_id')
                     ->where('productsales.datebegin', '<=', $today)
                     ->where('productsales.dateend', '>=', $today);
            })
            ->select(
                'carts.id',
                'carts.user_id',
                'carts.product_id',
                'carts.quantity',
                'products.name as product_name',
                'products.slug as product_slug',
                'products.image',
                'products.price',
                'productstores.priceroot',
                'productsales.pricesale'
            )
            ->get();

        if ($cartItems->isEmpty()) {
            return response()->json([
                'status' => false,
                'message' => 'Giỏ hàng trống.'
            ], 404);
        }

        // Xử lý URL hình ảnh và giá cuối cùng
        $cartItems->each(function ($item) use ($today) {
            // Thêm URL đầy đủ cho hình ảnh
            if ($item->image) {
                $item->image = url('images/product/' . $item->image);
            }

            // Xác định giá cuối cùng: ưu tiên pricesale nếu có, nếu không dùng price
            $item->final_price = $item->pricesale && Carbon::now()->between(
                Carbon::parse($item->datebegin),
                Carbon::parse($item->dateend)
            ) ? $item->pricesale : $item->price;
        });

        Log::info('Cart items fetched:', [
            'user_id' => $user_id,
            'count' => $cartItems->count(),
            'items' => $cartItems->toArray()
        ]);

        return response()->json([
            'status' => true,
            'cart' => $cartItems
        ], 200);
    }

    // Cập nhật số lượng sản phẩm trong giỏ hàng
    public function update(Request $request, $id)
{
    // Validate the incoming request data
    $request->validate([
        'quantity' => 'required|integer|min:1'
    ]);

    // Tìm sản phẩm trong giỏ hàng
    $cartItem = Cart::find($id);

    if (!$cartItem) {
        return response()->json([
            'status' => false,
            'message' => 'Sản phẩm không tồn tại trong giỏ hàng.'
        ], 404);
    }

    // Kiểm tra quantity trong Product (nếu có)
    $product = Product::findOrFail($cartItem->product_id);
    $newQuantity = $request->input('quantity');

    // Nếu Product có trường quantity (số lượng khả dụng), kiểm tra
    if (isset($product->quantity) && $newQuantity > $product->quantity) {
        return response()->json([
            'status' => false,
            'message' => "Số lượng sản phẩm vượt quá số lượng tồn kho",
            'available_quantity' => $product->quantity
        ], 422);
    }

    // Cập nhật số lượng trong Cart
    $cartItem->quantity = $newQuantity;
    $cartItem->save();

    return response()->json([
        'status' => true,
        'message' => 'Số lượng sản phẩm đã được cập nhật thành công.'
    ], 200);
}

    // Xóa sản phẩm khỏi giỏ hàng
    public function destroy($id)
    {
        // Tìm sản phẩm trong giỏ hàng
        $cartItem = Cart::find($id);

        if (!$cartItem) {
            return response()->json([
                'status' => false,
                'message' => 'Sản phẩm không tồn tại trong giỏ hàng.'
            ], 404);
        }

        // Xóa sản phẩm
        $cartItem->delete();

        return response()->json([
            'status' => true,
            'message' => 'Sản phẩm đã được xóa thành công.'
        ], 200);
    }
}
