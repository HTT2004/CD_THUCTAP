import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductService from './../service/ProductService';
import OrderService from './../service/OrderService';
import UserService from './../service/UserService';
import { toast } from 'react-toastify';
import CategoryService from './../service/CategorySerice';

const Dashboard = () => {
  const [userCount, setUserCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [categoryCount, setCategoryCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [userResponse, productResponse, orderResponse, categoryResponse] = await Promise.all([
          UserService.getList(),
          ProductService.getList(),
          OrderService.getList(),
          CategoryService.getList()
        ]);

        // Kiểm tra và đếm số người dùng
        setUserCount(Array.isArray(userResponse) ? userResponse.length : userResponse.users?.length || 0);

        // Kiểm tra và đếm số sản phẩm
        setProductCount(Array.isArray(productResponse) ? productResponse.length : productResponse.products?.length || 0);

        // Kiểm tra và đếm số đơn hàng
        if (!orderResponse || !Array.isArray(orderResponse)) {
          console.warn('Order data is missing or invalid:', orderResponse);
          setOrderCount(0);
          toast.warn('Không có dữ liệu đơn hàng.');
        } else {
          setOrderCount(orderResponse.length);
          console.log('Order data:', orderResponse);
        }

        // Kiểm tra và đếm số danh mục
        setCategoryCount(Array.isArray(categoryResponse) ? categoryResponse.length : categoryResponse.categories?.length || 0);

      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Không thể tải dữ liệu. Vui lòng thử lại.');
        toast.error('Lỗi khi tải dữ liệu dashboard.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const cardStyles = {
    user: 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700',
    product: 'bg-gradient-to-br from-green-100 to-green-200 text-green-700',
    order: 'bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700',
    category: 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-700'
  };

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-8 text-3xl font-bold text-center text-gray-800">
          Chào Mừng Đến Quản Lý
        </h2>
        
        {error && (
          <div className="p-4 mb-4 text-red-700 bg-red-100 rounded-xl">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 animate-pulse">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Link to="/user" className={`p-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ${cardStyles.user}`}>
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-full bg-blue-500/20">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Người dùng</h3>
                  <p className="text-2xl font-bold">{userCount}</p>
                </div>
              </div>
            </Link>

            <Link to="/product" className={`p-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ${cardStyles.product}`}>
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-full bg-green-500/20">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Sản phẩm</h3>
                  <p className="text-2xl font-bold">{productCount}</p>
                </div>
              </div>
            </Link>

            <Link to="/order" className={`p-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ${cardStyles.order}`}>
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-full bg-orange-500/20">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Đơn hàng</h3>
                  <p className="text-2xl font-bold">{orderCount}</p>
                </div>
              </div>
            </Link>

            <Link to="/category" className={`p-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ${cardStyles.category}`}>
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-full bg-purple-500/20">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Danh mục</h3>
                  <p className="text-2xl font-bold">{categoryCount}</p>
                </div>
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;