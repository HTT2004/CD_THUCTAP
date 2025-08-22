<?php
use App\Http\Controllers\EmailController;
use App\Http\Controllers\BannerController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderDetailController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductSaleController;
use App\Http\Controllers\ProductStoreController;
use App\Http\Controllers\ReportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Socialite\Facades\Socialite;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
//Quản lý thành viên
Route::prefix("user")->group(function() {
    // Route cho login và đăng ký
    Route::controller(UserController::class)->group(function () {
        Route::post("/login", [UserController::class, "login"]); // Đăng nhập người dùng
        Route::post("/register", [UserController::class, "register"]); // Đăng ký người dùng
        Route::post('/google-login', [UserController::class, 'loginWithGoogle']);// gg

    });

    // Routes yêu cầu admin hoặc quyền cao hơn
    Route::middleware('auth:api')->group(function () {
        // Lấy thông tin người dùng đang đăng nhập
        Route::get('profile', [UserController::class, 'getUserProfile']);

        // Cập nhật thông tin người dùng
        Route::put('profile/{id}', [UserController::class, 'update']);

        // Đổi mật khẩu
        Route::put('change-password/{id}', [UserController::class, 'changePassword']);

        // Logout
        Route::post("/logout", [UserController::class, "logout"]);
    });

    // Các route CRUD khác cho admin
    Route::get("/", [UserController::class, "index"]); // Lấy danh sách tất cả người dùng
    Route::get("/show/{id}", [UserController::class, "show"]); // Lấy thông tin người dùng theo ID
    Route::put('update/{id}', [UserController::class, 'update']);
    Route::delete("/destroy/{id}", [UserController::class, "destroy"]);

    // // Các hành động cho admin
    // Route::post("admin/login", [UserController::class, "login_admin"]); // Login cho admin
    // Route::get("admin/forget", [UserController::class, "getforget"]); // Quên mật khẩu admin
    // Route::post("admin/forget", [UserController::class, "postforget"]); // Thực hiện reset mật khẩu admin

    // // Các route khác
    // Route::get("/status/{id}", [UserController::class, "status"]); // Lấy trạng thái người dùng
    // Route::delete("/destroy/{id}", [UserController::class, "destroy"]); // Xóa người dùng vĩnh viễn
    // Route::put('/update-password/{id}', [UserController::class, 'updatePassword']); // Cập nhật mật khẩu người dùng
});

//Gửi mail

Route::post('user/send-welcome-email', [EmailController::class, 'sendWelcomeEmail']);

//Quản lý danh mục
Route::prefix("category")->group(function() {
    Route::get("/", [CategoryController::class, "index"]);
    Route::get("/show/{id}", [CategoryController::class, "show"]);
    Route::post("/store", [CategoryController::class, "store"]);
    Route::post("/update/{id}", [CategoryController::class, "update"]);
    Route::delete("/destroy/{id}", [CategoryController::class, "destroy"]);
});

//Quản lý sản phẩm
Route::prefix("product")->group(function() {
    Route::get("/", [ProductController::class, "index"]);
    Route::get("/show/{id}", [ProductController::class, "show"]);
    Route::post("/store", [ProductController::class, "store"]);
    Route::post("/update/{id}", [ProductController::class, "update"]);
    Route::delete("/destroy/{id}", [ProductController::class, "destroy"]);
    Route::get("/indexpro", [ProductController::class, "indexFrontend"]);
     // Lọc sản phẩm theo các điều kiện (category, giá, sắp xếp, ...)
     Route::get('/filter', [ProductController::class, 'filterProducts']);  // Lọc sản phẩm
     // Lấy sản phẩm theo danh mục
     Route::get('/category/{categoryId}', [ProductController::class, 'getProductsByCategory']);  // Lọc theo danh mục
     // Lấy sản phẩm mới nhất
     Route::get('/new/{limit}', [ProductController::class, 'product_new']);  // Lấy sản phẩm mới nhất với giới hạn
     // Lấy sản phẩm khuyến mãi
     Route::get('/sale/{limit}', [ProductController::class, 'product_sale']);  // Lấy sản phẩm khuyến mãi với giới hạn
    Route::get("/bestseller/{limit}", [ProductController::class, "product_bestseller"]);

});

//Quản lý banner
Route::prefix("banner")->group(function() {
    Route::get("/", [BannerController::class, "index"]);
    Route::get("/show/{id}", [BannerController::class, "show"]);
    Route::post("/store", [BannerController::class, "store"]);
    Route::post("/update/{id}", [BannerController::class, "update"]);
    Route::delete("/destroy/{id}", [BannerController::class, "destroy"]);
});

//Quản lý contact
Route::prefix("contact")->group(function() {
    Route::get("/", [ContactController::class, "index"]);
    Route::get("/show/{id}", [ContactController::class, "show"]);
    Route::post("/store", [ContactController::class, "store"]);
    Route::post("/update/{id}", [ContactController::class, "update"]);
    Route::delete("/destroy/{id}", [ContactController::class, "destroy"]);
});

//Quản lý nhập kho
Route::prefix("productstore")->group(function() {
    Route::get("/", [ProductStoreController::class, "index"]);
    Route::get("/show/{id}", [ProductStoreController::class, "show"]);
    Route::post("/store", [ProductStoreController::class, "store"]);
    Route::post("/update/{id}", [ProductStoreController::class, "update"]);
    Route::delete("/destroy/{id}", [ProductStoreController::class, "destroy"]);
});

//Quản lý sản phẩm khuyến mãi
Route::prefix("productsale")->group(function() {
    Route::get("/", [ProductSaleController::class, "index"]);
    Route::get("/show/{id}", [ProductSaleController::class, "show"]);
    Route::post("/store", [ProductSaleController::class, "store"]);
    Route::post("/update/{id}", [ProductSaleController::class, "update"]);
    Route::delete("/destroy/{id}", [ProductSaleController::class, "destroy"]);
    Route::post('/update-ps-status/{id}', [ProductSaleController::class, 'updatePsStatus']);
});

// Quản lý đơn hàng
Route::prefix("order")->group(function() {
    Route::get("/", [OrderController::class, "index"]);
    Route::get("/show/{id}", [OrderController::class, "show"]);
    Route::post("/store", [OrderController::class, "store"]);
    Route::put("/update/{id}", [OrderController::class, "update"]);
    Route::delete("/destroy/{id}", [OrderController::class, "destroy"]);
    Route::get('/user/{userId}', [OrderController::class, 'getOrdersByUserId']);
});

// Quản lý chi tiết đơn hàng
Route::prefix("orderdetail")->group(function() {
    Route::get("/order/{orderId}", [OrderDetailController::class, "index"]);
    Route::get("/show/{id}", [OrderDetailController::class, "show"]);
    Route::post("/store", [OrderDetailController::class, "store"]);
    Route::put("/update/{id}", [OrderDetailController::class, "update"]);
    Route::delete("/destroy/{id}", [OrderDetailController::class, "destroy"]);
});

// Quản lý giỏ hàng
Route::prefix('cart')->group(function () {
    Route::post('/', [CartController::class, 'store']);
    Route::get('/{user_id}', [CartController::class, 'showCart']);
    Route::put('/{id}', [CartController::class, 'update']);
    Route::delete('/{id}', [CartController::class, 'destroy']);
});