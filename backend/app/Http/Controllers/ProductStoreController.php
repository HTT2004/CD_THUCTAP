<?php
namespace App\Http\Controllers;

use App\Models\ProductStore;
use Carbon\Carbon;
use Illuminate\Http\Request;

class ProductStoreController extends Controller
{
    public function index()
    {
        try {
            $products = ProductStore::join('products', 'productstores.product_id', '=', 'products.id')
                ->select(
                    'productstores.id',
                    'productstores.product_id',
                    'productstores.priceroot',
                    'productstores.dateimport',
                    'productstores.created_at',
                    'productstores.created_by',
                    'productstores.updated_at',
                    'productstores.updated_by',
                    'products.name',
                    'products.quantity',
                    'products.image' // Lấy ảnh từ products
                )
                ->get();

            foreach ($products as $product) {
                if ($product->image) {
                    $product->image = url('images/product/' . $product->image);
                }
                 if ($product->dateimport) {
            $product->dateimport = Carbon::parse($product->dateimport)
                ->setTimezone('Asia/Ho_Chi_Minh')
                ->format('d/m/Y');
        }

            }

            return response()->json($products);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // public function trash()
    // {
    //     try {
    //         $products = ProductStore::onlyTrashed()
    //             ->join('products', 'productstore.product_id', '=', 'products.id')
    //             ->select(
    //                 'productstore.id',
    //                 'productstore.product_id',
    //                 'productstore.priceroot',
    //                 'productstore.quantity',
    //                 'productstore.dateimport',
    //                 'productstore.created_at',
    //                 'productstore.created_by',
    //                 'productstore.updated_at',
    //                 'productstore.updated_by',
    //                 'products.name',
    //                 'products.image as thumbnail'
    //             )
    //             ->get();

    //         foreach ($products as $product) {
    //             if ($product->thumbnail) {
    //                 $product->thumbnail = url('images/product/' . $product->thumbnail);
    //             }
    //         }

    //         return response()->json($products);
    //     } catch (\Exception $e) {
    //         return response()->json(['error' => $e->getMessage()], 500);
    //     }
    // }

    public function show($id)
    {
        try {
            $product = ProductStore::join('products', 'productstores.product_id', '=', 'products.id')
                ->select(
                    'productstores.id',
                    'productstores.product_id',
                    'productstores.priceroot',
                    'productstores.dateimport',
                    'productstores.created_at',
                    'productstores.created_by',
                    'productstores.updated_at',
                    'productstores.updated_by',
                    'products.name',
                    'products.quantity',
                    'products.image as thumbnail'
                )
                ->where('productstores.id', $id)
                ->firstOrFail();

            if ($product->thumbnail) {
                $product->thumbnail = url('images/product/' . $product->thumbnail);
            }

            return response()->json($product);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 404);
        }
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'product_id' => 'required|exists:products,id',
                'priceroot' => 'required|numeric|min:0',
                'dateimport' => 'required|date',
            ]);

            $product = ProductStore::create([
                'product_id' => $validated['product_id'],
                'priceroot' => $validated['priceroot'],
                'dateimport' => $validated['dateimport'],
                'created_by' => 1,
                'created_at' => now(),
            ]);

            return response()->json($product, 201);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $product = ProductStore::findOrFail($id);

            $validated = $request->validate([
                'priceroot' => 'required|numeric|min:0',
                'dateimport' => 'required|date',
            ]);

            $product->update([
                'priceroot' => $validated['priceroot'],
                'dateimport' => $validated['dateimport'],
                'updated_by' => 1,
                'updated_at' => now(),
            ]);

            return response()->json($product);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // public function status($id)
    // {
    //     try {
    //         $product = ProductStore::findOrFail($id);
    //         $product->status = !$product->status;
    //         $product->save();
    //         return response()->json($product);
    //     } catch (\Exception $e) {
    //         return response()->json(['error' => $e->getMessage()], 500);
    //     }
    // }

    public function delete($id)
    {
        try {
            $product = ProductStore::findOrFail($id);
            $product->status = 2;
            $product->save();
            $product->delete(); // Soft delete
            return response()->json([
                'status' => true,
                'message' => 'Đã chuyển sản phẩm vào thùng rác',
                'product' => $product,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }



    public function destroy($id)
    {
        $productStore = ProductStore::find($id);

        if (!$productStore) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy dữ liệu',
                'productStore' => null
            ], 404);
        }

        if ($productStore->delete()) {
            return response()->json([
                'status' => true,
                'message' => 'Xóa thành công',
                'productStore' => null
            ], 200);
        }

        return response()->json([
            'status' => false,
            'message' => 'Xóa thất bại',
            'productStore' => null
        ], 500);
    }
}
