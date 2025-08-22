import Api from '../api/Api';

const ProductSaleService = {
    getList: async () => {
        try {
            const response = await Api.get('/api/productsale');
            return response; // Trả về response.data nếu API bọc trong { data: [...] }
        } catch (error) {
            console.error('Lỗi khi lấy danh sách product sale:', error);
            throw error;
        }
    },
    getId: async (id) => {
        try {
            const response = await Api.get(`/api/productsale/show/${id}`);
            return response;
        } catch (error) {
            console.error(`Lỗi khi lấy product sale với ID ${id}:`, error);
            throw error;
        }
    },
    update: async (id, productsale) => {
        try {
            const response = await Api.post(`/api/productsale/update/${id}`, productsale);
            return response;
        } catch (error) {
            console.error(`Lỗi khi cập nhật product sale với ID ${id}:`, error);
            throw error;
        }
    },
    delete: async (id) => {
        try {
            const response = await Api.delete(`/api/productsale/destroy/${id}`);
            return response;
        } catch (error) {
            console.error(`Lỗi khi xóa product sale với ID ${id}:`, error);
            throw error;
        }
    },
};

export default ProductSaleService;