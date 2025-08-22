import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaHome, FaBoxOpen, FaPhoneAlt, FaShoppingCart, FaSignInAlt, FaUserPlus, FaSignOutAlt, FaComments, FaUserEdit,FaReceipt } from 'react-icons/fa';
import phone from '../assets/images/call.png';
import CartService from '../service/CartService';

export default function Header() {
  const [isProfileMenuVisible, setProfileMenuVisible] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  // Chỉ coi là đăng nhập nếu user có id
  setIsLoggedIn(!!user.id);

  const fetchCartCount = async () => {
    if (!user.id) {
      setCartCount(0); // Đặt cartCount về 0 nếu không có user
      return;
    }
    try {
      const response = await CartService.getList(user.id);
      if (response.status && Array.isArray(response.cart)) {
        setCartCount(response.cart.length);
      } else {
        setCartCount(0);
      }
    } catch (error) {
      console.error('Lỗi khi lấy số lượng giỏ hàng:', error);
      setCartCount(0);
    }
  };
  fetchCartCount();
  }, []);

  const toggleProfileMenu = () => {
    setProfileMenuVisible(prev => !prev);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCartCount(0);
    navigate('/login');
  };

  return (
    <div className="bg-gray-50">
      {/* Hotline + Auth */}
      <div className="text-sm text-white bg-gradient-to-r from-red-500 to-blue-500">
        <div className="container flex flex-col items-center justify-between px-4 py-2 mx-auto sm:flex-row">
          <div className="flex items-center gap-2 font-medium">
            <img src={phone} alt="PhoneLogo" className="h-7 w-7" />
            <span>
              Hotline: <strong>0326 347 289</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            {!isLoggedIn ? (
              <>
                <Link
                  to="/register"
                  className="flex items-center gap-1 px-5 py-2 text-sm font-semibold text-white border border-white rounded-full shadow bg-sky-500 hover:bg-sky-600 hover:scale-105 active:scale-95"
                >
                  <FaUserPlus /> Đăng Ký
                </Link>
                <Link
                  to="/login"
                  className="flex items-center gap-1 px-5 py-2 text-sm font-semibold text-white border border-white rounded-full shadow bg-sky-500 hover:bg-sky-600 hover:scale-105 active:scale-95"
                >
                  <FaSignInAlt /> Đăng Nhập
                </Link>
              </>
            ) : (
              <div
                className="relative flex items-center justify-center cursor-pointer"
                onMouseEnter={toggleProfileMenu}
                onMouseLeave={toggleProfileMenu}
              >
                <FaUserCircle className="w-8 h-8 ml-4 text-white" />
                {isProfileMenuVisible && (
                  <div className="absolute z-50 w-48 transform -translate-x-1/2 bg-white rounded-md shadow-lg mt-28 left-2/3">
                    <ul className="py-2">
                      <li>
                        <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200">
                          <FaUserEdit /> Cập nhật thông tin
                        </Link>
                      </li>
                      <li>
                        <Link to="/chat" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200">
                          <FaComments /> Chat với Admin
                        </Link>
                      </li>
                      <li>
                        <Link to="/order" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200">
                          <FaReceipt /> Order
                        </Link>
                      </li>
                      <li>
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full gap-2 px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-200"
                        >
                          <FaSignOutAlt /> Đăng xuất
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Logo + Menu */}
      <div className="shadow-md bg-gradient-to-r from-blue-100 to-red-100">
        <div className="container flex flex-col items-center justify-between px-4 py-4 mx-auto font-bold sm:flex-row">
          {/* Logo */}
          <div className="mb-2 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-cyan-400 drop-shadow-sm sm:mb-0">
            <Link to="/">THẮNG STORE</Link>
          </div>

          {/* Menu */}
          <nav className="flex flex-wrap justify-center gap-4 text-base font-semibold text-gray-700">
            <Link to="/" className="flex items-center gap-2 px-4 py-2 transition bg-white border border-blue-100 rounded-md shadow-sm hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 hover:text-white">
              <FaHome /> Trang Chủ
            </Link>
            <Link to="/product" className="flex items-center gap-2 px-4 py-2 transition bg-white border border-blue-100 rounded-md shadow-sm hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 hover:text-white">
              <FaBoxOpen /> Sản Phẩm
            </Link>
            <Link to="/contact" className="flex items-center gap-2 px-4 py-2 transition bg-white border border-blue-100 rounded-md shadow-sm hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 hover:text-white">
              <FaPhoneAlt /> Liên Hệ
            </Link>
            <Link to="/cart" className="relative flex items-center gap-2 px-4 py-2 transition bg-white border border-blue-100 rounded-md shadow-sm hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-400 hover:text-white">
              <FaShoppingCart />
              Giỏ Hàng
              {cartCount > 0 && (
                <span className="absolute flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full -top-2 -right-2 animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </div>
    </div>
  );
}