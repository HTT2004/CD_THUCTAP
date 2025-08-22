import React, { useEffect, useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import OrderService from '../service/OrderService';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;
  const navigate = useNavigate();

  // Map trạng thái
  const statusMap = {
    1: { label: 'Đang xử lý', color: 'bg-yellow-100 text-yellow-800', border: 'border-yellow-300' },
    2: { label: 'Đang giao hàng', color: 'bg-blue-100 text-blue-800', border: 'border-blue-300' },
    3: { label: 'Hoàn thành', color: 'bg-green-100 text-green-800', border: 'border-green-300' }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Lấy thông tin user từ localStorage
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          throw new Error('Vui lòng đăng nhập để xem đơn hàng');
        }

        let user;
        try {
          user = JSON.parse(storedUser);
        } catch (parseError) {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          throw new Error('Dữ liệu người dùng không hợp lệ. Vui lòng đăng nhập lại.');
        }

        if (!user?.id) {
          throw new Error('Không tìm thấy ID người dùng');
        }

        // Gọi API lấy danh sách đơn hàng theo user_id
        const response = await OrderService.getOrdersByUserId(user.id);
        console.log('Fetched user orders:', response);
        if (!response.status || !Array.isArray(response.data)) {
          throw new Error('Dữ liệu đơn hàng không hợp lệ');
        }

        const validOrders = response.data.filter(order => order.id !== undefined && order.id !== null);
        if (validOrders.length !== response.data.length) {
          toast.warn(`Có ${response.data.length - validOrders.length} đơn hàng không có ID hợp lệ`, {
            position: 'top-right',
            autoClose: 3000,
            transition: Slide,
          });
        }

        setOrders(validOrders);
        setLoading(false);
      } catch (error) {
        console.error('Fetch orders error:', error);
        setError(error.message);
        setOrders([]);
        setLoading(false);
        toast.error(error.message, {
          position: 'top-right',
          autoClose: 3000,
          transition: Slide,
        });
        if (error.message.includes('đăng nhập')) {
          navigate('/login');
        }
      }
    };

    fetchOrders();
  }, [navigate]);

  // Pagination logic
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = Array.isArray(orders) ? orders.slice(indexOfFirstOrder, indexOfLastOrder) : [];
  const totalPages = Math.ceil((Array.isArray(orders) ? orders.length : 0) / ordersPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (loading) return <p className="text-center text-gray-500">Đang tải...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <div className="max-w-6xl p-6 mx-auto mt-5 mb-5 bg-white shadow-lg rounded-2xl">
  <h1 className="mb-8 text-4xl font-bold text-center text-gray-800">Lịch sử đơn hàng</h1>

  <div className="overflow-x-auto rounded-lg shadow-md">
    <table className="min-w-full text-sm text-left text-gray-600">
      <thead className="text-sm text-gray-700 uppercase bg-gray-100">
        <tr>
          <th className="px-6 py-4 font-semibold">ID</th>
           <th className="px-6 py-4 font-semibold">Email</th>
           <th className="px-6 py-4 font-semibold">Ngày đặt hàng</th>
          <th className="px-6 py-4 font-semibold">Trạng thái giao hàng</th>
          <th className="px-6 py-4 font-semibold text-center">Chi tiết</th>
        </tr>
      </thead>
      <tbody>
        {currentOrders.map(order => (
          <tr key={order.id} className="border-b hover:bg-gray-50">
            <td className="px-6 py-4">{order.id || 'N/A'}</td>
            <td className="px-6 py-4">{order.email || 'N/A'}</td>
            <td className="px-6 py-4">{order.created_at || 'N/A'}</td>
            <td className="px-6 py-4">
              <span
                className={`inline-block px-3 py-1 text-xs font-medium rounded-full border 
                ${statusMap[order.status]?.color || 'bg-gray-100 text-gray-800'} 
                ${statusMap[order.status]?.border || 'border-gray-300'}`}
              >
                {statusMap[order.status]?.label || 'Không xác định'}
              </span>
            </td>
            <td className="px-6 py-4 text-center">
              <Link
                to={`/orderdetail/order/${order.id}`}
                className="inline-flex items-center px-3 py-1 text-sm font-medium text-white transition bg-blue-500 rounded-lg hover:bg-blue-600"
              >
                <FaEye className="mr-1" />
                Xem
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  {/* Pagination */}
  <div className="flex flex-wrap justify-center gap-2 mt-6">
    <button
      onClick={() => handlePageChange(1)}
      className={`px-4 py-2 rounded-lg text-sm ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      disabled={currentPage === 1}
    >
      Đầu
    </button>
    <button
      onClick={() => handlePageChange(currentPage - 1)}
      className={`px-4 py-2 rounded-lg text-sm ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      disabled={currentPage === 1}
    >
      Trước
    </button>
    {Array.from({ length: totalPages }, (_, i) => (
      <button
        key={i}
        onClick={() => handlePageChange(i + 1)}
        className={`px-4 py-2 rounded-lg text-sm ${currentPage === i + 1 ? 'bg-blue-700 text-white font-semibold' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
      >
        {i + 1}
      </button>
    ))}
    <button
      onClick={() => handlePageChange(currentPage + 1)}
      className={`px-4 py-2 rounded-lg text-sm ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      disabled={currentPage === totalPages}
    >
      Sau
    </button>
    <button
      onClick={() => handlePageChange(totalPages)}
      className={`px-4 py-2 rounded-lg text-sm ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
      disabled={currentPage === totalPages}
    >
      Cuối
    </button>
  </div>

  <ToastContainer
    position="top-right"
    autoClose={3000}
    hideProgressBar={false}
    closeOnClick
    pauseOnHover
    draggable
    transition={Slide}
  />
</div>

  );
};

export default Order;