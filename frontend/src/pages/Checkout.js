import React, { useEffect, useState } from 'react';
import OrderService from '../service/OrderService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Checkout() {
  const [userAddress, setUserAddress] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [shippingAddresses, setShippingAddresses] = useState([]);
  const [showAddressList, setShowAddressList] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // New loading state

  useEffect(() => {
    // Tải giỏ hàng
    const items = JSON.parse(localStorage.getItem('selectedItemsForCheckout')) || [];
    console.log('Loaded selectedItems:', items);
    if (items.length > 0) {
      const isValid = items.every(item => item.qty > 0 && (item.product_id || item.productId || item.id));
      if (!isValid) {
        console.warn('Dữ liệu selectedItems không hợp lệ:', items);
        toast.warn('Dữ liệu giỏ hàng không hợp lệ. Vui lòng kiểm tra lại.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    }
    setSelectedItems(items);

    // Tải danh sách địa chỉ từ localStorage
    const user = JSON.parse(localStorage.getItem('user')) || {};
    const userId = user.id;
    if (userId) {
      const savedAddresses = JSON.parse(localStorage.getItem(`userShippingAddresses_${userId}`)) || [];
      setShippingAddresses(savedAddresses);
      // Điền địa chỉ đầu tiên (nếu có) làm mặc định
      if (savedAddresses.length > 0) {
        const defaultAddress = savedAddresses[0];
        setUserName(defaultAddress.name || '');
        setUserEmail(defaultAddress.email || '');
        setUserPhone(defaultAddress.phone || '');
        setUserAddress(defaultAddress.address || '');
        console.log('Loaded default address:', defaultAddress);
      }
    }
  }, []);

  const calculateTotal = () => {
    const total = selectedItems.reduce((sum, item) => {
      const price = item.price || 0;
      return sum + price * (item.qty || 0);
    }, 0);
    return total.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
  };

  const clearCartItems = () => {
    try {
      localStorage.removeItem('selectedItemsForCheckout');
      console.log('Đã xóa selectedItemsForCheckout khỏi localStorage');
    } catch (error) {
      console.error('Lỗi khi xóa selectedItemsForCheckout:', error);
    }
  };

  const handleSaveAddress = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user')) || {};
      const userId = user.id;
      const token = localStorage.getItem('token');

      if (!userId || !token) {
        toast.error('Vui lòng đăng nhập để-Lưu địa chỉ.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      if (!userName || !userPhone || !userEmail || !userAddress) {
        toast.error('Vui lòng điền đầy đủ thông tin địa chỉ.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userEmail)) {
        toast.error('Email không hợp lệ.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
      if (!phoneRegex.test(userPhone)) {
        toast.error('Số điện thoại không hợp lệ (phải có 10 chữ số, bắt đầu bằng 03, 05, 07, 08, 09).', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      if (userAddress.length < 10) {
        toast.error('Địa chỉ giao hàng phải có ít nhất 10 ký tự.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const newAddress = {
        id: Date.now(), // ID duy nhất dựa trên timestamp
        name: userName,
        email: userEmail,
        phone: userPhone,
        address: userAddress,
      };

      const updatedAddresses = [newAddress, ...shippingAddresses];
      localStorage.setItem(`userShippingAddresses_${userId}`, JSON.stringify(updatedAddresses));
      setShippingAddresses(updatedAddresses);
      console.log('Đã lưu địa chỉ mới:', newAddress);
      toast.success('Lưu địa chỉ thành công!', {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Lỗi khi lưu địa chỉ:', error);
      toast.error('Lưu địa chỉ thất bại. Vui lòng thử lại.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const handleSelectAddress = (address) => {
    setUserName(address.name);
    setUserEmail(address.email);
    setUserPhone(address.phone);
    setUserAddress(address.address);
    setShowAddressList(false);
    toast.success('Đã chọn địa chỉ!', {
      position: 'top-right',
      autoClose: 3000,
    });
    console.log('Đã chọn địa chỉ:', address);
  };

  const handleDeleteAddress = (addressId) => {
    try {
      const user = JSON.parse(localStorage.getItem('user')) || {};
      const userId = user.id;

      if (!userId) {
        toast.error('Vui lòng đăng nhập để xóa địa chỉ.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const updatedAddresses = shippingAddresses.filter((address) => address.id !== addressId);
      localStorage.setItem(`userShippingAddresses_${userId}`, JSON.stringify(updatedAddresses));
      setShippingAddresses(updatedAddresses);

      // Nếu địa chỉ bị xóa là địa chỉ đang hiển thị, làm trống các ô input
      const deletedAddress = shippingAddresses.find((address) => address.id === addressId);
      if (
        deletedAddress &&
        deletedAddress.name === userName &&
        deletedAddress.email === userEmail &&
        deletedAddress.phone === userPhone &&
        deletedAddress.address === userAddress
      ) {
        setUserName('');
        setUserEmail('');
        setUserPhone('');
        setUserAddress('');
      }

      console.log('Đã xóa địa chỉ:', addressId);
      toast.success('Xóa địa chỉ thành công!', {
        position: 'top-right',
        autoClose: 3000,
      });
    } catch (error) {
      console.error('Lỗi khi xóa địa chỉ:', error);
      toast.error('Xóa địa chỉ thất bại. Vui lòng thử lại.', {
        position: 'top-right',
        autoClose: 3000,
      });
    }
  };

  const handlePayment = async () => {
    try {
      setIsLoading(true); // Start loading
      console.log('selectedItems:', selectedItems);

      if (!selectedItems || selectedItems.length === 0) {
        toast.error('Giỏ hàng trống. Vui lòng chọn sản phẩm để thanh toán.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      let userId = selectedItems[0]?.userId;
      if (!userId) {
        const user = JSON.parse(localStorage.getItem('user')) || {};
        userId = user.id;
      }

      if (!userId) {
        toast.error('Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Vui lòng đăng nhập lại.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      if (!userName || !userPhone || !userEmail || !userAddress) {
        toast.error('Vui lòng điền đầy đủ thông tin người nhận.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userEmail)) {
        toast.error('Email không hợp lệ.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
      if (!phoneRegex.test(userPhone)) {
        toast.error('Số điện thoại không hợp lệ (phải có 10 chữ số, bắt đầu bằng 03, 05, 07, 08, 09).', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      if (userAddress.length < 10) {
        toast.error('Địa chỉ giao hàng phải có ít nhất 10 ký tự.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const items = selectedItems
        .filter((item) => {
          const isValid = (item.qty > 0) && (item.product_id || item.productId || item.id);
          if (!isValid) {
            console.warn('Mục không hợp lệ:', item);
          }
          return isValid;
        })
        .map((item) => ({
          product_id: Number(item.product_id || item.productId || item.id),
          quantity: Number(item.qty),
        }));

      console.log('Items sau khi lọc và ánh xạ:', items);

      if (items.length === 0) {
        toast.error('Không có sản phẩm nào hợp lệ để thanh toán.', {
          position: 'top-right',
          autoClose: 3000,
        });
        return;
      }

      const orderData = {
        user_id: Number(userId),
        name: userName,
        phone: userPhone,
        email: userEmail,
        address: userAddress,
        items,
      };

      console.log('Dữ liệu gửi đi:', JSON.stringify(orderData, null, 2));

      const response = await OrderService.addOrder(orderData, token);
      console.log('Full response:', response);

      if (response?.status === true || (response?.status >= 200 && response?.status < 300)) {
        toast.success('Thanh toán thành công!', {
          position: 'top-right',
          autoClose: 3000,
        });
        await clearCartItems();
        setSelectedItems([]);
        setTimeout(() => {
          window.location.href = '/cart';
        }, 3000);
      } else {
        console.warn('Phản hồi không hợp lệ:', response);
        toast.error('Thanh toán thất bại: Phản hồi không hợp lệ từ server.', {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Lỗi không xác định.';
      console.error('Lỗi thanh toán:', {
        message: errorMessage,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(`Thanh toán thất bại: ${errorMessage}`, {
        position: 'top-right',
        autoClose: 5000,
      });
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  return (
    <div className="min-h-screen px-4 py-12 bg-gradient-to-b from-blue-50 to-white sm:px-6 lg:px-8">
      <ToastContainer />
      <div className="max-w-6xl mx-auto overflow-hidden bg-white shadow-2xl rounded-2xl">
        <h2 className="py-8 text-4xl font-extrabold text-center text-blue-700">Xác nhận đơn hàng</h2>
        <div className="grid grid-cols-1 gap-10 px-8 pb-12 lg:grid-cols-2">
          <div>
            <h3 className="mb-6 text-2xl font-semibold text-gray-700">Thông tin người nhận</h3>
            <div className="space-y-5">
              <input
                type="text"
                placeholder="Họ và tên"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="Số điện thoại"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Địa chỉ giao hàng"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
                value={userAddress}
                onChange={(e) => setUserAddress(e.target.value)}
                required
              />
              <div className="flex space-x-4">
                <button
                  className="w-full py-3 font-semibold text-white transition-all duration-200 bg-green-600 hover:bg-green-700 rounded-xl"
                  onClick={handleSaveAddress}
                >
                  Lưu địa chỉ
                </button>
                <button
                  className="w-full py-3 font-semibold text-white transition-all duration-200 bg-blue-500 hover:bg-blue-600 rounded-xl"
                  onClick={() => setShowAddressList(true)}
                >
                  Chọn địa chỉ
                </button>
              </div>
            </div>
          </div>
          <div className="p-6 border border-gray-200 bg-gray-50 rounded-xl">
            <h3 className="mb-6 text-2xl font-semibold text-gray-700">Chi tiết đơn hàng</h3>
            <div className="space-y-5 max-h-[400px] overflow-y-auto pr-1.5">
              {selectedItems.map((item) => (
                <div
                  key={item.product_id || item.productId || item.id}
                  className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm"
                >
                  <div className="flex items-center space-x-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name || 'Sản phẩm'}
                        className="object-cover w-16 h-16 rounded-lg"
                      />
                    ) : (
                      <div className="flex items-center justify-center w-16 h-16 text-sm text-gray-500 bg-gray-200 rounded-lg">
                        No Image
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-800">{item.name || `Sản phẩm ${item.product_id || item.productId || item.id}`}</p>
                      <p className="text-sm text-gray-500">x{item.qty || 0}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-blue-600">
                      {(item.price || 0).toLocaleString('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-6 mt-6 border-t">
              <span className="text-lg font-semibold text-gray-800">Tổng cộng:</span>
              <span className="text-2xl font-bold text-blue-700">{calculateTotal()}</span>
            </div>
            <button
              className="flex items-center justify-center w-full py-3 mt-6 font-semibold text-white transition-all duration-200 bg-blue-600 hover:bg-blue-700 rounded-xl"
              onClick={handlePayment}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="w-5 h-5 mr-3 text-white animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Đang xử lý...
                </>
              ) : (
                'Thanh toán'
              )}
            </button>
            {paymentStatus && (
              <div
                className={`mt-4 p-3 text-sm font-medium rounded-xl text-center ${
                  paymentStatus.includes('thành công')
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {paymentStatus}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal hiển thị danh sách địa chỉ */}
      {showAddressList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-lg p-6 bg-white shadow-2xl rounded-xl">
            <h3 className="mb-4 text-xl font-semibold text-gray-700">Chọn địa chỉ giao hàng</h3>
            <div className="max-h-[300px] overflow-y-auto space-y-4">
              {shippingAddresses.length > 0 ? (
                shippingAddresses.map((address) => (
                  <div
                    key={address.id}
                    className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                  >
                    <p className="font-medium text-gray-800">{address.name}</p>
                    <p className="text-sm text-gray-600">{address.email}</p>
                    <p className="text-sm text-gray-600">{address.phone}</p>
                    <p className="text-sm text-gray-600">{address.address}</p>
                    <div className="flex mt-2 space-x-2">
                      <button
                        className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                        onClick={() => handleSelectAddress(address)}
                      >
                        Chọn
                      </button>
                      <button
                        className="px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600"
                        onClick={() => handleDeleteAddress(address.id)}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">Chưa có địa chỉ nào được lưu.</p>
              )}
            </div>
            <button
              className="w-full py-3 mt-6 font-semibold text-white bg-cyan-500 hover:bg-cyan-600 rounded-xl"
              onClick={() => setShowAddressList(false)}
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkout;