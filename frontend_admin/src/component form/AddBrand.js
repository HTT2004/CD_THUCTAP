import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BrandService from "../service/BrandService"; // Import đúng BrandService
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AddBrand() {
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            // Lấy danh sách thương hiệu để kiểm tra trùng lặp
            const existingBrands = await BrandService.getList();
            if (!Array.isArray(existingBrands)) {
                toast.error("Lỗi: Dữ liệu thương hiệu không hợp lệ. Vui lòng kiểm tra API.", {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: false,
                    draggable: false,
                });
                setIsLoading(false);
                return;
            }

            // Kiểm tra tên thương hiệu trùng lặp
            if (existingBrands.some((brand) => brand.name.toLowerCase() === name.toLowerCase())) {
                toast.error("Tên thương hiệu đã tồn tại!", {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: false,
                    draggable: false,
                });
                setIsLoading(false);
                return;
            }

            // Thêm thương hiệu mới
            const brandData = { name };
            const response = await BrandService.addBrand(brandData);

            if (response && response.id) {
                toast.success("Thêm thương hiệu thành công!", {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: false,
                    draggable: false,
                });
                setTimeout(() => {
                    navigate("/brand");
                }, 2000);
            } else {
                toast.error("Thêm thương hiệu thất bại!", {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: false,
                    draggable: false,
                });
            }
        } catch (error) {
            console.error("Lỗi khi thêm thương hiệu:", error);
            const errorMessage = error.response?.data?.message || error.message || "Có lỗi xảy ra. Vui lòng thử lại.";
            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: false,
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleExit = () => {
        if (name) {
            if (window.confirm("Bạn có chắc chắn muốn thoát? Dữ liệu chưa lưu sẽ bị mất.")) {
                navigate("/brand");
            }
        } else {
            navigate("/brand");
        }
    };

    return (
        <div className="max-w-lg p-8 mx-auto bg-white rounded-lg shadow-lg">
            <h1 className="mb-6 text-2xl font-bold text-center text-indigo-600">Thêm Thương Hiệu Mới</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">Tên Thương Hiệu</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={isLoading}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`flex items-center justify-center w-full px-4 py-2 font-medium text-white transition rounded-lg ${
                        isLoading ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"
                    }`}
                >
                    {isLoading ? "Đang xử lý..." : "Thêm Thương Hiệu"}
                </button>
            </form>
            <div className="flex justify-between mt-4">
                <button
                    onClick={handleExit}
                    disabled={isLoading}
                    className="w-full px-4 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-100"
                >
                    Thoát
                </button>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
        </div>
    );
}

export default AddBrand;