import React, { useEffect, useState } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import ProductStoreService from '../service/ProductStoreService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function ProductStore() {
    const [productstore, setProductstore] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const result = await ProductStoreService.getList();
                // đảo ngược để sản phẩm mới hiện lên đầu tiên
                setProductstore(result.reverse());
            } catch (err) {
                console.error('Error fetching product store:', err);
                setError('Không thể tải danh sách sản phẩm');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm(`Bạn có chắc muốn xóa sản phẩm với ID: ${id}?`)) {
            try {
                await ProductStoreService.delete(id);
                setProductstore((prev) => prev.filter((item) => item.id !== id));
                toast.success('Xóa sản phẩm thành công!', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            } catch (err) {
                console.error('Error deleting product:', err);
                toast.error(`Xóa sản phẩm thất bại: ${err.response?.data?.message || err.message}`, {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        }
    };

    if (loading) return <div className="text-center">Đang tải...</div>;
    if (error) return <div className="text-center text-red-600">{error}</div>;

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = productstore.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(productstore.length / itemsPerPage);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    return (
        <div className="container p-4 mx-auto">
            <ToastContainer />
            <h1 className="mb-4 text-2xl font-bold">Danh Sách Sản Phẩm Kho</h1>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border-collapse rounded-lg shadow-md">
                    <thead>
                        <tr className="text-gray-700 bg-gray-200">
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">STT</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">ID</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Tên sản phẩm</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Hình ảnh</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Giá nhập</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Số lượng</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Ngày nhập</th>
                            <th className="px-6 py-3 text-sm font-medium text-left border-b">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentItems.length > 0 ? (
                            currentItems.map((product, index) => (
                                <tr key={product.id} className="transition duration-200 hover:bg-gray-100">
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{index + 1}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{product.id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{product.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">
                                        {product.image ? (
                                            <div className="h-20 overflow-hidden rounded w-36">
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="object-cover h-20 w-15 "
                                                />
                                            </div>
                                        ) : (
                                            <span className="text-gray-500">Không có ảnh</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{product.priceroot ? product.priceroot.toLocaleString() : '0'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">{product.quantity ?? '0'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">
                                        {product.dateimport}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900 border-b">
                                        <div className="flex justify-center space-x-4">
                                            <Link
                                                to={`/productstore/edit/${product.id}`}
                                                className="flex items-center justify-center px-4 py-2 text-white transition duration-200 bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            >
                                                <FaEdit className="mr-1" />
                                                Edit
                                            </Link>
                                            <button
                                                className="flex items-center justify-center px-4 py-2 text-white transition duration-200 bg-red-500 rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
                                                onClick={() => handleDelete(product.id)}
                                            >
                                                <FaTrash className="mr-1" />
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="8" className="px-6 py-4 text-sm text-center text-gray-900 border-b">
                                    Không tìm thấy sản phẩm
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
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

export default ProductStore;
