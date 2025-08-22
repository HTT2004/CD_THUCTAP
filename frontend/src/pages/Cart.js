import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CartService from '../service/CartService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState({});
    const [checkoutError, setCheckoutError] = useState(null);
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user?.id;

    useEffect(() => {
        const fetchCartItems = async () => {
            if (!userId) {
                toast.error('Vui lòng đăng nhập để xem giỏ hàng.', {
                    position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
                });
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
                return;
            }

            setLoading(true);
            try {
                const response = await CartService.getList(userId);
                console.log('Phản hồi API:', response);
                if (response.status && Array.isArray(response.cart)) {
                    setCartItems(response.cart);
                } else {
                    setCartItems([]);
                    toast.warn('Giỏ hàng của bạn đang trống.', {
                       position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
                    });
                }
            } catch (error) {
                console.error('Lỗi khi lấy giỏ hàng:', error);
                setCartItems([]);
                // toast.error('Không thể tải giỏ hàng. Vui lòng thử lại sau.', {
                //    position: 'top-right',
                // autoClose: 2000,
                // hideProgressBar: false,
                // closeOnClick: true,
                // pauseOnHover: false,
                // draggable: true,
                // });
            } finally {
                setLoading(false);
            }
        };

        fetchCartItems();
    }, [userId, navigate]);

    const handleQuantityChange = async (id, newQuantity) => {
    if (newQuantity < 1) return;

    const previousItems = [...cartItems];
    const updatedItems = cartItems.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedItems);

    try {
        await CartService.update(id, { quantity: newQuantity });
        // toast.success('Cập nhật số lượng thành công!', {
        //     position: 'top-right',
        //     autoClose: 2000,
        //     hideProgressBar: false,
        //     closeOnClick: true,
        //     pauseOnHover: false,
        //     draggable: true,
        // });
    } catch (error) {
    console.error('Lỗi khi cập nhật số lượng:', error);
    setCartItems(previousItems);

    let errorMessage = 'Không thể cập nhật số lượng. Vui lòng thử lại.';
    if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message;
    }

    toast.error(errorMessage, {
        position: 'top-right',
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: true,
    });
}

};

    const handleDelete = async (itemId) => {
        try {
            await CartService.delete(itemId);
            setCartItems(cartItems.filter(item => item.id !== itemId));
            toast.success('Sản phẩm đã được xóa khỏi giỏ hàng.', {
                position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
             setTimeout(() => {
        window.location.href = '/cart';
      }, 2000);
        } catch (error) {
            console.error('Lỗi khi xóa sản phẩm:', error);
            toast.error('Không thể xóa sản phẩm. Vui lòng thử lại.', {
                position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
        }
    };

    const handleClearCart = async () => {
        try {
            for (const item of cartItems) {
                await CartService.delete(item.id);
            }
            setCartItems([]);
            setSelectedItems({});
            toast.success('Đã xóa toàn bộ giỏ hàng.', {
              position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
             setTimeout(() => {
        window.location.href = '/cart';
      }, 2000);
        } catch (error) {
            console.error('Lỗi khi xóa giỏ hàng:', error);
            toast.error('Không thể xóa giỏ hàng. Vui lòng thử lại.', {
               position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
        }
    };

    const calculateTotal = () => {
        const totalAmount = cartItems.reduce((total, item) => {
            const priceToUse = item.pricesale || item.price;
            return total + priceToUse * item.quantity;
        }, 0);

        const selectedTotal = cartItems.reduce((total, item) => {
            if (selectedItems[item.id]) {
                const priceToUse = item.pricesale || item.price;
                return total + priceToUse * item.quantity;
            }
            return total;
        }, 0);

        return {
            totalAmount: totalAmount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }),
            selectedTotal: selectedTotal.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }),
        };
    };

    const totals = calculateTotal();

    const handleProceedToCheckout = () => {
        const selectedProducts = cartItems
            .filter(item => selectedItems[item.id])
            .map(item => ({
                cartId: item.id,
                product_id: item.product_id,
                name: item.product_name,
                price: item.pricesale || item.price,
                image: item.image,
                qty: item.quantity,
            }));

        if (selectedProducts.length === 0) {
            toast.error('Vui lòng chọn ít nhất một sản phẩm để thanh toán.', {
                position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
            });
        } else {
            setCheckoutError(null);
            localStorage.setItem('selectedItemsForCheckout', JSON.stringify(selectedProducts));
            navigate('/checkout');
        }
    };

    return (
        <div className="min-h-screen py-2 bg-gradient-to-b from-gray-50 to-gray-100">
            <ToastContainer />
            <section id="cart-page" className="container py-2 mx-auto max-w-7xl">
                <h1 className="mb-10 font-sans text-5xl font-extrabold leading-tight text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-red-600 drop-shadow-md">
                    Giỏ hàng của bạn
                </h1>
                {loading ? (
                    <div className="flex justify-center">
                        <svg
                            className="w-12 h-12 text-indigo-600 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v8h8a8 8 0 01-16 0z"
                            />
                        </svg>
                    </div>
                ) : !userId ? (
                    <div className="p-8 text-center bg-white shadow-2xl rounded-3xl">
                        <p className="text-xl text-gray-600">Vui lòng đăng nhập để xem giỏ hàng.</p>
                        <button
                            onClick={() => navigate('/login')}
                            className="inline-block px-8 py-3 mt-6 text-lg font-semibold text-white transition-transform rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:scale-105"
                        >
                            Đăng nhập ngay
                        </button>
                    </div>
                ) : cartItems.length === 0 ? (
                    <div className="p-8 text-center bg-white shadow-2xl rounded-3xl">
                        <p className="text-xl text-gray-600">Giỏ hàng của bạn đang trống.</p>
                        <button
                            onClick={() => navigate('/product')}
                            className="inline-block px-8 py-3 mt-6 text-lg font-semibold text-white transition-transform rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:scale-105"
                        >
                            Tiếp tục mua sắm
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-10 lg:flex-row">
                        <div className="lg:w-3/4">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="inline-block mt-4 mb-4 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-red-400 drop-shadow-sm">
                                    Sản phẩm
                                </h2>
                                <button
                                    onClick={handleClearCart}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
                                >
                                    Xóa tất cả
                                </button>
                            </div>
                            <div className="space-y-6">
                                {cartItems.map(item => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col items-center p-6 transition-shadow duration-300 bg-white shadow-lg sm:flex-row rounded-3xl hover:shadow-xl"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedItems[item.id] || false}
                                            onChange={() =>
                                                setSelectedItems(prev => ({
                                                    ...prev,
                                                    [item.id]: !prev[item.id],
                                                }))
                                            }
                                            className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 sm:mr-4"
                                        />
                                        <div className="flex-shrink-0">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.product_name}
                                                    className="object-contain w-24 h-24 shadow-sm rounded-xl"
                                                    onError={e => (e.target.src = '/default.jpg')}
                                                />
                                            ) : (
                                                <span className="text-gray-400">Không có ảnh</span>
                                            )}
                                        </div>
                                        <div className="flex-1 mt-4 sm:mt-0 sm:ml-6">
                                            <h3 className="text-xl font-semibold text-gray-900">{item.product_name}</h3>
                                            <p className="mt-2 text-lg font-medium text-indigo-600">
                                                {(item.pricesale || item.price).toLocaleString('vi-VN', {
                                                    style: 'currency',
                                                    currency: 'VND',
                                                })}
                                            </p>
                                            <div className="flex items-center mt-4 space-x-4">
                                                <div className="flex items-center border border-gray-300 rounded-xl">
                                                    <button
                                                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                        className="px-4 py-2 text-xl font-bold text-white bg-red-500 rounded-l-xl hover:bg-red-600 disabled:bg-gray-400"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="px-6 py-2 text-lg text-gray-900">{item.quantity}</span>
                                                    <button
                                                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                                        className="px-4 py-2 text-xl font-bold text-white bg-green-500 rounded-r-xl hover:bg-green-600"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <p className="text-lg font-semibold text-gray-900">
                                                    Tổng: {((item.pricesale || item.price) * item.quantity).toLocaleString(
                                                        'vi-VN',
                                                        { style: 'currency', currency: 'VND' }
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="mt-4 text-lg font-medium text-red-500 sm:mt-0 hover:text-red-700"
                                        >
                                            Xóa
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="lg:w-1/4">
                            <div className="p-8 bg-white border-2 shadow-2xl rounded-3xl border-gradient-to-r from-indigo-600 to-pink-600">
                                <h2 className="mb-6 text-2xl font-bold text-gray-900">Tóm tắt đơn hàng</h2>
                                <div className="space-y-4">
                                    <p className="flex justify-between text-lg text-gray-600">
                                        <span>Tổng tất cả:</span>
                                        <span className="font-semibold text-gray-900">{totals.totalAmount}</span>
                                    </p>
                                    <p className="flex justify-between text-lg text-gray-600">
                                        <span>Tổng đã chọn:</span>
                                        <span className="font-semibold text-gray-900">{totals.selectedTotal}</span>
                                    </p>
                                </div>
                                {checkoutError && <p className="mt-4 text-base text-red-500">{checkoutError}</p>}
                                <button
                                    onClick={handleProceedToCheckout}
                                    className="w-full py-4 mt-6 text-xl font-semibold text-white transition-transform shadow-md rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 hover:scale-105"
                                >
                                    Tiến hành thanh toán
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Cart;