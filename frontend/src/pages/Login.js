import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

import UserService from '../service/UserService';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!email || !password) {
            toast.warn('Vui lòng nhập đầy đủ email và mật khẩu.', {
                position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
            return;
        }

        setLoading(true);

        let loginToastId = null;
        const loginTimeout = setTimeout(() => {
            loginToastId = toast.info('Đang đăng nhập, vui lòng đợi...', {
                position: 'top-right',
                autoClose: false,
                hideProgressBar: true,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
        }, 3000); 

        try {
            const response = await UserService.login({ email, password });
            console.log('Login response:', response);

            let userData;
            if (response.id) {
                userData = {
                    token: response.token,
                    id: response.id,
                    email: response.email,
                };
            } else if (response.user && response.user.id) {
                userData = {
                    token: response.token,
                    id: response.user.id,
                    email: response.user.email,
                };
            } else {
                throw new Error('Dữ liệu người dùng không hợp lệ');
            }

            localStorage.setItem('user', JSON.stringify(userData));

            toast.success('Đăng nhập thành công!', {
                position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });

            setTimeout(() => {
                window.location.href = '/';
            }, 2000); 
        } catch (error) {
            toast.error('Đăng nhập thất bại! Vui lòng kiểm tra lại thông tin.', {
                position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
            console.error('Login error:', error);
        } finally {
            clearTimeout(loginTimeout);
            if (loginToastId) toast.dismiss(loginToastId);
            setLoading(false);
        }
    };

    const handleGoogleLoginSuccess = async (credentialResponse) => {
        let googleToastId = null;
        const googleLoginTimeout = setTimeout(() => {
            googleToastId = toast.info('Đang đăng nhập, vui lòng đợi...', {
                position: 'top-right',
                autoClose: false,
                hideProgressBar: true,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
        }, 3000); // Show after 3 seconds

        try {
            const decoded = jwtDecode(credentialResponse.credential);
            console.log("Decoded Google Profile: ", decoded);

            const userData = {
                name: decoded?.name,
                email: decoded?.email,
                phone: decoded?.phone,
                address: decoded?.address,
                description: decoded?.description,
                google_id: decoded?.sub,
            };

            const response = await UserService.loginWithGoogle(userData);
            console.log("Google Login Response: ", response);

            let userDataToStore;
            if (response.user && response.user.id) {
                userDataToStore = {
                    token: response.token,
                    id: response.user.id,
                    name: response.user.name,
                };
            } else if (response.id) {
                userDataToStore = {
                    token: response.token,
                    id: response.id,
                    name: response.name,
                };
            } else {
                throw new Error('Dữ liệu người dùng không hợp lệ');
            }

            localStorage.setItem('user', JSON.stringify(userDataToStore));

            toast.success('Đăng nhập bằng Google thành công!', {
                position: 'top-right',
                autoClose: 2000,
            });

            setTimeout(() => {
                window.location.href = '/';
            }, 2000);
        } catch (error) {
            toast.error('Đăng nhập Google thất bại!', {
                position: 'top-right',
                autoClose: 2000,
            });
            console.error('Google login error:', error);
        } finally {
            clearTimeout(googleLoginTimeout);
            if (googleToastId) toast.dismiss(googleToastId); // Dismiss only the "please wait" toast
        }
    };

    return (
        <GoogleOAuthProvider clientId="463766106609-v7gsv5klfbv5g48jdcc3t4sld5jvloaa.apps.googleusercontent.com">
            <ToastContainer />
            <section className="flex items-center justify-center px-4 py-7 bg-gradient-to-br from-blue-100 to-blue-200">
                <div className="w-full max-w-md p-8 bg-white shadow-xl rounded-2xl">
                    <h2 className="mb-6 text-3xl font-bold text-center text-blue-700">Đăng nhập</h2>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label htmlFor="email" className="block mb-1 font-medium text-gray-700">Email</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block mb-1 font-medium text-gray-700">Mật khẩu</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-3 text-white font-semibold rounded-lg transition duration-200 ease-in-out ${
                                loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'
                            }`}
                        >
                            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                        </button>
                    </form>

                    <div className="flex justify-center mt-6">
                        <GoogleLogin
                            onSuccess={handleGoogleLoginSuccess}
                            onError={() => {
                                toast.error('Đăng nhập Google thất bại!');
                            }}
                        />
                    </div>

                    <p className="mt-6 text-sm text-center text-gray-600">
                        Chưa có tài khoản?{' '}
                        <Link to="/register" className="font-medium text-blue-500 hover:underline">
                            Đăng ký ngay
                        </Link>
                    </p>
                </div>
            </section>
        </GoogleOAuthProvider>
    );
};

export default Login;