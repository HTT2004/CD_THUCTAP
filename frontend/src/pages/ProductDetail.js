import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ProductService from '../service/ProductService';
import CartService from '../service/CartService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Mặc định: cấu hình mở, camera đóng
  const [showConfig, setShowConfig] = useState(true);
  const [showCamera, setShowCamera] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const result = await ProductService.getId(id);
        if (result?.status) setProduct(result.product);
        else setError(result.message || 'Không lấy được dữ liệu.');
      } catch {
        setError('Lỗi khi lấy chi tiết sản phẩm.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const incrementQuantity = () => setQuantity(q => q + 1);
  const decrementQuantity = () => setQuantity(q => Math.max(1, q - 1));

  const handleAddToCart = async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user?.id;
    if (!userId) {
      toast.error('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.', {
        position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
      });
      setTimeout(() => {
        window.location.href = '/login';
      }, 3000);
      return;
    }

    const cartItem = {
      user_id: userId,
      product_id: product.id,
      quantity: quantity,
    };

    try {
      const response = await CartService.add(cartItem);
      console.log('Sản phẩm đã được thêm vào giỏ hàng:', response);
      toast.success('Sản phẩm đã được thêm vào giỏ hàng thành công!', {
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
      setError('');
    } catch (error) {
      toast.error('Lỗi khi thêm sản phẩm vào giỏ hàng: ' + (error.response?.data?.message || error.message), {
        position: 'top-right',
                autoClose: 2000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: false,
                draggable: true,
      });
      setSuccessMessage('');
    }
  };

  if (loading) return <p className="mt-10 text-center text-gray-500">Đang tải...</p>;
  if (error && !product) return <p className="mt-10 text-center text-red-500">{error}</p>;
  if (!product) return <p className="mt-10 text-center text-gray-600">Không tìm thấy sản phẩm.</p>;

  // Parse slug -> sections
  const lines = product.slug.split('\n').map(l => l.trim()).filter(Boolean);
  const sections = [];
  let curr = null;
  lines.forEach(line => {
    if (line.includes(':')) {
      if (curr) sections.push(curr);
      const [label, value] = line.split(':').map(s => s.trim());
      curr = { label, values: value ? [value] : [] };
    } else if (curr) {
      curr.values.push(line);
    }
  });
  if (curr) sections.push(curr);

  // 2 nhóm 6 mục
  const group1 = sections.slice(0, 6);
  const group2 = sections.slice(6, 12);

  // Render nhóm với border-bottom cho mỗi mục
  const renderGroup = group => (
    <div className="mt-2">
      {group.map((sec, i) => (
        <div
          key={i}
          className={`grid grid-cols-[40%_60%] gap-3 py-2 ${
            i < group.length - 1 ? 'border-b border-gray-200' : ''
          }`}
        >
          <span className="font-semibold text-gray-900">{sec.label}:</span>
          <div className="flex flex-col space-y-1 text-blue-600">
            {sec.values.map((v, j) => (
              <span key={j}>{v}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const Accordion = ({ open, onToggle, title, children }) => (
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      <button
        onClick={onToggle}
        className="flex items-center justify-between w-full px-4 py-3 bg-gray-100 hover:bg-gray-200"
      >
        <span className="font-medium text-gray-800">{title}</span>
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="px-4 py-3 bg-white">{children}</div>}
    </div>
  );

  return (
    <div className="px-4 py-10 mx-auto max-w-7xl">
      <ToastContainer />
      <div className="grid grid-cols-1 gap-8 p-6 bg-white shadow-xl md:grid-cols-2 rounded-2xl">
        {/* Ảnh */}
        <div className="flex justify-center">
          <img
            src={product.image}
            alt={product.name}
            className="max-h-[500px] object-contain rounded-2xl shadow-md"
            onError={e => (e.target.src = '/default.jpg')}
          />
        </div>

        {/* Thông tin */}
        <div className="flex flex-col justify-between">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900">{product.name}</h1>

            {/* Giá */}
            <div className="mt-6">
              {product.pricesale ? (
                <div className="flex items-end gap-4">
                  <span className="text-3xl font-extrabold text-red-600">
                    {product.pricesale.toLocaleString('vi-VN')}₫
                  </span>
                  <span className="text-lg text-gray-400 line-through">
                    {product.price.toLocaleString('vi-VN')}₫
                  </span>
                  <span className="px-2 py-1 text-sm font-semibold text-red-600 bg-red-100 rounded animate-pulse">
                    Giá khuyến mãi
                  </span>
                </div>
              ) : (
                <p className="text-3xl font-extrabold text-red-600">
                  {product.price.toLocaleString('vi-VN')}₫
                </p>
              )}
            </div>

            {/* Mô tả */}
            <p className="mt-4 text-lg text-gray-600">{product.description}</p>

            {/* Accordion */}
            <div className="mt-6 space-y-4">
              <Accordion
                open={showConfig}
                onToggle={() => setShowConfig(c => !c)}
                title="Cấu hình & Bộ nhớ"
              >
                {renderGroup(group1)}
              </Accordion>
              <Accordion
                open={showCamera}
                onToggle={() => setShowCamera(c => !c)}
                title="Camera & Pin"
              >
                {renderGroup(group2)}
              </Accordion>
            </div>
          </div>

          {/* Số lượng & Thêm giỏ */}
          <div className="mt-10">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-lg font-medium text-gray-700">Số lượng:</span>
              <div className="flex items-center overflow-hidden border border-gray-300 rounded-xl">
                <button
                  onClick={decrementQuantity}
                  className="px-4 py-2 text-xl font-bold bg-gray-100 hover:bg-gray-200"
                >
                  −
                </button>
                <span className="px-6 py-2 text-lg">{quantity}</span>
                <button
                  onClick={incrementQuantity}
                  className="px-4 py-2 text-xl font-bold bg-gray-100 hover:bg-gray-200"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="flex items-center justify-center w-full gap-2 px-6 py-4 text-lg font-semibold text-white transition-transform shadow-xl bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl hover:scale-105"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.5l1.34 6.68a1.5 1.5 0 001.49 1.32h10.72a1.5 1.5 0 001.49-1.32L21 6H6M16 16a2 2 0 11-4 0 2 2 0 014 0zm-7 0a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              Thêm vào giỏ hàng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}