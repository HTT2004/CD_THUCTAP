import React, { useEffect, useState } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import ProductSaleService from '../service/ProductSaleService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function ProductSale() {
    const [productsale, setProductsale] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Thêm state phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const result = await ProductSaleService.getList();
                // đảo ngược danh sách để sản phẩm mới lên đầu
                setProductsale(result.data.reverse());
            } catch (err) {
                console.error('Lỗi khi lấy danh sách product sale:', err);
                setError('Không thể tải danh sách sản phẩm giảm giá');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm(`Bạn có chắc muốn xóa sản phẩm giảm giá với ID: ${id}?`)) {
            try {
                await ProductSaleService.delete(id);
                const updated = productsale.filter(item => item.id !== id);
                setProductsale(updated);
                toast.success('Xóa sản phẩm giảm giá thành công!', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            } catch (err) {
                console.error('Lỗi khi xóa sản phẩm giảm giá:', err);
                toast.error(`Xóa không thành công: ${err.response?.data?.message || err.message}`, {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        }
    };

    // Tính toán phân trang
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = productsale.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(productsale.length / itemsPerPage);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    if (loading) return <div className="py-10 text-center">Đang tải...</div>;
    if (error) return <div className="py-10 text-center text-red-600">{error}</div>;

    return (
        <div className="container p-4 mx-auto">
            <ToastContainer />
            <h1 className="mb-4 text-2xl font-bold">Danh Sách Sản Phẩm Giảm Giá</h1>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border-collapse rounded-lg shadow-md">
                    <thead>
                        <tr className="text-gray-700 bg-gray-200">
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">STT</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">ID</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Tên sản phẩm</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Hình ảnh</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Giá Sale</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Ngày bắt đầu</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Ngày kết thúc</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentItems.length > 0 ? (
                            currentItems.map((item, index) => (
                                <tr key={item.id} className="transition duration-200 hover:bg-gray-100">
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{indexOfFirstItem + index + 1}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{item.id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{item.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">
                                        {item.image ? (
                                            <div className="h-20 overflow-hidden rounded w-36">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="object-cover h-20 w-15"
                                                />
                                            </div>
                                        ) : (
                                            <span className="text-gray-500">Không có ảnh</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{item.pricesale.toLocaleString()}đ</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{item.datebegin}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{item.dateend}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">
                                        <div className="flex justify-center space-x-4">
                                            <Link
                                                to={`/productsale/edit/${item.id}`}
                                                className="flex items-center px-4 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:ring-2 focus:ring-blue-400"
                                            >
                                                <FaEdit className="mr-1" /> Sửa
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="flex items-center px-4 py-2 text-white bg-red-500 rounded-lg hover:bg-red-600 focus:ring-2 focus:ring-red-400"
                                            >
                                                <FaTrash className="mr-1" /> Xóa
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="px-6 py-4 text-sm text-center text-gray-900 border-b">
                                    Không tìm thấy sản phẩm giảm giá
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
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
        </div>
    );
}

export default ProductSale;
