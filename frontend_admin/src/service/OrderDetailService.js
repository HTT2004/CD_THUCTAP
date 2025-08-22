import Api from "../api/Api";
import { toast } from "react-toastify";

const OrderDetailService = {
  // Lấy tất cả chi tiết đơn hàng
  getAll: async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.get("/api/orderdetail", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Get all order details response:", response);
      return Array.isArray(response) ? response : [];
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Lấy chi tiết đơn hàng theo ID
  getProductById: async (id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.get(`/api/orderdetail/show/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Get order detail by id response:", response);
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Lấy chi tiết đơn hàng theo orderId
  getOrderDetails: async (orderId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.get(`/api/orderdetail/order/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Get order details by orderId response:", response);
      return Array.isArray(response) ? response : [];
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Thêm chi tiết đơn hàng
  add: async (data) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.post("/api/orderdetail/store", data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Add order detail response:", response);
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Cập nhật chi tiết đơn hàng
  update: async (id, data) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.put(`/api/orderdetail/update/${id}`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Update order detail response:", response);
      return response;
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Xóa chi tiết đơn hàng
  delete: async (id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.delete(`/api/orderdetail/destroy/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Delete order detail response:", response);
      return { success: true };
    } catch (error) {
      handleError(error);
      throw error;
    }
  },
};

// Hàm xử lý lỗi chung
const handleError = (error) => {
  if (error.response) {
    const { status, data } = error.response;
    console.error("API error:", { status, data });
    if (status === 403) {
      toast.error("Bạn không có quyền truy cập chi tiết đơn hàng. Vui lòng kiểm tra quyền.");
    } else if (status === 401) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } else if (status === 404) {
      toast.error("Chi tiết đơn hàng không tồn tại.");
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

export default OrderDetailService;