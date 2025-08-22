<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Tymon\JWTAuth\Contracts\JWTSubject; // Thêm dòng này

class User extends Authenticatable implements JWTSubject // Thêm implements JWTSubject
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Các thuộc tính được phép gán hàng loạt.
     */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'address',
        'description',
        'password',
        'roles',
        'created_by',
        'updated_by',
    ];

    /**
     * Ẩn các trường khi serialize (chuyển thành JSON).
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Ép kiểu cho các trường.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    /**
     * Định nghĩa phương thức getJWTIdentifier.
     * Đây là phương thức để lấy id người dùng trong JWT payload.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey(); // Trả về khóa chính của người dùng
    }

    /**
     * Định nghĩa phương thức getJWTCustomClaims.
     * Đây là phương thức để lấy các thông tin tùy chỉnh cho payload.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return []; // Bạn có thể trả về các thông tin tùy chỉnh nếu cần thiết
    }
}