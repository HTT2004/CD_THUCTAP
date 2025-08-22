import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Api from "../api/Api"; // Import instance Api

const EditProduct = () => {
    const [product, setProduct] = useState({
        id: 0,
        name: "",
        description: "",
        slug: "",
        price: "",
        quantity: "",
        categoryId: "",
        image: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
    const fetchCategoriesAndProduct = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.", {
                    position: "top-right",
                    autoClose: 2000,
                });
                setTimeout(() => navigate("/login"), 2000);
                return;
            }

            // Lấy danh sách danh mục
            try {
                const categoriesResponse = await Api.get("/api/category", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                console.log("Categories response:", categoriesResponse);
                const categoryData = categoriesResponse.categories || [];
                setCategories(categoryData);
                if (categoryData.length === 0) {
                    toast.warn("Không có danh mục nào trong hệ thống.", {
                        position: "top-right",
                        autoClose: 3000,
                    });
                }
            } catch (catError) {
                console.error("Lỗi khi lấy danh mục:", catError);
                toast.error("Không thể tải danh mục.", {
                    position: "top-right",
                    autoClose: 3000,
                });
                setCategories([]);
            }

            // Lấy thông tin sản phẩm
            try {
                const productResponse = await Api.get(`/api/product/show/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                console.log("Product response:", productResponse);
                if (!productResponse.product) {
                    throw new Error("Không nhận được dữ liệu sản phẩm từ server.");
                }
                const productData = productResponse.product;
                setProduct({
                    id: productData.id,
                    name: productData.name || "",
                    description: productData.description || "",
                    slug: productData.slug || "",
                    price: productData.price || "",
                    quantity: productData.quantity || "",
                    categoryId: String(productData.category_id || ""),
                    image: productData.image || "",
                });
            } catch (prodError) {
                console.error("Lỗi khi lấy sản phẩm:", prodError);
                toast.error("Không thể tải sản phẩm.", {
                    position: "top-right",
                    autoClose: 3000,
                });
                setError("Không thể tải thông tin sản phẩm.");
            }
        } finally {
            setLoading(false);
        }
    };

    fetchCategoriesAndProduct();
    }, [id, navigate]);
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setProduct((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleImageChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (isNaN(product.price) || product.price <= 0) {
            toast.error("Giá phải là số dương.", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }
        if (isNaN(product.quantity) || product.quantity < 0) {
            toast.error("Số lượng phải là số không âm.", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }
        if (!product.categoryId) {
            toast.error("Vui lòng chọn danh mục.", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }

        const formData = new FormData();
        formData.append("name", product.name);
        formData.append("description", product.description);
        formData.append("slug", product.slug);
        formData.append("price", product.price);
        formData.append("quantity", product.quantity);
        formData.append("category_id", product.categoryId);
        if (imageFile) {
            formData.append("image", imageFile);
        }

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.", {
                    position: "top-right",
                    autoClose: 2000,
                });
                setTimeout(() => navigate("/login"), 2000);
                return;
            }

            const response = await Api.post(`/api/product/update/${product.id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });
            console.log("Update product response:", response.data);

            toast.success("Cập nhật sản phẩm thành công!", {
                position: "top-right",
                autoClose: 2000,
            });
            setTimeout(() => navigate("/product"), 2000);
        } catch (err) {
            console.error("Lỗi khi cập nhật sản phẩm:", {
                message: err.message,
                code: err.code,
                response: err.response ? {
                    status: err.response.status,
                    data: err.response.data,
                } : null,
            });
            const errorMessage =
                err.response?.data?.message ||
                (err.code === "ERR_NETWORK"
                    ? "Không thể kết nối đến server. Vui lòng kiểm tra backend."
                    : "Lỗi khi cập nhật sản phẩm.");
            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 3000,
            });
            setError(errorMessage);

            if (err.response?.status === 401 || err.response?.status === 403) {
                setTimeout(() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login");
                }, 3000);
            }
        }
    };

    const handleCancel = () => {
        navigate("/product");
    };

    if (loading) {
        return <div className="text-center">Đang tải...</div>;
    }

    return (
        <div className="container max-w-3xl p-6 mx-auto mt-10 bg-white shadow-xl rounded-xl">
            <ToastContainer position="top-right" autoClose={3000} />
            <h2 className="mb-6 text-2xl font-bold text-center">Chỉnh sửa sản phẩm</h2>

            {error && <div className="mb-4 text-center text-red-600">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-lg">Tên sản phẩm</label>
                    <input
                        type="text"
                        name="name"
                        value={product.name}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-lg">Mô tả</label>
                    <textarea
                        name="description"
                        value={product.description}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-lg">Chi tiết</label>
                    <textarea
                        name="slug"
                        value={product.slug}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-lg">Giá</label>
                    <input
                        type="number"
                        name="price"
                        value={product.price}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-lg">Số lượng</label>
                    <input
                        type="number"
                        name="quantity"
                        value={product.quantity}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-lg">Danh mục</label>
                    <select
                        name="categoryId"
                        value={product.categoryId}
                        onChange={handleChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    >
                        {categories.length > 0 ? (
                            categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))
                        ) : (
                            <option disabled>Không có danh mục nào</option>
                        )}
                    </select>
                </div>

                {product.image && (
                    <div>
                        <label className="block text-lg">Ảnh hiện tại</label>
                        <img
                            src={product.image}
                            alt={product.name || "Product Image"}
                            className="object-cover w-16 h-16 mb-4 rounded-lg"
                            onError={(e) => {
                                e.target.src = "/fallback-image.jpg";
                            }}
                        />
                    </div>
                )}

                <div>
                    <label className="block text-lg">Chọn ảnh mới</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="flex justify-start mt-6 space-x-4">
                    <button
                        type="submit"
                        className="px-6 py-3 text-white transition duration-300 bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                        Cập nhật sản phẩm
                    </button>
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="px-4 py-2 text-white bg-gray-600 rounded hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                        Thoát
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProduct;