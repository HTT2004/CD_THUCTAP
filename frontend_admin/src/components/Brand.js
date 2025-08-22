import React, { useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import { IoMdAddCircleOutline } from "react-icons/io";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BrandService from "../service/BrandService";

function Brand() {
    const [brands, setBrands] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const brandsPerPage = 7;

    useEffect(() => {
        const fetchBrands = async () => {
            setIsLoading(true);
            try {
                const result = await BrandService.getList();
                console.log("Fetched brands:", result);
                if (Array.isArray(result)) {
                    const sorted = result.sort((a, b) => a.id - b.id); // Sắp xếp ID
                    setBrands(sorted);
                } else {
                    console.warn("Invalid brand data:", result);
                    setBrands([]);
                    toast.error("Dữ liệu thương hiệu không hợp lệ. Vui lòng kiểm tra API.");
                }
            } catch (error) {
                setBrands([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBrands();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm(`Bạn có chắc chắn muốn xóa thương hiệu với ID: ${id}?`)) {
            try {
                await BrandService.deleteBrand(id);
                setBrands(brands.filter((brand) => brand.id !== id));
                toast.success(`Đã xóa thương hiệu với ID: ${id}`, {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: false,
                });
            } catch (error) {
                // Lỗi đã được xử lý trong BrandService
            }
        }
    };

    const indexOfLast = currentPage * brandsPerPage;
    const indexOfFirst = indexOfLast - brandsPerPage;
    const currentBrands = brands.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(brands.length / brandsPerPage);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    return (
        <div className="container p-4 mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h1 className="mb-4 text-2xl font-bold">Danh Sách Thương Hiệu</h1>
                <Link
                    to="/brand/add"
                    className="flex items-center gap-2 px-4 py-2 mb-4 text-white bg-blue-600 rounded-lg shadow hover:bg-blue-700"
                >
                    <IoMdAddCircleOutline size={20} />
                    Thêm thương hiệu
                </Link>
            </div>

            {isLoading ? (
                <div className="text-center">Đang tải thương hiệu...</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white rounded-lg shadow-md">
                        <thead>
                            <tr className="text-gray-700 bg-gray-200">
                                <th className="px-4 py-3 text-sm font-medium text-left border-b">STT</th>
                                <th className="px-4 py-3 text-sm font-medium text-left border-b">ID</th>
                                <th className="px-4 py-3 text-sm font-medium text-left border-b">Tên thương hiệu</th>
                                <th className="px-4 py-3 text-sm font-medium text-left border-b">Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentBrands.length > 0 ? (
                                currentBrands.map((brand, index) => (
                                    <tr key={brand.id} className="transition duration-200 hover:bg-gray-100">
                                        <td className="px-4 py-4 text-sm border-b">{indexOfFirst + index + 1}</td>
                                        <td className="px-4 py-4 text-sm border-b">{brand.id}</td>
                                        <td className="px-4 py-4 text-sm border-b">{brand.name}</td>
                                        <td className="px-4 py-4 text-sm border-b">
                                            <div className="flex justify-center space-x-4">
                                                <Link
                                                    to={`/brand/edit/${brand.id}`}
                                                    className="flex items-center justify-center px-4 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                                                >
                                                    <FaEdit className="mr-1" />
                                                    Sửa
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(brand.id)}
                                                    className="flex items-center justify-center px-4 py-2 text-white bg-red-500 rounded-lg hover:bg-red-600"
                                                >
                                                    <FaTrash className="mr-1" />
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-4 py-4 text-center text-gray-500">
                                        Không có thương hiệu nào
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="flex items-center justify-center mt-4 space-x-2">
                <button
                    onClick={() => handlePageChange(1)}
                    className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
                    disabled={currentPage === 1}
                >
                    Đầu
                </button>
                <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
                    disabled={currentPage === 1}
                >
                    Trước
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i}
                        onClick={() => handlePageChange(i + 1)}
                        className={`px-3 py-1 rounded ${
                            currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
                        }`}
                    >
                        {i + 1}
                    </button>
                ))}
                <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
                    disabled={currentPage === totalPages}
                >
                    Sau
                </button>
                <button
                    onClick={() => handlePageChange(totalPages)}
                    className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
                    disabled={currentPage === totalPages}
                >
                    Cuối
                </button>
            </div>

            <ToastContainer />
        </div>
    );
}

export default Brand;