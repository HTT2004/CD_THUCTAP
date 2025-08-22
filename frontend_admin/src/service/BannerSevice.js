import Api from "../api/Api";
import { toast } from "react-toastify";

const BannerService = {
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
            const response = await Api.get("/api/banner", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log("Get banners response:", response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    addBanner: async (bannerData, imageFile) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const formData = new FormData();
            formData.append("name", bannerData.name); // Gửi trực tiếp name
            formData.append("description", bannerData.description); // Gửi trực tiếp description
            if (imageFile) {
                formData.append("image", imageFile); // Gửi file ảnh
            }

            const response = await Api.post("/api/banner/store", formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    // Không cần đặt Content-Type, axios tự xử lý
                },
            });
            console.log("Add banner response:", response);
            return response;
        } catch (error) {
            console.error("Error response:", error.response?.data);
            throw error.response?.data || error;
        }
    },

   getBannerById: async (id) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.get(`/api/banner/show/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log(`Get banner ${id} response:`, response);
            return response.banner;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    updateBanner: async (id, bannerData, imageFile) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const formData = new FormData();
            formData.append("name", bannerData.name);
            formData.append("description", bannerData.description);
            if (imageFile) {
                formData.append("image", imageFile);
            }

            const response = await Api.post(`/api/banner/update/${id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            console.log(`Update banner ${id} response:`, response);
            return response;
        } catch (error) {
            handleError(error);
            throw error;
        }
    },

    deleteBanner: async (bannerId) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
            throw new Error("No token found");
        }
        try {
            const response = await Api.delete(`/api/banner/destroy/${bannerId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            console.log(`Delete banner ${bannerId} response:`, response);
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
            toast.error("Quảng cáo không tồn tại.");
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

export default BannerService;