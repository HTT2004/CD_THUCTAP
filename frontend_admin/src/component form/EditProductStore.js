import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit } from 'react-icons/fa';
import ProductStoreService from '../service/ProductStoreService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function EditProductStore() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [productStore, setProductStore] = useState({
        priceroot: '',
        dateimport: '',
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        const fetchProductStore = async () => {
            try {
                const data = await ProductStoreService.getId(id);
                if (data) {
                    setProductStore({
                        priceroot: data.priceroot || '',
                        dateimport: data.dateimport ? data.dateimport.split(' ')[0] : '',
                        name: data.product?.name || '',
                    });
                } else {
                    throw new Error('Không tìm thấy thông tin sản phẩm trong kho');
                }
            } catch (err) {
                setError(
                    err.response?.status === 404
                        ? `Không tìm thấy sản phẩm trong kho với ID ${id}.`
                        : 'Không thể tải thông tin sản phẩm trong kho. Vui lòng thử lại sau.'
                );
            } finally {
                setLoading(false);
            }
        };
        fetchProductStore();
    }, [id]);

    const handleInputChange = e => {
        const { name, value } = e.target;
        setProductStore(prev => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const errors = {};
        if (!productStore.priceroot) {
            errors.priceroot = 'Vui lòng nhập giá gốc.';
        } else if (isNaN(productStore.priceroot) || Number(productStore.priceroot) < 0) {
            errors.priceroot = 'Giá gốc phải là số không âm.';
        }
        if (!productStore.dateimport) {
            errors.dateimport = 'Vui lòng nhập ngày nhập kho.';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleUpdateProductStore = async e => {
        e.preventDefault();
        setError('');
        setFormErrors({});

        if (!validateForm()) return;

        const formData = {
            priceroot: Number(productStore.priceroot),
            dateimport: productStore.dateimport,
        };

        try {
            await ProductStoreService.update(id, formData);
            toast.success('Cập nhật thành công!', {
                position: "top-right",
                autoClose: 3000,
            });
            setTimeout(() => {
                navigate('/productstore');
            }, 3000);
        } catch (err) {
            const errorMessage = 
                err.response?.data?.error ||
                err.response?.data?.message ||
                'Cập nhật không thành công.';
            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 3000,
            });
            setTimeout(() => {
                navigate('/productstore');
            }, 3000);
        }
    };

    if (loading) return <div className="py-10 text-center">Đang tải dữ liệu...</div>;
    if (error) return (
        <div className="py-10 text-center text-red-500">
            {error}
            <button
                onClick={() => navigate('/productstore')}
                className="px-4 py-2 mt-4 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
                Quay lại danh sách
            </button>
        </div>
    );

    return (
        <div className="max-w-xl p-6 mx-auto mt-10 bg-white rounded-lg shadow-md">
            <h2 className="mb-6 text-2xl font-semibold text-center text-gray-800">
                Chỉnh sửa sản phẩm trong kho
            </h2>
            {productStore.name && (
                <div className="mb-4">
                    <h3 className="text-lg font-medium text-gray-700">
                        Sản phẩm: {productStore.name}
                    </h3>
                </div>
            )}
            <form onSubmit={handleUpdateProductStore} className="space-y-6">
                <div>
                    <label className="block mb-1 font-medium text-gray-700">
                        Giá gốc:
                    </label>
                    <input
                        type="number"
                        name="priceroot"
                        value={productStore.priceroot}
                        onChange={handleInputChange}
                        required min="0" step="0.01"
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập giá gốc"
                    />
                    {formErrors.priceroot && (
                        <div className="mt-1 text-sm text-red-500">{formErrors.priceroot}</div>
                    )}
                </div>

                <div>
                    <label className="block mb-1 font-medium text-gray-700">
                        Ngày nhập kho:
                    </label>
                    <input
                        type="date"
                        name="dateimport"
                        value={productStore.dateimport}
                        onChange={handleInputChange}
                        required
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    {formErrors.dateimport && (
                        <div className="mt-1 text-sm text-red-500">{formErrors.dateimport}</div>
                    )}
                </div>

                <button
                    type="submit"
                    className="flex items-center justify-center w-full p-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
                >
                    <FaEdit className="mr-2" /> Cập nhật sản phẩm
                </button>
            </form>

            <ToastContainer />
        </div>
    );
}
