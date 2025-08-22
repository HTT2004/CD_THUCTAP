<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\JWTException;
use Carbon\Carbon;

class UserController extends Controller
{
    // Đăng ký người dùng
    public function register(Request $request) {
        $validator = Validator::make($request->json()->all(), [
            'name' => 'required|string|max:1000',
            'email' => 'required|string|email|max:100|unique:users',
            'phone' => 'nullable|string|max:13',
            'address' => 'nullable|string|max:1000',
            'description' => 'nullable|string',
            'password' => 'required|string|min:6|confirmed',
            'roles' => 'required|in:admin,customer',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $user = User::create([
            'name' => $request->json()->get('name'),
            'email' => $request->json()->get('email'),
            'phone' => $request->json()->get('phone'),
            'address' => $request->json()->get('address'),
            'description' => $request->json()->get('description'),
            'password' => Hash::make($request->json()->get('password')),
            'roles' => $request->json()->get('roles'),
            'created_at' => Carbon::now(),
            'created_by' => 1,
        ]);

        $token = JWTAuth::fromUser($user);
        return response()->json(compact('user', 'token'), 201);
    }

    // Đăng nhập người dùng
    public function login(Request $request) {
        $credentials = $request->only('email', 'password');

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $user = JWTAuth::user();

        return response()->json([
            'token' => $token,
            'user' => $user,
            'role' => $user->roles,
        ], 200);
    }

    // Google Login
public function loginWithGoogle(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'name' => 'required|string',
        'phone' => 'nullable|string|max:13', //  thêm phone
        'address' => 'nullable|string|max:1000',
        'description' => 'nullable|string',
        'google_id' => 'required|string',
    ]);

    $user = User::where('email', $request->email)->first();

    if (!$user) {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            // 'password' => bcrypt(str()->random(10)), // random password
            'password' => bcrypt('nghia123'), // password mặc định
            'roles' => 'customer',
            'phone' =>  $request->phone ?? 'Chưa cập nhật', //  thêm phone
            'address' =>  $request->address ?? 'Chưa cập nhật', //  thêm address
            'description' =>  $request->description ?? 'Chưa cập nhật', //  thêm description
            'created_at' => now(),
            'created_by' => 1
        ]);

    }

    $token = JWTAuth::fromUser($user);

    return response()->json([
        'token' => $token,
        'user' => $user,
        'id' => $user->id
    ]);
}



    // Lấy thông tin người dùng đã xác thực
    public function getAuthenticatedUser() {
        try {
            if (!$user = JWTAuth::parseToken()->authenticate()) {
                return response()->json(['error' => 'User not found'], 404);
            }
        } catch (JWTException $e) {
            return response()->json(['error' => 'Token error: ' . $e->getMessage()], 500);
        }

        return response()->json(compact('user'), 200);
    }

    // Lấy danh sách người dùng
    public function index() {
        $users = User::where('status', '!=', 0)
            ->select('id', 'name', 'email', 'phone', 'address', 'description', 'roles', 'created_at')
            ->get();

        if ($users->isEmpty()) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy dữ liệu',
                'users' => null
            ]);
        }

        return response()->json([
            'status' => true,
            'message' => 'Tải dữ liệu thành công',
            'users' => $users
        ]);
    }

    // Lấy thông tin người dùng theo ID
    public function show($id) {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        return response()->json($user);
    }

    // Cập nhật thông tin người dùng
    public function update(Request $request, $id) {
        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $validator = Validator::make($request->json()->all(), [
            'name' => 'sometimes|string|max:1000',
            'email' => 'sometimes|string|email|max:100|unique:users,email,' . $id,
            'phone' => 'sometimes|string|max:13',
            'address' => 'sometimes|string|max:1000',
            'description' => 'sometimes|string',
            'roles' => 'sometimes|in:admin,customer',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $user->update($request->only('name', 'email', 'phone', 'address', 'description', 'roles'));

        return response()->json(['message' => 'User updated successfully', 'user' => $user]);
    }

    // Xóa người dùng
    public function destroy($id) {
        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }

    // Đổi mật khẩu người dùng
    public function changePassword(Request $request, $id) {
        $user = User::find($id);
        if (!$user) {
            return response()->json(['message' => 'Người dùng không tồn tại'], 404);
        }

        $validator = Validator::make($request->all(), [
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 400);
        }

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Mật khẩu hiện tại không chính xác'], 400);
        }

        $user->password = Hash::make($request->new_password);
        $user->save();

        return response()->json(['message' => 'Đổi mật khẩu thành công'], 200);
    }

    // Cập nhật mật khẩu
    public function updatePassword(Request $request, $id) {
        $request->validate([
            'password' => 'required|string|min:6'
        ]);

        $user = User::find($id);

        if ($user) {
            $user->password = bcrypt($request->password);
            $user->save();

            return response()->json([
                'status' => true,
                'message' => 'Cập nhật mật khẩu thành công',
                'user_id' => $user->id
            ]);
        } else {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy người dùng với ID này',
            ], 404);
        }
    }
}
