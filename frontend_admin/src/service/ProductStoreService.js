import Api from '../api/Api';

const ProductStoreService = {
    getList: async () => {
        try {
            const response = await Api.get('/api/productstore');
            return response;
        } catch (error) {
            console.error('Lỗi khi lấy danh sách sản phẩm trong kho:', error);
            throw error;
        }
    },
    getId: async (id) => {
        try {
            const response = await Api.get(`/api/productstore/show/${id}`);
            return response;
        } catch (error) {
            console.error(`Lỗi khi lấy sản phẩm trong kho với ID ${id}:`, error);
            throw error;
        }
    },
    update: async (id, productstore) => {
        try {
            const response = await Api.post(`/api/productstore/update/${id}`, productstore);
            return response;
        } catch (error) {
            console.error(`Lỗi khi cập nhật sản phẩm trong kho với ID ${id}:`, error);
            throw error;
        }
    },
    delete: async (id) => {
        try {
            const response = await Api.delete(`/api/productstore/destroy/${id}`);
            return response;
        } catch (error) {
            console.error(`Lỗi khi xóa sản phẩm trong kho với ID ${id}:`, error);
            throw error;
        }
    },
};

export default ProductStoreService;