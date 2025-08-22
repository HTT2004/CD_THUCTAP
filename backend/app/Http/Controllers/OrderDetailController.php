<?php

namespace App\Http\Controllers;

use App\Models\OrderDetail;
use App\Models\Product;
use App\Models\ProductStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderDetailController extends Controller
{
    public function index($orderId)
    {
        $orderDetails = OrderDetail::where('order_id', $orderId)
            ->with('product') // Eager load relationship với Product
            ->get()
            ->map(function ($detail) {
                return [
                    'id' => $detail->id,
                    'order_id' => $detail->order_id,
                    'product_id' => $detail->product_id,
                    'quantity' => $detail->quantity,
                    'price' => $detail->price,
                    'amount' => $detail->amount,
                    'status' => $detail->status,
                    'product' => $detail->product ? [
                        'id' => $detail->product->id,
                        'name' => $detail->product->name,
                        'price' => $detail->product->price,
                        'image' => $detail->product->image ? asset('/images/product/' . $detail->product->image) : null,
                    ] : null,
                ];
            });

        if ($orderDetails->isEmpty()) {
            return response()->json(['message' => 'Không có chi tiết đơn hàng'], 200);
        }

        return response()->json($orderDetails);
    }

    // Các phương thức khác giữ nguyên
    public function show($id)
    {
        $orderDetail = OrderDetail::findOrFail($id);
        return response()->json($orderDetail);
    }

    // public function store(Request $request)
    // {
    //     $request->validate([
    //         'order_id' => 'required|exists:orders,id',
    //         'product_id' => 'required|exists:products,id',
    //         'quantity' => 'required|integer|min:1',
    //         'status' => 'required|integer|in:0,1,2'
    //     ]);

    //     try {
    //         DB::beginTransaction();
    //         $productStore = ProductStore::where('product_id', $request->product_id)->first();
    //         if (!$productStore || $productStore->qty < $request->quantity) {
    //             return response()->json([
    //                 'status' => false,
    //                 'message' => 'Số lượng sản phẩm không đủ trong kho cho sản phẩm ID ' . $request->product_id
    //             ], 400);
    //         }

    //         $product = Product::findOrFail($request->product_id);
    //         $orderDetail = new OrderDetail();
    //         $orderDetail->order_id = $request->order_id;
    //         $orderDetail->product_id = $request->product_id;
    //         $orderDetail->quantity = $request->quantity;
    //         $orderDetail->price = $product->price;
    //         $orderDetail->amount = $product->price * $request->quantity;
    //         $orderDetail->status = $request->status;
    //         $orderDetail->save();

    //         $productStore->qty -= $request->quantity;
    //         $productStore->save();
    //         DB::commit();

    //         return response()->json([
    //             'status' => true,
    //             'message' => 'Chi tiết đơn hàng đã được tạo thành công',
    //             'order_detail' => $orderDetail
    //         ], 201);
    //     } catch (\Exception $e) {
    //         DB::rollBack();
    //         return response()->json([
    //             'status' => false,
    //             'message' => 'Lỗi khi tạo chi tiết đơn hàng: ' . $e->getMessage()
    //         ], 500);
    //     }
    // }

    // public function update(Request $request, $id)
    // {
    //     $request->validate([
    //         'quantity' => 'required|integer|min:1',
    //         'status' => 'required|integer|in:0,1,2',
    //         'discount' => 'nullable|numeric'
    //     ]);

    //     try {
    //         DB::beginTransaction();
    //         $orderDetail = OrderDetail::findOrFail($id);
    //         $productStore = ProductStore::where('product_id', $orderDetail->product_id)->first();
    //         $quantityDifference = $request->quantity - $orderDetail->quantity;
    //         if ($quantityDifference > 0 && (!$productStore || $productStore->qty < $quantityDifference)) {
    //             return response()->json([
    //                 'status' => false,
    //                 'message' => 'Số lượng sản phẩm không đủ trong kho.'
    //             ], 400);
    //         }

    //         $product = Product::findOrFail($orderDetail->product_id);
    //         $orderDetail->quantity = $request->quantity;
    //         $orderDetail->price = $product->price;
    //         $orderDetail->amount = ($product->price * $request->quantity) - ($request->discount ?? 0);
    //         $orderDetail->discount = $request->discount ?? $orderDetail->discount;
    //         $orderDetail->status = $request->status;
    //         $orderDetail->save();

    //         if ($productStore && $quantityDifference != 0) {
    //             $productStore->qty -= $quantityDifference;
    //             $productStore->save();
    //         }
    //         DB::commit();

    //         return response()->json([
    //             'status' => true,
    //             'message' => 'Chi tiết đơn hàng đã được cập nhật thành công.',
    //             'order_detail' => $orderDetail
    //         ], 200);
    //     } catch (\Exception $e) {
    //         DB::rollBack();
    //         return response()->json([
    //             'status' => false,
    //             'message' => 'Lỗi khi cập nhật chi tiết đơn hàng: ' . $e->getMessage()
    //         ], 500);
    //     }
    // }

    // public function destroy($id)
    // {
    //     try {
    //         DB::beginTransaction();
    //         $orderDetail = OrderDetail::findOrFail($id);
    //         $productStore = ProductStore::where('product_id', $orderDetail->product_id)->first();
    //         if ($productStore) {
    //             $productStore->qty += $orderDetail->quantity;
    //             $productStore->save();
    //         }
    //         $orderDetail->delete();
    //         DB::commit();

    //         return response()->json(['message' => 'Chi tiết đơn hàng đã được xóa thành công']);
    //     } catch (\Exception $e) {
    //         DB::rollBack();
    //         return response()->json([
    //             'status' => false,
    //             'message' => 'Lỗi khi xóa chi tiết đơn hàng: ' . $e->getMessage()
    //         ], 500);
    //     }
    // }
}
