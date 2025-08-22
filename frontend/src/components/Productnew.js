import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductService from '../service/ProductService';

function ProductNew() {
    const [productNew, setProductNew] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const productsPerPage = 4; // 4 sản phẩm mỗi trang
    const navigate = useNavigate();

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const limit = 100;
                const result = await ProductService.product_new(limit);
                console.log('API response:', result);
                if (result && result.status && result.products) {
                    setProductNew(result.products);
                } else {
                    setError("Không tìm thấy sản phẩm mới.");
                }
            } catch (error) {
                setError("Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.");
                console.error("Error fetching new products:", error);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = productNew.slice(indexOfFirstProduct, indexOfLastProduct);
    const totalPages = Math.ceil(productNew.length / productsPerPage);

    const prevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const nextPage = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    const handleProductClick = (id) => {
        navigate(`/product/${id}`);
    };

    const formatPrice = (price) => {
        return price.toLocaleString('vi-VN');
    };

    return (
        <div>
            <div className="px-4 py-6 mx-auto max-w-7xl">
                <section id="latest-products">
                    <h2 className="inline-block mt-4 mb-5 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-red-400 drop-shadow-sm">
                         SẢN PHẨM MỚI NHẤT
                    </h2>

                    {loading && <p className="text-center text-gray-600">Đang tải...</p>}
                    {error && <p className="text-center text-red-500">{error}</p>}
                    {!loading && !error && (
                        <div className="flex flex-wrap -mx-2">
                            {currentProducts.length > 0 ? (
                                currentProducts.map((product) => (
                                    <div key={product.id} className="w-full px-2 mb-5 sm:w-1/2 lg:w-1/4">
                                        <div className="relative flex flex-col h-full transition-all duration-300 bg-white shadow-md p-[20px] rounded-xl hover:shadow-2xl hover:-translate-y-2 group">
                                            <div className=" w-full h-[295px] overflow-hidden mx-auto mb-4 rounded-lg border border-gray-200 group-hover:border-blue-300 transition-colors duration-200 flex justify-center items-center">
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="object-cover ml-[5px] w-[220px] h-[290px] transition-transform duration-300 ease-in-out group-hover:scale-110"
                                                />
                                            </div>
                                            <div className="flex flex-col flex-grow px-3 py-2 transition-shadow duration-200 rounded-b-lg shadow-sm bg-gray-50 group-hover:shadow-md">
                                                <h3 className="text-xl font-semibold text-gray-900 truncate transition-colors duration-200 group-hover:text-blue-600">
                                                    {product.name}
                                                </h3>
                                                <div className="flex items-baseline gap-1 mt-2">
                                                    <span className="text-lg font-extrabold text-red-700 transition-colors duration-200 group-hover:text-red-800">
                                                        {formatPrice(product.price)}
                                                    </span>
                                                    <span className="text-base font-bold text-red-700 group-hover:text-red-800">₫</span>
                                                </div>
                                            </div>
                                            <div className="absolute inset-0 flex items-center justify-center p-4 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/30 to-transparent rounded-xl group-hover:opacity-100">
                                                <button
                                                    onClick={() => handleProductClick(product.id)}
                                                    className="flex items-center px-4 py-2 text-sm font-semibold text-white transition-all duration-300 transform rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 group-hover:scale-105"
                                                >
                                                    <svg
                                                        className="w-5 h-5 mr-1"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                        />
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth="2"
                                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                        />
                                                    </svg>
                                                    Xem chi tiết
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="w-full text-lg text-center text-gray-600">Không có sản phẩm nào.</p>
                            )}
                        </div>
                    )}
                    <div className="flex items-center justify-center mt-6 space-x-2">
                        <button
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${
                                currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'
                            }`}
                        >
                            Đầu
                        </button>
                        <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${
                                currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'
                            }`}
                        >
                            Trang trước
                        </button>
                        <span className="self-center font-semibold text-gray-700">
                            Trang {currentPage} trên {totalPages}
                        </span>
                        <button
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${
                                currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'
                            }`}
                        >
                            Trang sau
                        </button>
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${
                                currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'
                            }`}
                        >
                            Cuối
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default ProductNew;