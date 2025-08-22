import Api from "../api/Api";

const ContactService = {
    getList: async () => {
        return await Api.get('contact');
    },
    getId: async (id) => {
        return await Api.get(`contact/show/${id}`);
    },
    add: async (contact) => {
        return await Api.post('contact/store', contact);
    },
    // Sửa đổi hàm update
    update: async (id, contact) => {
        return await Api.post(`contact/update/${id}`, contact);
    },
    getDeleted: async (id) => {
        return await Api.get(`contact/destroy/${id}`);
    }
}

export default ContactService;