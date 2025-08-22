<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\OrderDetail;
use App\Models\Product;
use App\Models\ProductSale;
use App\Models\ProductStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ProductController extends Controller
{
    public function index()
{
    $products = Product::join('categories', 'products.category_id', '=', 'categories.id')
        ->leftJoin('productsales', 'products.id', '=', 'productsales.product_id')
        ->leftJoin('productstores', 'products.id', '=', 'productstores.product_id')
        ->select(
            'products.id',
            'products.name',
            'products.description',
            'products.slug',
            'products.category_id',
            'categories.name as category_name',
            'products.image',
            'products.price',
            'products.quantity',
            'products.created_at',
            'products.created_by',
            'products.updated_at',
            'products.updated_by',
            'productsales.pricesale',
            'productstores.priceroot'
        )
        ->get();

    // Thêm URL đầy đủ cho hình ảnh
    foreach ($products as $product) {
        if ($product->image) {
            $product->image = url('images/product/' . $product->image);
        }
    }

    return response()->json([
        'status' => true,
        'message' => 'Tải dữ liệu sản phẩm thành công',
        'products' => $products
    ]);
}

    public function store(Request $request)
    {
        $product = new Product();
        $product->name = $request->name;
        $product->description = $request->description;
        $product->slug = $request->slug;
        $product->category_id = $request->category_id;
        $product->price = $request->price;
        $product->quantity = $request->quantity ?? 0;
        $product->created_by = 1;
        $product->created_at = now();



        // Xử lý upload hình ảnh
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = date('YmdHis') . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('images/product'), $imageName);
            $product->image = $imageName;
        }

        $product->save();

        // Thêm dữ liệu vào bảng 'productstore'
         $productStore = new ProductStore();
         $productStore->product_id = $product->id;
         $productStore->priceroot = $request->priceroot;
        //  $productStore->quantity = $request->quantity;
         $productStore->dateimport = now();
         $productStore->created_by = 1;
         $productStore->save();

         // Thêm dữ liệu vào bảng 'productsale'
         $productSale = new ProductSale();
         $productSale->product_id = $product->id;
         $productSale->pricesale = 0; // Giá sale mặc định
         $productSale->created_by = 1;
         $productSale->save();

        return response()->json([
            'status' => true,
            'message' => 'Thêm sản phẩm thành công',
            'product' => $product
        ]);
    }

    public function indexFrontend()
    {
        $products = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->orderBy('products.created_at', 'DESC')
            ->select(
                'products.id',
                'products.name',
                'products.description',
                'products.slug',
                'products.category_id',
                'categories.name as category_name',
                'products.image',
                'products.price',
                'products.quantity',
                'products.created_at',
                'products.created_by',
                'products.updated_at',
                'products.updated_by'
            )
            ->get();

        // Thêm URL đầy đủ cho hình ảnh
        foreach ($products as $product) {
            if ($product->image) {
                $product->image = url('images/product/' . $product->image);
            }
        }

        return response()->json([
            'status' => true,
            'message' => 'Tải dữ liệu sản phẩm thành công',
            'products' => $products
        ]);
    }

    public function update(Request $request, $id)
    {
        $product = Product::find($id);

        if ($product == null) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy sản phẩm',
                'product' => null
            ]);
        }

        $product->name = $request->name ?? $product->name;
        $product->description = $request->description ?? $product->description;
        $product->slug = $request->slug ?? $product->slug;
        $product->category_id = $request->category_id ?? $product->category_id;
        $product->price = $request->price ?? $product->price;
        $product->quantity = $request->quantity ?? $product->quantity;
        $product->updated_by = 1;
        $product->updated_at = now();

        // Xử lý upload hình ảnh
        if ($request->hasFile('image')) {
            // Xóa hình ảnh cũ nếu tồn tại
            if ($product->image && file_exists(public_path('images/product/' . $product->image))) {
                unlink(public_path('images/product/' . $product->image));
            }
            $image = $request->file('image');
            $imageName = date('YmdHis') . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('images/product'), $imageName);
            $product->image = $imageName;
        }

        $product->save();

        return response()->json([
            'status' => true,
            'message' => 'Cập nhật sản phẩm thành công',
            'product' => $product
        ]);
    }

    public function show($id)
{
    $today = Carbon::now()->format('Y-m-d H:i:s');

    $product = Product::join('categories', 'products.category_id', '=', 'categories.id')
        ->leftJoin('productsales', function ($join) use ($today) {
            $join->on('products.id', '=', 'productsales.product_id')
                 ->where('productsales.datebegin', '<=', $today)
                 ->where('productsales.dateend', '>=', $today);
        })
        ->select(
            'products.id',
            'products.name',
            'products.description',
            'products.slug',
            'products.category_id',
            'categories.name as category_name',
            'products.image',
            'products.price',
            'products.quantity',
            'products.created_at',
            'products.created_by',
            'products.updated_at',
            'products.updated_by',
            'productsales.pricesale'
        )
        ->where('products.id', $id)
        ->first();

    if (!$product) {
        return response()->json([
            'status' => false,
            'message' => 'Không tìm thấy sản phẩm'
        ]);
    }

    // Thêm URL đầy đủ cho hình ảnh
    if ($product->image) {
        $product->image = url('images/product/' . $product->image);
    }

    // Debug giá trị để kiểm tra
    Log::info('Product fetched:', [
        'id' => $product->id,
        'price' => $product->price,
        'pricesale' => $product->pricesale
    ]);

    return response()->json([
        'status' => true,
        'message' => 'Tải dữ liệu sản phẩm thành công',
        'product' => $product
    ]);
}

    public function destroy($id)
{
    $product = Product::find($id);

    if (!$product) {
        return response()->json([
            'status' => false,
            'message' => 'Không tìm thấy sản phẩm',
        ]);
    }

    // Xóa hình ảnh nếu tồn tại
    if ($product->image && file_exists(public_path('images/product/' . $product->image))) {
        unlink(public_path('images/product/' . $product->image));
    }

    $product->delete();

    return response()->json([
        'status' => true,
        'message' => 'Đã xóa sản phẩm',
    ]);
}

    function getListCategoryId($category_id)
    {
        $list = [];
        array_push($list, $category_id);
        $list_cat1 = Category::where('parent_id', '=', $category_id)->get();
        if (count($list_cat1) > 0) {
            foreach ($list_cat1 as $row_cat1) {
                array_push($list, $row_cat1->id);
                $list_cat2 = Category::where('parent_id', '=', $row_cat1->id)->get();
                if (count($list_cat2) > 0) {
                    foreach ($list_cat2 as $row_cat2) {
                        array_push($list, $row_cat2->id);
                    }
                }
            }
        }
        return $list;
    }

    public function filterProducts(Request $request)
    {
        $query = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->select(
                'products.id',
                'products.name',
                'products.description',
                'products.slug',
                'products.category_id',
                'categories.name as category_name',
                'products.image',
                'products.price',
                'products.quantity',
                'products.created_at',
                'products.created_by',
                'products.updated_at',
                'products.updated_by'
            );

        if ($request->has('category_id') && !empty($request->category_id)) {
            $categoryIds = explode(',', $request->category_id);
            $query->whereIn('products.category_id', $categoryIds);
        }

        if ($request->has('min_price') && $request->has('max_price')) {
            $query->whereBetween('products.price', [$request->min_price, $request->max_price]);
        }

        if ($request->has('sort_by')) {
            $sortBy = $request->input('sort_by');
            $order = $request->input('order', 'asc');
            $query->orderBy("products.$sortBy", $order);
        } else {
            $query->orderBy('products.created_at', 'desc');
        }

        $products = $query->get();

        // Thêm URL đầy đủ cho hình ảnh
        foreach ($products as $product) {
            if ($product->image) {
                $product->image = url('images/product/' . $product->image);
            }
        }

        return response()->json([
            'status' => true,
            'message' => 'Lọc sản phẩm thành công',
            'products' => $products
        ]);
    }

    public function getProductsByCategory(Request $request, $categoryId)
    {
        $products = Product::join('categories', 'products.category_id', '=', 'categories.id')
            ->select(
                'products.id',
                'products.name',
                'products.description',
                'products.slug',
                'products.category_id',
                'categories.name as category_name',
                'products.image',
                'products.price',
                'products.quantity',
                'products.created_at',
                'products.created_by',
                'products.updated_at',
                'products.updated_by'
            )
            ->where('products.category_id', $categoryId)
            ->get();

        // Thêm URL đầy đủ cho hình ảnh
        foreach ($products as $product) {
            if ($product->image) {
                $product->image = url('images/product/' . $product->image);
            }
        }

        return response()->json([
            'status' => true,
            'message' => 'Tải dữ liệu sản phẩm theo danh mục thành công',
            'products' => $products
        ]);
    }


    public function product_new($limit)
    {
        try {
            // Kiểm tra $limit
            if (!is_numeric($limit) || $limit <= 0) {
                Log::warning("Invalid limit value: $limit");
                return response()->json([
                    'status' => false,
                    'message' => 'Giới hạn không hợp lệ',
                ], 400);
            }

            Log::info("API product_new called with limit: $limit");

            // Truy vấn chính
            $products = Product::leftJoin('productsales', function($join) {
                    $today = Carbon::now()->format('Y-m-d H:i:s');
                    $join->on('products.id', '=', 'productsales.product_id')
                        ->where([
                            ['productsales.datebegin', '<=', $today],
                            ['productsales.dateend', '>=', $today]
                        ]);
                })
                ->orderBy('products.created_at', 'DESC')
                ->select(
                    'products.id',
                    'products.name',
                    'products.description',
                    'products.category_id',
                    'products.image',
                    'products.price',
                    'productsales.pricesale',
                    // 'products.price as original_price',
                    // DB::raw('IFNULL(productsales.pricesale, products.price) as price'),
                    'products.quantity',
                    'products.created_at',
                    'products.created_by',
                    'products.updated_at',
                    'products.updated_by'
                )
                ->limit($limit)
                ->get();

            Log::info("Products fetched: ", ['count' => $products->count()]);

            // Cập nhật URL ảnh
            foreach ($products as $product) {
                if ($product->image) {
                    $product->image = url('images/product/' . $product->image);
                }
            }

            return response()->json([
                'status' => true,
                'message' => 'Danh sách sản phẩm mới',
                'products' => $products
            ]);
        } catch (\Exception $e) {
            Log::error("Error in product_new: " . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'status' => false,
                'message' => 'Lỗi server khi lấy sản phẩm mới',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function product_sale($limit)
{
    // Kiểm tra $limit
    if (!is_numeric($limit) || $limit <= 0) {
        Log::warning("Invalid limit value: $limit");
        return response()->json([
            'status' => false,
            'message' => 'Giới hạn không hợp lệ'
        ], 400);
    }

    $today = Carbon::now()->format('Y-m-d H:i:s');

    $products = Product::join('productsales', function($join) use ($today) {
            $join->on('products.id', '=', 'productsales.product_id')
                ->where([
                    ['productsales.datebegin', '<=', $today],
                    ['productsales.dateend', '>=', $today]
                ]);
        })
        // ->orderBy('productsales.pricesale', 'DESC')
        ->select(
            'products.id',
            'products.name',
            'products.description',
            'products.category_id',
            'products.image',
            'products.price',
            'products.quantity',
            'products.created_at',
            'products.created_by',
            'products.updated_at',
            'products.updated_by',
            'productsales.pricesale',
            'productsales.datebegin',
            'productsales.dateend'
        )
        ->limit($limit)
        ->get();

    // Thêm URL đầy đủ cho hình ảnh
    foreach ($products as $product) {
        if ($product->image) {
            $product->image = url('images/product/' . $product->image);
        }
    }

    // Debug dữ liệu
    Log::info('Sale products fetched:', [
        'count' => $products->count(),
        'products' => $products->toArray()
    ]);

    return response()->json([
        'status' => true,
        'message' => 'Danh sách sản phẩm khuyến mãi',
        'products' => $products
    ]);
}




   public function product_bestseller($limit, $page = 1)
{
    try {
        if (!is_numeric($limit) || $limit <= 0 || !is_numeric($page) || $page <= 0) {
            Log::warning("Invalid parameters: limit=$limit, page=$page");
            return response()->json([
                'status' => false,
                'message' => 'Tham số không hợp lệ',
            ], 400);
        }

        Log::info("API product_bestseller called with limit: $limit, page: $page");

        $total = Product::count();
        $offset = ($page - 1) * $limit;

        $suborderdetail = OrderDetail::select('product_id', DB::raw('SUM(quantity) as sold_quantity'))
            ->groupBy('product_id');

        $products = Product::query()
            ->leftJoinSub($suborderdetail, 'orderdetail', function($join) {
                $join->on('products.id', '=', 'orderdetail.product_id');
            })
            ->orderBy('orderdetail.sold_quantity', 'DESC')
            ->orderBy('products.id', 'ASC')
            ->select(
                'products.id',
                'products.name',
                'products.description',
                'products.category_id',
                'products.image',
                'products.price as pricebuy',
                DB::raw('IFNULL(orderdetail.sold_quantity, 0) as sold_quantity'),
                'products.created_at',
                'products.created_by',
                'products.updated_at',
                'products.updated_by'
            )
            ->offset($offset)
            ->limit($limit)
            ->get();

        foreach ($products as $product) {
            if ($product->image) {
                $product->image = url('images/product/' . $product->image);
            }
        }

        Log::info("Bestseller products fetched: ", ['count' => $products->count(), 'total' => $total]);

        return response()->json([
            'status' => true,
            'message' => 'Danh sách sản phẩm bán chạy',
            'products' => $products,
            'total' => $total
        ]);
    } catch (\Exception $e) {
        Log::error("Error in product_bestseller: " . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
        return response()->json([
            'status' => false,
            'message' => 'Lỗi server khi lấy sản phẩm bán chạy',
            'error' => $e->getMessage()
        ], 500);
    }
}
}