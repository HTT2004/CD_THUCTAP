import Api from "../api/Api";
import { toast } from "react-toastify";

const UserService = {
  // Lấy danh sách người dùng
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
      const response = await Api.get("/api/user", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      return response ; // Trả về danh sách người dùng
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Lấy thông tin người dùng theo ID
  getUserById: async (userId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.get(`/api/user/show/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      return response; // Trả về thông tin người dùng
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Thêm người dùng mới (đăng ký)
  createUser: async (userData) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.post("/api/user/register", userData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      return response; // Trả về { message, email }
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Cập nhật thông tin người dùng
  updateUser: async (userId, userData) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      const response = await Api.put(`/api/user/update/${userId}`, userData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      return response.data; // Trả về thông tin người dùng đã cập nhật
    } catch (error) {
      handleError(error);
      throw error;
    }
  },

  // Xóa người dùng
  deleteUser: async (userId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      throw new Error("No token found");
    }
    try {
      await Api.delete(`/api/user/destroy/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      return { success: true }; // Trả về xác nhận xóa thành công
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
    console.error("API error:", status, data);
    if (status === 403) {
      toast.error("Bạn không có quyền truy cập. Vui lòng kiểm tra lại.");
    } else if (status === 401) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
    } else if (status === 404) {
      toast.error("Người dùng không tồn tại.");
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

export default UserService;