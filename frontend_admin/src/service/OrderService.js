import Api from "../api/Api";
import { toast } from "react-toastify";

const OrderService = {
  // Lấy danh sách đơn hàng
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
      const response = await Api.get("/api/order", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Get orders response:", response); // Log phản hồi
      return Array.isArray(response) ? response : [];
    } catch (error) {
      handleError(error);
      throw error;
    }
  },
  //
  getOrderById: async (id) => {
    const response = await Api.get(`/api/order/show/${id}`);
    return response;
  },

  // Thêm đơn hàng mới
  addOrder: async (orderData) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.post("/api/order/store", orderData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Add order response:", response); // Log phản hồi
      return response.data;
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Sửa thông tin đơn hàng
  updateOrder: async (orderId, orderData) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.put(`/api/order/update/${orderId}`, orderData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Update order response:", response); // Log phản hồi
      return response.data;
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Xóa đơn hàng
  deleteOrder: async (orderId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.delete(`/api/order/destroy/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      console.log("Delete order response:", response); // Log phản hồi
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
      toast.error("Bạn không có quyền truy cập. Vui lòng kiểm tra lại.");
    } else if (status === 401) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } else if (status === 404) {
      toast.error("Đơn hàng không tồn tại.");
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

export default OrderService;