import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit } from 'react-icons/fa';
import ProductSaleService from '../service/ProductSaleService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function EditProductSale() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [productSale, setProductSale] = useState({
        pricesale: '',
        datebegin: '',
        dateend: '',
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        const fetchProductSale = async () => {
            try {
                const data = await ProductSaleService.getId(id);
                setProductSale({
                    pricesale: data.pricesale || '',
                    datebegin: data.datebegin ? data.datebegin.split(' ')[0] : '',
                    dateend: data.dateend ? data.dateend.split(' ')[0] : '',
                });
            } catch (err) {
                console.error('Lỗi khi lấy dữ liệu khuyến mãi sản phẩm:', err);
                toast.error('Không tải được thông tin khuyến mãi sản phẩm', { position: 'top-right', autoClose: 3000 });
                setError('Không tải được thông tin khuyến mãi sản phẩm.');
            } finally {
                setLoading(false);
            }
        };
        fetchProductSale();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProductSale(prev => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const errors = {};
        if (!productSale.pricesale) {
            errors.pricesale = 'Vui lòng nhập giá sale.';
        } else if (isNaN(productSale.pricesale) || Number(productSale.pricesale) < 0) {
            errors.pricesale = 'Giá sale phải là số hợp lệ và không âm.';
        }
        if (!productSale.datebegin) {
            errors.datebegin = 'Vui lòng chọn ngày bắt đầu.';
        }
        if (!productSale.dateend) {
            errors.dateend = 'Vui lòng chọn ngày kết thúc.';
        }
        if (productSale.datebegin && productSale.dateend) {
            if (new Date(productSale.datebegin) > new Date(productSale.dateend)) {
                errors.dateend = 'Ngày kết thúc phải sau ngày bắt đầu.';
            }
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleUpdateProductSale = async (e) => {
        e.preventDefault();
        setError('');
        setFormErrors({});

        if (!validateForm()) return;

        const formData = {
            pricesale: Number(productSale.pricesale),
            datebegin: productSale.datebegin,
            dateend: productSale.dateend,
        };

        try {
            await ProductSaleService.update(id, formData);
            toast.success('Cập nhật khuyến mãi thành công!', { position: 'top-right', autoClose: 3000 });
            setTimeout(() => navigate('/productsale'), 3000);
        } catch (err) {
            console.error('Lỗi khi cập nhật khuyến mãi sản phẩm:', err);
            toast.error('Cập nhật không thành công.', { position: 'top-right', autoClose: 3000 });
            setTimeout(() => navigate('/productsale'), 3000);
        }
    };

    if (loading) return <div className="py-10 text-center">Đang tải...</div>;
    if (error) return <div className="py-10 text-center text-red-500">{error}</div>;

    return (
        <div className="max-w-xl p-6 mx-auto mt-10 bg-gray-100 rounded-lg shadow-md">
            <h2 className="mb-6 text-2xl font-semibold text-center text-gray-700">Chỉnh Sửa Khuyến Mãi Sản Phẩm</h2>
            <form onSubmit={handleUpdateProductSale} className="space-y-4">
                <div className="form-group">
                    <label className="block mb-1 text-gray-600">Giá Sale:</label>
                    <input
                        type="number"
                        name="pricesale"
                        value={productSale.pricesale}
                        onChange={handleInputChange}
                        required min="0" step="0.01"
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập giá sale"
                    />
                    {formErrors.pricesale && <div className="mt-1 text-red-500">{formErrors.pricesale}</div>}
                </div>

                <div className="form-group">
                    <label className="block mb-1 text-gray-600">Ngày Bắt Đầu:</label>
                    <input
                        type="date"
                        name="datebegin"
                        value={productSale.datebegin}
                        onChange={handleInputChange}
                        required
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {formErrors.datebegin && <div className="mt-1 text-red-500">{formErrors.datebegin}</div>}
                </div>

                <div className="form-group">
                    <label className="block mb-1 text-gray-600">Ngày Kết Thúc:</label>
                    <input
                        type="date"
                        name="dateend"
                        value={productSale.dateend}
                        onChange={handleInputChange}
                        required
                        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {formErrors.dateend && <div className="mt-1 text-red-500">{formErrors.dateend}</div>}
                </div>

                <button
                    type="submit"
                    className="flex items-center justify-center w-full p-2 text-white bg-blue-500 rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <FaEdit className="mr-2" /> Cập Nhật
                </button>
            </form>
            <ToastContainer />
        </div>
    );
}