import Api from "../api/Api";
import { toast } from "react-toastify";

const ProductService = {
    getList: async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.get("/api/product", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("Danh sách sản phẩm:", response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    getProductById: async (productId) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.get(`/api/product/show/${productId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log(`Sản phẩm ${productId}:`, response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    getProductsByCategory: async (categoryId) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.get(`/api/product/category/${categoryId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log(`Sản phẩm theo danh mục ${categoryId}:`, response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    createProduct: async (productData) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.post("/api/product/store", productData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("Tạo sản phẩm:", response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    updateProduct: async (productId, updatedProductData) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.post(`/api/product/update/${productId}`, updatedProductData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log(`Cập nhật sản phẩm ${productId}:`, response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    deleteProduct: async (productId) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.delete(`/api/product/destroy/${productId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log(`Xóa sản phẩm ${productId} thành công`);
            return response; // Trả về response
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    
};

const handleError = (error) => {
    if (error.response) {
        const { status, data } = error.response;
        console.error("API error:", status, data);
        if (status === 403) {
            toast.error("Bạn không có quyền truy cập. Vui lòng kiểm tra lại.");
        } else if (status === 401) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
        } else if (status === 404) {
            toast.error("Sản phẩm không tồn tại.");
        } else if (status === 400) {
            toast.error(data.message || "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.");
        } else {
            toast.error(data.message || "Lỗi server. Vui lòng thử lại sau.");
        }
    } else if (error.message.includes("Network Error")) {
        toast.error("Không thể kết nối đến server. Kiểm tra backend hoặc CORS.");
    } else {
        toast.error("Lỗi không xác định: " + error.message);
    }
};

export default ProductService;