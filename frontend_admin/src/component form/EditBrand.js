import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BrandService from "../service/BrandService"; // Import đúng BrandService
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function EditBrand() {
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [initialName, setInitialName] = useState(""); // Lưu giá trị ban đầu để kiểm tra thay đổi
    const { id } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (id) {
            const fetchBrand = async () => {
                try {
                    const brand = await BrandService.getBrandById(id);
                    if (brand && brand.id) {
                        setName(brand.name);
                        setInitialName(brand.name);
                    } else {
                        toast.error("Không tìm thấy thương hiệu", {
                            className: "toast-error",
                        });
                    }
                } catch (error) {
                    console.error("Lỗi khi tải thương hiệu:", error);
                    toast.error("Có lỗi xảy ra khi tải thương hiệu", {
                        className: "toast-error",
                    });
                }
            };

            fetchBrand();
        }
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name) {
            toast.error("Tên thương hiệu không được để trống.", {
                className: "toast-error",
            });
            return;
        }

        try {
            setLoading(true);

            const brandData = {
                id: id,
                name: name,
            };

            await BrandService.updateBrand(id, brandData);

            toast.success("Cập nhật thương hiệu thành công", {
                className: "toast-success",
            });

            setTimeout(() => {
                navigate("/brand");
            }, 2000);
        } catch (error) {
            console.error("Lỗi khi cập nhật thương hiệu:", error.response || error);
            const errorMessage = error.response?.data?.message || "Có lỗi xảy ra khi cập nhật thương hiệu. Vui lòng thử lại.";
            toast.error(errorMessage, {
                className: "toast-error",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleExit = () => {
        if (name !== initialName) {
            if (window.confirm("Bạn có chắc chắn muốn thoát? Dữ liệu chưa lưu sẽ bị mất.")) {
                navigate("/brand");
            }
        } else {
            navigate("/brand");
        }
    };

    return (
        <div className="max-w-lg p-8 mx-auto bg-white rounded-lg shadow-lg">
            <h1 className="mb-6 text-2xl font-bold text-center text-indigo-600">Chỉnh Sửa Thương Hiệu</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">Tên Thương Hiệu</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={loading}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <button
                    type="submit"
                    className={`flex items-center justify-center w-full px-4 py-2 font-medium text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700 ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={loading}
                >
                    {loading ? "Đang Cập Nhật..." : "Cập Nhật"}
                </button>
            </form>
            <div className="flex justify-between mt-4">
                <button
                    onClick={handleExit}
                    disabled={loading}
                    className="w-full px-4 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-100"
                >
                    Thoát
                </button>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                closeOnClick
                pauseOnHover={false}
                draggable={false}
                style={{
                    marginTop: "30px", // Thêm khoảng cách thụt lùi cho tất cả toast
                }}
            />
        </div>
    );
}

export default EditBrand;