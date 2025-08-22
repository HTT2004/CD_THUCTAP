import React, { useEffect, useState } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ContactService from './../service/ContactService';

const Contact = () => {
  const [contacts, setContacts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const contactsPerPage = 7;

  useEffect(() => {
    (async () => {
      try {
        const result = await ContactService.getList();
        console.log("Kết quả từ API:", result);

        if (Array.isArray(result)) {
          setContacts(result);
        } else {
          console.error("Kết quả không phải là một mảng:", result);
          setContacts([]);
        }
      } catch (error) {
        console.error("Có lỗi xảy ra khi lấy dữ liệu:", error);
        setContacts([]);
        toast.error("Không thể tải danh sách liên hệ. Vui lòng thử lại.", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
        });
      }
    })();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa liên hệ này?')) {
      try {
        await ContactService.deleteContact(id);
        setContacts((prevContacts) => prevContacts.filter(contact => contact.id !== id));

        toast.success('Xóa liên hệ thành công!', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
        });
      } catch (error) {
        console.error("Lỗi khi xóa liên hệ:", error);
        toast.error('Có lỗi xảy ra khi xóa liên hệ. Vui lòng thử lại.', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
        });
      }
    }
  };

  const indexOfLast = currentPage * contactsPerPage;
  const indexOfFirst = indexOfLast - contactsPerPage;
  const currentContacts = contacts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(contacts.length / contactsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="container p-6 mx-auto">
      <h1 className="flex items-center justify-between mb-6 text-2xl font-semibold text-gray-800">Quản Lý Liên Hệ</h1>
      <div className="overflow-x-auto bg-white rounded-lg shadow-lg">
        <table className="min-w-full leading-normal table-auto">
          <thead>
            <tr className="text-sm text-gray-700 uppercase bg-gray-100">
              <th className="px-6 py-4 font-medium text-left border-b border-gray-200">ID</th>
              <th className="px-6 py-4 font-medium text-left border-b border-gray-200">Tên</th>
              <th className="px-6 py-4 font-medium text-left border-b border-gray-200">Email</th>
              <th className="px-6 py-4 font-medium text-left border-b border-gray-200">Số Điện Thoại</th>
              <th className="px-6 py-4 font-medium text-left border-b border-gray-200">Địa Chỉ</th>
              <th className="px-6 py-4 font-medium text-left border-b border-gray-200">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {currentContacts && currentContacts.length > 0 ? (
              currentContacts.map((contact) => (
                <tr key={contact.id} className="transition duration-200 ease-in-out hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{contact.id}</td>
                  <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{contact.name}</td>
                  <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{contact.email}</td>
                  <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{contact.phone}</td>
                  <td className="px-6 py-4 text-gray-800 border-b border-gray-200">{contact.address}</td>
                  <td className="px-4 py-4 text-sm border-b">
                    <div className="flex justify-center space-x-4">
                      <Link
                        to={`/contact/edit/${contact.id}`}
                        className="flex items-center justify-center px-4 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                      >
                        <FaEdit className="mr-1" />
                        Sửa
                      </Link>
                      <button
                        onClick={() => handleDelete(contact.id)}
                        className="flex items-center justify-center px-4 py-2 text-white bg-red-500 rounded-lg hover:bg-red-600"
                      >
                        <FaTrash className="mr-1" />
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-4 text-center text-gray-500 border-b">
                  Không có liên hệ nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center mt-4 space-x-2">
        <button
          onClick={() => handlePageChange(1)}
          className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
          disabled={currentPage === 1}
        >
          Đầu
        </button>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
          disabled={currentPage === 1}
        >
          Trước
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => handlePageChange(i + 1)}
            className={`px-3 py-1 rounded ${
              currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
          disabled={currentPage === totalPages}
        >
          Sau
        </button>
        <button
          onClick={() => handlePageChange(totalPages)}
          className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
          disabled={currentPage === totalPages}
        >
          Cuối
        </button>
      </div>

      <ToastContainer />
    </div>
  );
};

export default Contact;
