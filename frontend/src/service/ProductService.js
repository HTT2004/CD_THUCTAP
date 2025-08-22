import Api from "../api/Api";

const ProductService = {
    // Lấy danh sách sản phẩm
    getList: async () => {
        try {
            return await Api.get('product'); // Kiểm tra endpoint
        } catch (error) {
            console.error("Error fetching product list:", error);
            throw error;
        }
    },

    // Lấy sản phẩm theo ID
    getId: async (id) => {
        try {
            return await Api.get(`product/show/${id}`);
        } catch (error) {
            console.error(`Error fetching product with ID ${id}:`, error);
            throw error;
        }
    },

    // Thêm sản phẩm mới
    add: async (product) => {
        try {
            return await Api.post('product/store', product);
        } catch (error) {
            console.error("Error adding new product:", error);
            throw error;
        }
    },

    // Cập nhật thông tin sản phẩm theo ID
    update: async (id, product) => {
        try {
            return await Api.post(`product/update/${id}`, product); // Sử dụng PUT thay vì POST
        } catch (error) {
            console.error(`Error updating product with ID ${id}:`, error);
            throw error;
        }
    },

    // Xóa sản phẩm
    delete: async (id) => {
        try {
            return await Api.get(`/delete/${id}`); // Đảm bảo API.delete sử dụng phương thức DELETE
        } catch (error) {
            console.error(`Error deleting product with ID ${id}:`, error);
            throw error;
        }
    },

    product_new: async (limit) => {
        return await Api.get(`product/new/${limit}`);
    },

    product_sale: async (limit) => {
        return await Api.get(`product/sale/${limit}`);
    },
    product_bestseller: async (limit) => {
        return await Api.get(`product/bestseller/${limit}`);
    },
    getProductsByCategory: async (categoryId) => {
        return await Api.get(`product/category/${categoryId}`);
    },
    getProductsByBrand: async (brandId) => {
        return await Api.get(`product/brand/${brandId}`);
    },
    product_all: async (category_id, brand_id, price_min, price_max) => {
        return await Api.get(`products_all/${category_id}/${brand_id}/${price_min}/${price_max}`);
    },
    getRelatedProducts: async (productId, categoryId) => {
        try {
            return await Api.get(`product/related/${productId}?categoryId=${categoryId}`);
        } catch (error) {
            console.error(`Error fetching related products for product ID ${productId}:`, error);
            throw error; 
        }
    },
}

export default ProductService;