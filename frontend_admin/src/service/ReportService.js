import axios from "axios";

const ReportService = {
    getRevenueReport: async (fromDate = new Date().toISOString().split('T')[0], toDate = new Date().toISOString().split('T')[0]) => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/doanh-thu', {
                params: { from_date: fromDate, to_date: toDate }
            });
            return response.data; // Trả về toàn bộ response (doanh_thu và san_pham_da_ban)
        } catch (error) {
            console.error('Lỗi khi lấy doanh thu:', error.response ? error.response.data : error.message);
            throw new Error(error.response?.data?.message || 'Không thể lấy doanh thu');
        }
    }
};

export default ReportService;