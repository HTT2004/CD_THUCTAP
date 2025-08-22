import Api from "../api/Api";
import { toast } from "react-toastify";

const CategoryService = {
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
            const response = await Api.get("/api/category", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("API response:", response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    getCategoryById: async (id) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.get(`/api/category/show/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("API response for id", id, ":", response);
            return response.category;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    addCategory: async (categoryData) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.post("/api/category/store", categoryData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("Created category:", response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    updateCategory: async (id, categoryData) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.post(`/api/category/update/${id}`, categoryData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("Updated category:", response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    deleteCategory: async (categoryId) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.delete(`/api/category/destroy/${categoryId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("Deleted category:", categoryId);
            return response;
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
            toast.error("Danh mục không tồn tại.");
        } else {
            toast.error(data.message || "Lỗi server. Vui lòng thử lại sau.");
        }
    } else if (error.message.includes("Network Error")) {
        toast.error("Không thể kết nối đến server. Kiểm tra backend hoặc CORS.");
    } else {
        toast.error("Lỗi không xác định: " + error.message);
    }
};

export default CategoryService;