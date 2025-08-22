<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class BannerController extends Controller
{
    public function index()
    {
        try {
            $banners = Banner::select("id", "name", "image", "description", "created_at", "created_by", "updated_at", "updated_by")
                ->get()
                ->map(function ($banner) {
                    if ($banner->image) {
                        $banner->image = url('images/banner/' . $banner->image);
                    }
                    return $banner;
                });

            return response()->json([
                'status' => true,
                'message' => 'Tải dữ liệu thành công',
                'banners' => $banners
            ]);
        } catch (\Exception $e) {
            Log::error('Lỗi khi lấy danh sách banner: ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi server: ' . $e->getMessage(),
                'banners' => []
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            $banner = Banner::find($id);

            if (!$banner) {
                return response()->json([
                    'status' => false,
                    'message' => 'Không tìm thấy dữ liệu',
                    'banner' => null
                ], 404);
            }

            if ($banner->image) {
                $banner->image = url('images/banner/' . $banner->image);
            }

            return response()->json([
                'status' => true,
                'message' => 'Tải dữ liệu thành công',
                'banner' => $banner
            ]);
        } catch (\Exception $e) {
            Log::error('Lỗi khi lấy banner ID ' . $id . ': ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi server: ' . $e->getMessage(),
                'banner' => null
            ], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'required|string',
                'image' => 'required|image|mimes:jpg,png,webp,gif|max:2048',
            ]);

            $banner = new Banner();
            $banner->name = $request->name;
            $banner->description = $request->description;
            $banner->created_by = 1;
            $banner->created_at = now();

            if ($request->hasFile('image')) {
                $imageName = time() . '_' . uniqid() . '.' . $request->file('image')->extension();
                $request->file('image')->move(public_path('images/banner'), $imageName);
                $banner->image = $imageName;
            }

            $banner->save();

            if ($banner->image) {
                $banner->image = url('images/banner/' . $banner->image);
            }

            return response()->json([
                'status' => true,
                'message' => 'Thêm thành công',
                'banner' => $banner
            ], 201);
        } catch (\Exception $e) {
            Log::error('Lỗi khi thêm banner: ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi server: ' . $e->getMessage(),
                'banner' => null
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            $banner = Banner::findOrFail($id);

            $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'required|string',
                'image' => 'nullable|image|mimes:jpg,png,webp,gif|max:2048',
            ]);

            $banner->name = $request->name;
            $banner->description = $request->description;
            $banner->updated_by = 1;
            $banner->updated_at = now();

            if ($request->hasFile('image')) {
                if ($banner->image && file_exists(public_path('images/banner/' . $banner->image))) {
                    unlink(public_path('images/banner/' . $banner->image));
                }

                $imageName = time() . '_' . uniqid() . '.' . $request->file('image')->extension();
                $request->file('image')->move(public_path('images/banner'), $imageName);
                $banner->image = $imageName;
            }

            $banner->save();

            if ($banner->image) {
                $banner->image = url('images/banner/' . $banner->image);
            }

            return response()->json([
                'status' => true,
                'message' => 'Cập nhật thành công',
                'banner' => $banner
            ]);
        } catch (\Exception $e) {
            Log::error('Lỗi khi cập nhật banner ID ' . $id . ': ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi server: ' . $e->getMessage(),
                'banner' => null
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $banner = Banner::find($id);

            if (!$banner) {
                return response()->json([
                    'status' => false,
                    'message' => 'Không tìm thấy dữ liệu',
                    'banner' => null
                ], 404);
            }

            if ($banner->image && file_exists(public_path('images/banner/' . $banner->image))) {
                unlink(public_path('images/banner/' . $banner->image));
            }

            $banner->delete();

            return response()->json([
                'status' => true,
                'message' => 'Xóa thành công',
                'banner' => null
            ]);
        } catch (\Exception $e) {
            Log::error('Lỗi khi xóa banner ID ' . $id . ': ' . $e->getMessage());
            return response()->json([
                'status' => false,
                'message' => 'Lỗi server: ' . $e->getMessage(),
                'banner' => null
            ], 500);
        }
    }
}