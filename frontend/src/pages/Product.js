import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductService from './../service/ProductService';
import CategoryService from './../service/CategoryService';

function Product() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [productsPerPage] = useState(6);
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [priceAlert, setPriceAlert] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOrder, setSortOrder] = useState('asc');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const productResult = await ProductService.getList();
                setProducts(productResult.products || []);
                setFilteredProducts(productResult.products || []);

                const categoriesResponse = await CategoryService.getList();
                setCategories([{ id: 'all', name: 'Tất cả danh mục' }, ...(categoriesResponse.categories || [])]);
            } catch (error) {
                console.error('Lỗi khi lấy dữ liệu:', error);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        let filtered = [...products];
    
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(product =>
                selectedCategory === String(product.category_id)
            );
        }
    
        if (
            minPrice !== '' &&
            maxPrice !== '' &&
            !isNaN(minPrice) &&
            !isNaN(maxPrice) &&
            parseFloat(minPrice) <= parseFloat(maxPrice)
        ) {
            filtered = filtered.filter(product =>
                product.price >= parseFloat(minPrice) && product.price <= parseFloat(maxPrice)
            );
        }
    
        if (searchTerm.trim() !== '') {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
    
        filtered.sort((a, b) => {
            if (sortOrder === 'asc') return a.price - b.price;
            if (sortOrder === 'desc') return b.price - a.price;
            return 0;
        });
    
        setFilteredProducts(filtered);
    }, [products, selectedCategory, minPrice, maxPrice, searchTerm, sortOrder]);

    const indexOfLastProduct = currentPage * productsPerPage;
    const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

    const handleProductClick = (id) => {
        navigate(`/product/${id}`);
    };

    const handleCategoryChange = (e) => {
        const value = e.target.value;
        setSelectedCategory(value);
        setCurrentPage(1);
    };

    const handlePriceChange = (e) => {
        const { name, value } = e.target;
        if (name === 'minPrice') {
            setMinPrice(value !== '' ? parseFloat(value) : '');
            if (value !== '' && parseFloat(value) > maxPrice) {
                setPriceAlert('Giá tối thiểu không thể lớn hơn giá tối đa!');
            } else {
                setPriceAlert('');
            }
        } else if (name === 'maxPrice') {
            setMaxPrice(value !== '' ? parseFloat(value) : '');
            if (value !== '' && parseFloat(value) < minPrice) {
                setPriceAlert('Giá tối đa không thể nhỏ hơn giá tối thiểu!');
            } else {
                setPriceAlert('');
            }
        }
        setCurrentPage(1);
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    };

    const handleSortChange = (e) => {
        setSortOrder(e.target.value);
        setCurrentPage(1);
    };

    const prevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const nextPage = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    const formatPrice = (price) => {
        return price.toLocaleString('vi-VN');
    };

    return (
        <div>
            {/* Search bar moved to the top and centered */}
            <div className="flex justify-center px-4 py-6">
                <div className="w-full max-w-2xl">
                    <h3 className="mb-4 text-2xl font-bold text-blue-700 text-center">Tìm kiếm</h3>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="Tìm theo tên sản phẩm"
                        className="w-full p-3 mb-2 transition-all duration-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            <div className="flex px-4 py-6 mx-40">
                <div className="w-1/5 p-6 mr-4 bg-white shadow-sm rounded-xl">
                    <h3 className="mb-4 text-2xl font-bold text-blue-700">Danh mục</h3>
                    {categories.map((category) => (
                        <div key={category.id} className="mb-3">
                            <label className="flex items-center p-1 text-gray-800 transition-colors duration-200 rounded-md hover:bg-blue-50">
                                <input
                                    type="radio"
                                    value={category.id}
                                    checked={selectedCategory === String(category.id)}
                                    onChange={handleCategoryChange}
                                    className="w-5 h-5 mr-3 accent-blue-600"
                                />
                                <span className="text-lg">{category.name}</span>
                            </label>
                        </div>
                    ))}

                    <h3 className="mt-6 mb-4 text-2xl font-bold text-blue-700">Khoảng giá</h3>
                    <input
                        type="number"
                        name="minPrice"
                        value={minPrice}
                        onChange={handlePriceChange}
                        placeholder="Giá tối thiểu"
                        className="w-full p-3 mb-2 transition-all duration-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="number"
                        name="maxPrice"
                        value={maxPrice}
                        onChange={handlePriceChange}
                        placeholder="Giá tối đa"
                        className="w-full p-3 mb-2 transition-all duration-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {priceAlert && <p className="mt-1 text-sm text-red-500">{priceAlert}</p>}

                    <h3 className="mt-6 mb-4 text-2xl font-bold text-blue-700">Sắp xếp</h3>
                    <select
                        value={sortOrder}
                        onChange={handleSortChange}
                        className="w-full p-2 mb-2 border rounded"
                    >
                        <option value="asc">Giá từ thấp đến cao</option>
                        <option value="desc">Giá từ cao đến thấp</option>
                    </select>
                </div>

                <div className="w-3/4">
                    <section id="latest-products">
                        <div className="flex flex-wrap -mx-2">
                            {currentProducts.length > 0 ? (
                                currentProducts.map((product) => (
                                    <div key={product.id} className="w-full px-3 mb-10 md:w-1/2 lg:w-1/3">
                                        <div className="relative flex flex-col h-full transition-all duration-300 bg-white shadow-md p-[20px] rounded-xl hover:shadow-2xl hover:-translate-y-2 group">
                                            <div className="w-full h-[295px] overflow-hidden mx-auto mb-4 rounded-lg border border-gray-200 group-hover:border-blue-300 transition-colors duration-200">
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="object-cover ml-[5px] w-[220px] h-[290px] transition-transform duration-300 ease-in-out group-hover:scale-110"
                                                />
                                            </div>

                                            <div className="flex flex-col flex-grow px-4 py-3 transition-shadow duration-200 rounded-b-lg shadow-sm bg-gray-50 group-hover:shadow-md">
                                                <h3 className="text-lg font-semibold text-gray-900 truncate transition-colors duration-200 group-hover:text-blue-600">
                                                    {product.name}
                                                </h3>
                                                <div className="flex items-baseline gap-1 mt-2">
                                                    <span className="text-xl font-extrabold text-red-700 transition-colors duration-200 group-hover:text-red-800">
                                                        {formatPrice(product.price)}
                                                    </span>
                                                    <span className="text-lg font-bold text-red-700 group-hover:text-red-800">₫</span>
                                                </div>
                                            </div>

                                            <div className="absolute inset-0 flex items-center justify-center p-6 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/30 to-transparent rounded-xl group-hover:opacity-100">
                                                <button
                                                    onClick={() => handleProductClick(product.id)}
                                                    className="flex items-center px-6 py-3 text-base font-semibold text-white transition-all duration-300 transform rounded-lg bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 group-hover:scale-105"
                                                >
                                                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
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
                    </section>

                    <div className="flex items-center justify-center mt-6 space-x-2">
                        <button
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'}`}
                        >
                            Đầu
                        </button>
                        <button
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'}`}
                        >
                            Trang trước
                        </button>
                        <span className="self-center font-semibold text-gray-700">Trang {currentPage} trên {totalPages}</span>
                        <button
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'}`}
                        >
                            Trang sau
                        </button>
                        <button
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 font-semibold text-white rounded-lg transition-all duration-200 ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 hover:shadow-md'}`}
                        >
                            Cuối
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Product;