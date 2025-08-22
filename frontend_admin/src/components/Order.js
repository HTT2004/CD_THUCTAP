import React, { useEffect, useState } from 'react';
import { FaTrash, FaEye, FaEdit } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import OrderService from '../service/OrderService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Order = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;
  const navigate = useNavigate();

  // Map trạng thái đơn hàng
  const statusMap = {
    1: 'Đang xử lý',
    2: 'Đang giao hàng',
    3: 'Hoàn thành'
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await OrderService.getList();
        console.log('Fetched orders:', data);
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      } catch (error) {
        console.error('Fetch orders error:', error);
        setError("Có lỗi xảy ra khi tải danh sách đơn hàng");
        setOrders([]);
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleDeleteOrder = async (id) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa đơn hàng với ID: ${id}?`)) {
      try {
        await OrderService.deleteOrder(id);
        setOrders(prevOrders => prevOrders.filter(order => order.id !== id));
        toast.success('Xóa đơn hàng thành công!', {
          position: 'top-right',
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        setTimeout(() => navigate('/order'), 3000);
      } catch (error) {
        console.error('Delete order error:', error);
        toast.error(error.message || 'Có lỗi xảy ra khi xóa đơn hàng!', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    }
  };

  const handleEditOrder = (orderId) => {
    navigate(`/order/edit/${orderId}`);
  };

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

  // Hàm tạo mảng số trang kèm dấu ... giống Google pagination
  const getPageNumbers = (current, total) => {
    const delta = 2; // số trang hiển thị 2 bên trang hiện tại
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= total; i++) {
      if (
        i === 1 || // luôn hiển thị trang đầu
        i === total || // luôn hiển thị trang cuối
        (i >= current - delta && i <= current + delta) // hiển thị trang xung quanh trang hiện tại
      ) {
        range.push(i);
      }
    }

    for (let i of range) {
      if (l) {
        if (i - l === 2) {
          // Nếu chỉ cách nhau 1 trang thì hiển thị luôn trang đó
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          // Nếu cách xa hơn thì hiển thị dấu ...
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  if (loading) return <p className="text-center text-gray-500">Đang tải...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <div className="container p-6 mx-auto bg-white rounded-lg shadow-md">
      <h1 className="mb-6 text-3xl font-bold text-gray-800">Quản lý Đơn hàng</h1>

      <div className="overflow-x-auto bg-white rounded-lg shadow-lg">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="text-sm leading-normal text-gray-600 uppercase bg-gray-100">
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">ID</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">UserID</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">Tên</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">Số điện thoại</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">Email</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">Địa chỉ</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">Trạng thái</th>
              <th className="px-6 py-3 font-semibold text-left border-b-2 border-gray-200">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {currentOrders.map(order => (
              <tr key={order.id} className="transition duration-200 ease-in-out hover:bg-gray-50">
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{order.id}</td>
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{order.user_id}</td>
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{order.name}</td>
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{order.phone}</td>
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{order.email}</td>
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">
                  <div className="line-clamp-2">
                    {order.address}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-800 border-b border-gray-200">
                  {statusMap[order.status] || 'Không xác định'}
                </td>
                <td className="px-6 py-2 text-gray-800 border-b border-gray-200">
                  <div className="flex items-center space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => handleEditOrder(order.id)}
                      className="flex items-center px-2 py-3 text-white bg-yellow-500 rounded-lg hover:bg-yellow-600"
                      title="Cập nhật"
                    >
                      <FaEdit size={18} className="mr-1" />
                      Cập nhật
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteOrder(order.id); }}
                      className="flex items-center px-2 py-3 text-white bg-red-500 rounded-lg hover:bg-red-600"
                      title="Xóa"
                    >
                      <FaTrash size={18} className="mr-1" />
                      Xóa
                    </button>
                    <Link
                      to={`/orderdetail/order/${order.id}`}
                      className="flex items-center px-2 py-3 text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                      title="Xem chi tiết"
                    >
                      <FaEye size={18} className="mr-1" />
                      Xem chi tiết
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phần phân trang với dấu ... */}
      <div className="flex items-center justify-center mt-6 space-x-2">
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

        {/* Render nút trang với dấu ... nếu cần */}
        {getPageNumbers(currentPage, totalPages).map((page, index) =>
          page === '...' ? (
            <span key={`dots-${index}`} className="px-3 py-1 text-gray-500 select-none">...</span>
          ) : (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-3 py-1 rounded ${currentPage === page ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              {page}
            </button>
          )
        )}

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Sau
        </button>
        <button
          onClick={() => handlePageChange(totalPages)}
          className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
          disabled={currentPage === totalPages || totalPages === 0}
        >
          Cuối
        </button>
      </div>

      <ToastContainer />
    </div>
  );
};

export default Order;
