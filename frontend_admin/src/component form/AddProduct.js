import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";

const AddProduct = () => {
  const [product, setProduct] = useState({
    name: "",
    category_id: "",
    description: "",
    slug: "",
    price: "",
    priceroot: "",
    quantity: "",
    image: null,
  });

  const [imageFile, setImageFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
          setTimeout(() => navigate("/login"), 2000);
          return;
        }

        const response = await axios.get("http://127.0.0.1:8000/api/category", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("Danh mục nhận được:", response.data);

        // Xử lý các cấu trúc API khác nhau
        let categoryData = response.data;
        // Thử các trường phổ biến
        if (response.data.data && Array.isArray(response.data.data)) {
          categoryData = response.data.data;
        } else if (response.data.categories && Array.isArray(response.data.categories)) {
          categoryData = response.data.categories;
        } else if (Array.isArray(response.data)) {
          categoryData = response.data;
        }

        if (Array.isArray(categoryData)) {
          setCategories(categoryData);
        } else {
          console.warn("Dữ liệu danh mục không phải mảng:", categoryData);
          setCategories([]);
          toast.error("Dữ liệu danh mục không hợp lệ.");
        }
      } catch (err) {
        console.error("Lỗi khi lấy danh sách danh mục:", err);
        setCategories([]);
        toast.error("Không thể lấy danh sách danh mục. Vui lòng kiểm tra API.");
      }
    };

    fetchCategories();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isNaN(product.price) || product.price <= 0) {
      toast.error("Giá phải là số dương.");
      return;
    }
    if (isNaN(product.quantity) || product.quantity < 0) {
      toast.error("Số lượng phải là số không âm.");
      return;
    }
    if (!product.category_id) {
      toast.error("Vui lòng chọn danh mục.");
      return;
    }

    const formData = new FormData();
    formData.append("name", product.name);
    formData.append("description", product.description);
     formData.append("slug", product.slug);
    formData.append("price", product.price);
    formData.append("priceroot", product.priceroot);
    formData.append("quantity", product.quantity);
    formData.append("category_id", product.category_id);
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
        setTimeout(() => navigate("/login"), 2000);
        return;
      }

      const response = await axios.post(
        "http://127.0.0.1:8000/api/product/store",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Tạo sản phẩm thành công!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: false,
        progress: undefined,
      });

      setTimeout(() => {
        navigate("/product");
      }, 2000);

      setProduct({
        name: "",
        description: "",
        slug: "",
        price: "",
        priceroot: "",
        quantity: "",
        category_id: "",
      });
      setImageFile(null);
    } catch (err) {
      console.error("Lỗi khi tạo sản phẩm:", err);
      const errorMessage =
        err.response?.data?.message ||
        (err.response?.status === 403
          ? "Bạn không có quyền thêm sản phẩm."
          : "Lỗi khi tạo sản phẩm. Vui lòng kiểm tra dữ liệu.");
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 3000,
         hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: false,
        progress: undefined,
      });
    }
  };

  const handleCancel = () => {
    navigate("/product");
  };

  return (
    <div className="max-w-xl p-6 mx-auto mt-10 bg-white shadow-xl rounded-xl">
      <h2 className="mb-4 text-2xl font-bold">Thêm Sản Phẩm Mới</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium">Tên sản phẩm</label>
          <input
            type="text"
            name="name"
            value={product.name}
            onChange={handleChange}
            required
            placeholder="Nhập tên sản phẩm"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block font-medium">Mô tả</label>
          <textarea
            name="description"
            value={product.description}
            onChange={handleChange}
            required
            placeholder="Nhập mô tả sản phẩm"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block font-medium">Chi tiết</label>
          <textarea
            name="slug"
            value={product.slug}
            onChange={handleChange}
            required
            placeholder="Nhập chi tiết sản phẩm"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block font-medium">Giá Bán</label>
          <input
            type="number"
            name="price"
            value={product.price}
            onChange={handleChange}
            required
            placeholder="Nhập giá sản phẩm"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block font-medium">Giá Nhập</label>
          <input
            type="number"
            name="priceroot"
            value={product.priceroot}
            onChange={handleChange}
            required
            placeholder="Nhập giá nhập"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block font-medium">Số lượng</label>
          <input
            type="number"
            name="quantity"
            value={product.quantity}
            onChange={handleChange}
            required
            placeholder="Nhập số lượng"
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block font-medium">Danh mục</label>
          <select
            name="category_id"
            value={product.category_id}
            onChange={handleChange}
            required
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Chọn danh mục</option>
            {categories.length > 0 ? (
              categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))
            ) : (
              <option disabled>Không có danh mục nào</option>
            )}
          </select>
        </div>

        <div>
          <label className="block font-medium">Hình ảnh</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700 focus:ring-2"
          >
            Thêm sản phẩm
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 text-white bg-gray-600 rounded hover:bg-gray-700 focus:ring-2"
          >
            Thoát
          </button>
        </div>
      </form>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
    </div>
  );
};

export default AddProduct;