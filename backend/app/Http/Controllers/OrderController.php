<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\OrderDetail;
use App\Models\Cart;
use App\Models\ProductStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Mail\OrderConfirmationMail;
use Illuminate\Support\Facades\Mail;


class OrderController extends Controller
{
    // Lấy các sản phẩm trong giỏ hàng của người dùng
    public function getCartItems($userId)
    {
        return Cart::where('user_id', $userId)->get();
    }

    // Hiển thị danh sách đơn hàng
    public function index()
    {
        $orders = Order::all();

        if ($orders->isEmpty()) {
            return response()->json(['message' => 'Không có đơn hàng nào'], 200);
        }

        return response()->json($orders);
    }

    // Hiển thị chi tiết đơn hàng theo ID
    public function show($id)
    {
        $order = Order::findOrFail($id);
        return response()->json($order);
    }

    // Tạo đơn hàng mới
    public function store(Request $request)
    {
        // Validate dữ liệu đầu vào
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255',
            'address' => 'required|string|max:255',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        try {
            // Sử dụng transaction để đảm bảo tính toàn vẹn dữ liệu
            DB::beginTransaction();

            // Tạo đơn hàng mới
            $order = new Order();
            $order->user_id = $request->user_id;
            $order->name = $request->name;
            $order->phone = $request->phone;
            $order->email = $request->email;
            $order->address = $request->address;
            $order->status = 1; // Trạng thái "Đang xử lý"
            $order->save();

            // Lấy danh sách product_id từ items
            $productIds = collect($request->items)->pluck('product_id')->toArray();

            // Lặp qua các sản phẩm trong giỏ hàng
            foreach ($request->items as $item) {
                // Kiểm tra sản phẩm tồn SERIAL tại
                $product = Product::findOrFail($item['product_id']);

                // Tạo chi tiết đơn hàng
                $orderDetail = new OrderDetail();
                $orderDetail->order_id = $order->id;
                $orderDetail->product_id = $item['product_id'];
                $orderDetail->quantity = $item['quantity'];
                $orderDetail->status = 1; // Trạng thái "Đang chờ xử lý"
                $orderDetail->save();

                // Trừ số lượng sản phẩm trong kho
                $product->quantity -= $item['quantity'];
                $product->save();
            }

            // Xóa các mục trong giỏ hàng tương ứng với product_id
            Cart::where('user_id', $request->user_id)
                ->whereIn('product_id', $productIds)
                ->delete();

            // Commit transaction
            DB::commit();

            $order = Order::with('orderDetails.product')->find($order->id);
        // Gửi email xác nhận đơn hàng
    Mail::to($order->email)->send(new OrderConfirmationMail($order));

return response()->json([
    'status' => true,
    'message' => 'Đơn hàng đã được tạo thành công. Vui lòng kiểm tra email để xác nhận.',
    'order_id' => $order->id
], 201);


        } catch (\Exception $e) {
            // Rollback transaction nếu có lỗi
            DB::rollBack();
            Log::error('Lỗi khi tạo đơn hàng: ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi khi tạo đơn hàng: ' . $e->getMessage()
            ], 400);
        }
    }

    // Cập nhật thông tin đơn hàng
    public function update(Request $request, $order_id)
    {
        // Validate dữ liệu đầu vào
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'email' => 'required|email|max:255',
            'address' => 'required|string|max:255',
            'status' => 'required|integer|in:1,2,3', // 1: Đang xử lý, 2: Đang giao hàng, 3: Hoàn thành
        ]);

        try {
            DB::beginTransaction();

            // Kiểm tra đơn hàng tồn tại
            $order = Order::findOrFail($order_id);

            // Cập nhật thông tin đơn hàng
            $order->name = $request->name;
            $order->phone = $request->phone;
            $order->email = $request->email;
            $order->address = $request->address;
            $order->status = $request->status;
            $order->save();

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Đơn hàng đã được cập nhật thành công',
                'order_id' => $order->id
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json([
                'status' => false,
                'message' => 'Đơn hàng không tồn tại'
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi khi cập nhật đơn hàng: ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi khi cập nhật đơn hàng: ' . $e->getMessage()
            ], 500);
        }
    }

    // Xóa đơn hàng
    public function destroy($order_id)
    {
        try {
            DB::beginTransaction();

            // Kiểm tra đơn hàng tồn tại
            $order = Order::findOrFail($order_id);

            // Xóa tất cả chi tiết đơn hàng liên quan
            OrderDetail::where('order_id', $order_id)->delete();

            // Xóa đơn hàng
            $order->delete();

            DB::commit();

            return response()->json([
                'status' => true,
                'message' => 'Đơn hàng đã được xóa thành công'
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json([
                'status' => false,
                'message' => 'Đơn hàng không tồn tại'
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi khi xóa đơn hàng: ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi khi xóa đơn hàng: ' . $e->getMessage()
            ], 500);
        }
    }
    public function getOrdersByUserId(Request $request, $userId)
{
    try {
        // Kiểm tra user_id hợp lệ
        $request->merge(['user_id' => $userId]);
        $request->validate([
            'user_id' => 'required|exists:users,id',
        ]);

        // Lấy danh sách đơn hàng theo user_id
        $orders = Order::where('user_id', $userId)
            ->with(['orderDetails' => function ($query) {
                $query->select('order_id', 'product_id', 'quantity', 'created_at', 'status')
                      ->with(['product' => function ($query) {
                          $query->select('id', 'name as product_name', 'price');
                      }]);
            }])
            ->select('id', 'user_id', 'name', 'phone', 'email', 'address', 'created_at', 'status')
            ->get()
            ->map(function ($order) {
                return [
                    'id' => $order->id,
                    'user_id' => $order->user_id,
                    'name' => $order->name,
                    'phone' => $order->phone,
                    'email' => $order->email,
                    'address' => $order->address,
                    'created_at' => \Carbon\Carbon::parse($order->created_at)->setTimezone('Asia/Ho_Chi_Minh')->format('d/m/Y H:i:s'),
                    'status' => $order->status,
                    'order_details' => $order->orderDetails->map(function ($detail) {
                        return [
                            'product_id' => $detail->product_id,
                            'product_name' => $detail->product ? $detail->product->product_name : 'N/A',
                            'quantity' => $detail->quantity,
                            'price' => $detail->product ? $detail->product->price : 0,
                        ];
                    })->toArray(),
                ];
            });

        if ($orders->isEmpty()) {
            return response()->json([
                'status' => true,
                'message' => 'Không có đơn hàng nào cho người dùng này',
                'data' => []
            ], 200);
        }

        return response()->json([
            'status' => true,
            'data' => $orders
        ], 200);

    } catch (\Illuminate\Validation\ValidationException $e) {
        return response()->json([
            'status' => false,
            'message' => 'User ID không hợp lệ hoặc không tồn tại',
            'errors' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        Log::error('Lỗi khi lấy danh sách đơn hàng theo user_id: ' . $e->getMessage());
        return response()->json([
            'status' => false,
            'message' => 'Lỗi khi lấy danh sách đơn hàng: ' . $e->getMessage()
        ], 500);
    }
    }
}
