import Api from "../api/Api";

const ContactService = {
    // Lấy danh sách liên hệ
    getList: async () => {
        const token = localStorage.getItem("token");
        const response = await Api.get("/api/contact", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    },
    getContactById: async (id) => {
        const token = localStorage.getItem("token");
        const response = await Api.get(`/api/contact/show/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    },
    updateContact: async (id, contactData) => {
        const token = localStorage.getItem("token");
        const response = await Api.post(`/api/contact/update/${id}`, contactData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',  // Send data as JSON
            },
        });
        console.log(response);
        return response.data;
    },
    addContact: async (contactData) => {
        const token = localStorage.getItem("token");
        const response = await Api.post("/api/contact/store", contactData, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    },
    deleteContact: async (id) => {
        const token = localStorage.getItem("token");
        const response = await Api.delete(`/api/contact/destroy/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    }
    
};

export default ContactService;
