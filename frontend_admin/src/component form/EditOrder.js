import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import OrderService from '../service/OrderService';
import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const EditOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editOrder, setEditOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  // Map trạng thái
  const statusMap = {
    1: 'Đang xử lý',
    2: 'Đang giao hàng',
    3: 'Hoàn thành'
  };

  useEffect(() => {
    if (!id || id === 'undefined') {
      setError('ID đơn hàng không hợp lệ');
      setLoading(false);
      toast.error('ID đơn hàng không hợp lệ!', {
        position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
      });
    }

    const fetchOrder = async () => {
      try {
        const data = await OrderService.getOrderById(id);
        if (!data.id) {
          throw new Error('Dữ liệu đơn hàng không chứa ID');
        }
        setEditOrder(data);
        setLoading(false);
      } catch (error) {
        console.error('Fetch order error:', error);
        setError('Có lỗi xảy ra khi tải thông tin đơn hàng: ' + error.message);
        setLoading(false);
        toast.error(error.message || 'Có lỗi xảy ra khi tải thông tin đơn hàng!', {
           position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
        });
      }
    };

    fetchOrder();
  }, [id, navigate]);

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[0-9]{10}$/;

    if (!editOrder.name) {
      errors.name = 'Tên là bắt buộc';
    }
    if (!emailRegex.test(editOrder.email)) {
      errors.email = 'Email không hợp lệ';
    }
    if (!phoneRegex.test(editOrder.phone)) {
      errors.phone = 'Số điện thoại phải có 10-15 chữ số';
    }
    if (!editOrder.address) {
      errors.address = 'Địa chỉ là bắt buộc';
    }
    if (!editOrder.status || ![1, 2, 3].includes(parseInt(editOrder.status))) {
      errors.status = 'Vui lòng chọn trạng thái hợp lệ';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Vui lòng kiểm tra lại thông tin!', {
         position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
      });
      return;
    }

    try {
      const updatedOrder = {
        name: editOrder.name,
        phone: editOrder.phone,
        email: editOrder.email,
        address: editOrder.address,
        status: parseInt(editOrder.status)
      };

      await OrderService.updateOrder(editOrder.id, updatedOrder);
      toast.success('Cập nhật đơn hàng thành công!', {
         position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
      });
      setTimeout(() => navigate('/order'), 3000);
    } catch (error) {
      console.error('Update order error:', error);
      toast.error(error.message || 'Có lỗi khi cập nhật đơn hàng!', {
         position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditOrder(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
  };

  if (loading) return <p className="text-center text-gray-500">Đang tải...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;

  return (
    <div className="container p-6 mx-auto bg-white rounded-lg shadow-md">
      <h2 className="mb-6 text-3xl font-bold text-gray-800">Cập nhật Đơn hàng (ID: {editOrder.id})</h2>
      {editOrder && (
        <form onSubmit={handleUpdateOrder}>
          <div className="mb-4">
            <label className="block mb-1 text-gray-600">Tên</label>
            <input
              type="text"
              name="name"
              value={editOrder.name}
              onChange={handleInputChange}
              className={`w-full p-2 border rounded-lg ${formErrors.name ? 'border-red-500' : ''}`}
            />
            {formErrors.name && <p className="text-sm text-red-500">{formErrors.name}</p>}
          </div>
          <div className="mb-4">
            <label className="block mb-1 text-gray-600">Số điện thoại</label>
            <input
              type="text"
              name="phone"
              value={editOrder.phone}
              onChange={handleInputChange}
              className={`w-full p-2 border rounded-lg ${formErrors.phone ? 'border-red-500' : ''}`}
            />
            {formErrors.phone && <p className="text-sm text-red-500">{formErrors.phone}</p>}
          </div>
          <div className="mb-4">
            <label className="block mb-1 text-gray-600">Email</label>
            <input
              type="email"
              name="email"
              value={editOrder.email}
              onChange={handleInputChange}
              className={`w-full p-2 border rounded-lg ${formErrors.email ? 'border-red-500' : ''}`}
            />
            {formErrors.email && <p className="text-sm text-red-500">{formErrors.email}</p>}
          </div>
          <div className="mb-4">
            <label className="block mb-1 text-gray-600">Địa chỉ</label>
            <input
              type="text"
              name="address"
              value={editOrder.address}
              onChange={handleInputChange}
              className={`w-full p-2 border rounded-lg ${formErrors.address ? 'border-red-500' : ''}`}
            />
            {formErrors.address && <p className="text-sm text-red-500">{formErrors.address}</p>}
          </div>
          <div className="mb-4">
            <label className="block mb-1 text-gray-600">Trạng thái</label>
            <select
              name="status"
              value={editOrder.status}
              onChange={handleInputChange}
              className={`w-full p-2 border rounded-lg ${formErrors.status ? 'border-red-500' : ''}`}
            >
              <option value="1">Đang xử lý</option>
              <option value="2">Đang giao hàng</option>
              <option value="3">Hoàn thành</option>
            </select>
            {formErrors.status && <p className="text-sm text-red-500">{formErrors.status}</p>}
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => navigate('/order')}
              className="px-4 py-2 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Lưu
            </button>
          </div>
        </form>
      )}
      <ToastContainer
      />
    </div>
  );
};

export default EditOrder;