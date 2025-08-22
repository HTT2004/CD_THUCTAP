import React, { useEffect, useState } from 'react';
import UserService from './../service/UserService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  // Fetch user data when the component mounts
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
          const userId = user.id; // Get userId from localStorage
          const response = await UserService.show(userId); // Fetch user data from API
          if (response && response.id) { // Kiểm tra dữ liệu hợp lệ
            setUserData(response);
            setFormData(response);
          } else {
            setError('User data not found');
            toast.error('Không tìm thấy dữ liệu người dùng!', {
              position: 'top-right',
              autoClose: 2000,
            });
          }
        } else {
          setError('User not logged in');
          toast.error('Bạn chưa đăng nhập!', {
            position: 'top-right',
            autoClose: 2000,
          });
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        setError('Error fetching user data');
        toast.error('Lỗi khi tải thông tin người dùng!', {
          position: 'top-right',
          autoClose: 2000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []); // Re-fetch when component mounts

  // Handle save data when form is submitted
  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) throw new Error('User not found in localStorage');

      const userId = user.id;
      if (!userId) throw new Error('User ID not found.');

      console.log('Sending updated data:', formData); // Log data being sent

      const response = await UserService.update(formData, userId);

      if (response) {
        setUserData(formData); // Update user data on success
        setIsEditing(false);
        toast.success('Cập nhật thông tin thành công!', {
          position: 'top-right',
          autoClose: 2000,
        });
      } else {
        setError('Failed to update user data');
        toast.error('Cập nhật thông tin thất bại!', {
          position: 'top-right',
          autoClose: 2000,
        });
      }
    } catch (error) {
      console.error('Error updating user data:', error);
      setError('Error updating user data');
      toast.error('Lỗi khi cập nhật thông tin!', {
        position: 'top-right',
        autoClose: 2000,
      });
    }
  };

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // If loading, show loading spinner
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-16 h-16 border-t-4 border-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  // If userData is null, show a message
  if (!userData) {
    return (
      <div className="flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-100 to-blue-100">
        <div className="w-full max-w-xl p-8 bg-white shadow-md rounded-2xl">
          <ToastContainer />
          <h2 className="mb-6 text-3xl font-bold text-center text-blue-700">Thông tin người dùng</h2>
          <p className="mt-4 text-base text-center text-red-500">
            {error || 'Không có dữ liệu người dùng để hiển thị.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-100 to-blue-100">
      <div className="w-full max-w-xl p-8 bg-white shadow-md rounded-2xl">
        <ToastContainer />
        <h2 className="mb-6 text-3xl font-bold text-center text-blue-700">Thông tin người dùng</h2>

        {error && (
          <p className="mt-4 text-base text-center text-red-500">{error}</p>
        )}

        {isEditing ? (
          <form onSubmit={handleSave}>
            <div className="space-y-5">
              <div className="flex flex-col">
                <label className="mb-2 text-base font-medium text-slate-700">Họ tên:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleChange}
                  className="p-3 border border-gray-300 shadow-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Nhập họ tên"
                />
              </div>

              <div className="flex flex-col">
                <label className="mb-2 text-base font-medium text-slate-700">Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleChange}
                  className="p-3 border border-gray-300 shadow-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Nhập email"
                />
              </div>

              <div className="flex flex-col">
                <label className="mb-2 text-base font-medium text-slate-700">Số điện thoại:</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone || ''}
                  onChange={handleChange}
                  className="p-3 border border-gray-300 shadow-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div className="flex flex-col">
                <label className="mb-2 text-base font-medium text-slate-700">Địa chỉ:</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  className="p-3 border border-gray-300 shadow-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Nhập địa chỉ"
                />
              </div>

              <div className="flex flex-col">
                <label className="mb-2 text-base font-medium text-slate-700">Mô tả:</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description || ''}
                  onChange={handleChange}
                  className="p-3 border border-gray-300 shadow-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="Mô tả ngắn"
                />
              </div>

              <div className="flex justify-end mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData(userData); // Reset form to original data
                  }}
                  className="px-6 py-2 mr-4 text-white transition bg-gray-500 hover:bg-gray-600 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-6 py-2 text-white font-semibold rounded-xl transition ${
                    loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {loading ? 'Đang xử lý...' : 'Lưu'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col">
              <p className="text-base text-slate-800">
                <span className="font-semibold">Họ tên:</span> {userData.name}
              </p>
            </div>

            <div className="flex flex-col">
              <p className="text-base text-slate-800">
                <span className="font-semibold">Email:</span> {userData.email}
              </p>
            </div>

            <div className="flex flex-col">
              <p className="text-base text-slate-800">
                <span className="font-semibold">Số điện thoại:</span> {userData.phone}
              </p>
            </div>

            <div className="flex flex-col">
              <p className="text-base text-slate-800">
                <span className="font-semibold">Địa chỉ:</span> {userData.address}
              </p>
            </div>

            <div className="flex flex-col">
              <p className="text-base text-slate-800">
                <span className="font-semibold">Mô tả:</span> {userData.description || 'Không có mô tả'}
              </p>
            </div>

            <div className="mt-6">
              <button
                onClick={() => setIsEditing(true)}
                disabled={loading}
                className={`w-full py-3 text-white font-semibold rounded-xl transition ${
                  loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {loading ? 'Đang xử lý...' : 'Cập nhật'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;