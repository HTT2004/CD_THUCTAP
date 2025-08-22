<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ProductSale;
use Carbon\Carbon;
class ProductSaleController extends Controller
{
    public function index()
{
    // Lấy danh sách sản phẩm có giảm giá, kèm thông tin từ bảng products
    $productSales = ProductSale::join('products', 'productsales.product_id', '=', 'products.id')
        ->select(
            'productsales.id',
            'productsales.product_id',
            'products.name',
            'products.image',
            'productsales.pricesale',
            'productsales.datebegin',
            'productsales.dateend',
            'productsales.created_at',
            'productsales.created_by',
            'productsales.updated_at',
            'productsales.updated_by'
        )
        ->get();

    // Duyệt qua từng sản phẩm
    foreach ($productSales as $ps) {
        // Nếu có ngày kết thúc (dateend) và ngày đó đã qua (hết hạn)
        if ($ps->dateend && Carbon::now()->gt(Carbon::parse($ps->dateend))) {
            // Cập nhật trong DB: reset thông tin giảm giá
            ProductSale::where('id', $ps->id)->update([
                'pricesale' => 0,
                'datebegin' => null,
                'dateend' => null,
                'updated_by' => 1, // giả định ID user admin
                'updated_at' => now()
            ]);

            // Đồng thời cập nhật lại trong danh sách trả về (để client nhận đúng)
            $ps->pricesale = 0;
            $ps->datebegin = null;
            $ps->dateend = null;
        }

        // Gán lại đường dẫn ảnh đầy đủ để client dùng được (ảnh gốc nằm trong thư mục public/images/product)
        if ($ps->image) {
            $ps->image = url('images/product/' . $ps->image);
        }
        // Định dạng  ngày/tháng/năm , giờ:phút:giây
        if ($ps->datebegin) {
            $ps->datebegin = Carbon::parse($ps->datebegin)->format('d/m/Y H:i:s');
        }

        if ($ps->dateend) {
            $ps->dateend = Carbon::parse($ps->dateend)->format('d/m/Y H:i:s');
         }
    }

    // Trả JSON danh sách về client
    return response()->json(['data' => $productSales], 200);
    }

    public function show($id)
    {
        $productSale = ProductSale::find($id);
        if ($productSale) {
            return response()->json(['data' => $productSale], 200);
        } else {
            return response()->json(['message' => 'Không tìm thấy dữ liệu'], 404);
        }
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'pricesale' => 'required|numeric|min:0',
            'datebegin' => 'required|date',
            'dateend' => 'required|date|after_or_equal:datebegin',
        ]);

        $productSale = ProductSale::find($id);

        if (!$productSale) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy dữ liệu',
                'productSale' => null
            ], 404);
        }

        $productSale->pricesale = $request->pricesale;
        $productSale->datebegin = $request->datebegin;
        $productSale->dateend = $request->dateend;
        $productSale->updated_by = 1;
        $productSale->updated_at = now();

        if ($productSale->save()) {
            return response()->json([
                'status' => true,
                'message' => 'Sửa thành công',
                'productSale' => $productSale
            ], 200);
        }

        return response()->json([
            'status' => false,
            'message' => 'Sửa thất bại',
            'productSale' => null
        ], 500);
    }

    // public function updatePsStatus(Request $request, $id)
    // {
    //     $productSale = ProductSale::find($id);

    //     if (!$productSale) {
    //         return response()->json([
    //             'status' => false,
    //             'message' => 'Không tìm thấy dữ liệu',
    //             'productSale' => null
    //         ], 404);
    //     }

    //     $productSale->pricesale = 0;
    //     $productSale->datebegin = null;
    //     $productSale->dateend = null;
    //     $productSale->updated_by = 1;
    //     $productSale->updated_at = now();

    //     if ($productSale->save()) {
    //         return response()->json([
    //             'status' => true,
    //             'message' => 'Đã xóa giảm giá thành công',
    //             'productSale' => $productSale
    //         ], 200);
    //     }

    //     return response()->json([
    //         'status' => false,
    //         'message' => 'Xóa thất bại',
    //         'productSale' => null
    //     ], 500);
    // }

    public function destroy($id)
    {
        $productSale = ProductSale::find($id);

        if (!$productSale) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy dữ liệu',
                'productSale' => null
            ], 404);
        }

        if ($productSale->delete()) {
            return response()->json([
                'status' => true,
                'message' => 'Xóa thành công',
                'productSale' => null
            ], 200);
        }

        return response()->json([
            'status' => false,
            'message' => 'Xóa thất bại',
            'productSale' => null
        ], 500);
    }
}