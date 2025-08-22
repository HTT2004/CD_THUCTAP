import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HomeIcon,
  PhoneArrowUpRightIcon,
  TagIcon,
  CubeTransparentIcon,
  BuildingStorefrontIcon,
  RectangleStackIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  ArrowLeftOnRectangleIcon,
} from '@heroicons/react/24/solid';

const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="flex flex-col w-64 min-h-screen bg-gray-800 shadow-lg">
      {/* Header */}
      <div className="flex flex-col items-center p-6 border-b border-gray-700">
        <Link to="/dashboard">
          <h1 className="text-4xl font-extrabold tracking-wide text-white uppercase transition-all duration-300 transform hover:text-blue-400 hover:scale-105">
            Admin
          </h1>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-grow mt-4">
        <ul className="space-y-2">
          <li>
            <Link
              to="/banner"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <HomeIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Quản lý Quảng cáo
            </Link>
          </li>

          <li>
            <Link
              to="/contact"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <PhoneArrowUpRightIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Quản Lý Liên Hệ
            </Link>
          </li>

          <li>
            <Link
              to="/category"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <TagIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Danh Sách Danh Mục
            </Link>
          </li>

          <li>
            <Link
              to="/product"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <CubeTransparentIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Danh Sách Sản Phẩm
            </Link>
          </li>

          <li>
            <Link
              to="/productstore"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <BuildingStorefrontIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Danh Sách Sản Phẩm Kho
            </Link>
          </li>

          <li>
            <Link
              to="/productsale"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <RectangleStackIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Danh Sách Sản Phẩm Giảm Giá
            </Link>
          </li>

          <li>
            <Link
              to="/user"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <UserGroupIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Danh Sách Người Dùng
            </Link>
          </li>

          <li>
            <Link
              to="/order"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <ClipboardDocumentListIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Quản lý Đơn hàng
            </Link>
          </li>

          <li>
            <Link
              to="/chat"
              className="flex items-center px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-green-500 hover:to-blue-500"
            >
              <ChatBubbleOvalLeftEllipsisIcon className="w-6 h-6 mr-3 text-blue-300 group-hover:text-white" />
              Chat
            </Link>
          </li>
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-6 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-6 py-3 text-white transition-all duration-300 rounded-lg group hover:bg-gradient-to-r hover:from-red-500 hover:to-orange-500"
        >
          <ArrowLeftOnRectangleIcon className="w-6 h-6 mr-3 text-red-300 group-hover:text-white" />
          Đăng Xuất
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
