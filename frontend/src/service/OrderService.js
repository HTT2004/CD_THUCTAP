import Api from "../api/Api";

const OrderService = {
    // Thêm đơn hàng mới
    addOrder: async (orderData, token) => {
        try {
            const response = await Api.post('/order/store', orderData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            return response;
        } catch (error) {
            throw error;
        }
    },

    // Lấy tất cả đơn hàng
    getOrders: async (token) => {
        try {
            const response = await Api.get('/order/', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Lấy chi tiết đơn hàng theo ID
    getOrderById: async (orderId, token) => {
        try {
            const response = await Api.get(`/order/show/${orderId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Cập nhật đơn hàng
    updateOrder: async (orderId, orderData, token) => {
        try {
            const response = await Api.post(`/order/update/${orderId}`, orderData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Xoá đơn hàng
    deleteOrder: async (orderId, token) => {
        try {
            const response = await Api.delete(`/order/destroy/${orderId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getOrdersByUserId: async (userId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Không tìm thấy token xác thực. Vui lòng đăng nhập.');
      }
      const response = await Api.get(`/order/user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw new Error('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      }
      throw new Error(error.response?.data?.message || 'Lỗi khi gọi API lấy đơn hàng');
    }
  },
};

export default OrderService;
