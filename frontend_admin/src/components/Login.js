import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify'; // Import ToastContainer và toast
import 'react-toastify/dist/ReactToastify.css'; // Import CSS của react-toastify

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/user/login', {
        email,
        password,
      });

      // Kiểm tra role của người dùng
      const { token, role } = response.data;

      if (role !== 'admin') {
        setError('Chỉ tài khoản Admin mới có thể đăng nhập.');
        toast.error('Chỉ tài khoản Admin mới có thể đăng nhập.', {
          position: 'top-right',
          autoClose: 3000, // Thời gian hiển thị thông báo
        });
        return;
      }

      // Lưu token và thông tin người dùng vào localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // Thông báo đăng nhập thành công và delay chuyển trang
      toast.success('Đăng nhập thành công!', {
        position: 'top-right',
        autoClose: 3000, // Thời gian hiển thị thông báo
      });

      // Delay 3 giây trước khi chuyển hướng đến dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000); // Thời gian chờ là 3000ms (3 giây)
      
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError('Đăng nhập thất bại. Vui lòng kiểm tra email hoặc mật khẩu.');
      }

      // Thông báo đăng nhập thất bại
      toast.error('Đăng nhập thất bại. Vui lòng kiểm tra email hoặc mật khẩu.', {
        position: 'top-right',
        autoClose: 3000, // Thời gian hiển thị thông báo
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen ">
      <div className="w-full max-w-md p-8 bg-white shadow-2xl rounded-2xl">
        <h2 className="mb-6 text-3xl font-extrabold text-center text-blue-700">Đăng Nhập</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block mb-2 text-sm font-semibold text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Nhập email của bạn"
              className="w-full px-4 py-2 transition border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div className="mb-5">
            <label className="block mb-2 text-sm font-semibold text-gray-700">Mật khẩu</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Nhập mật khẩu"
                className="w-full px-4 py-2 transition border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 px-3 text-sm text-blue-600 hover:text-blue-800"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Ẩn' : 'Hiện'}
              </button>
            </div>
          </div>
          {error && (
            <div className="mb-4 text-sm font-medium text-center text-red-600">{error}</div>
          )}
          <button
            type="submit"
            className="w-full py-2 font-semibold text-white transition rounded-lg shadow-md bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
          >
            Đăng Nhập
          </button>
        </form>
      </div>

      {/* Toast container để hiển thị thông báo */}
      <ToastContainer />
    </div>
  );
};

export default Login;
