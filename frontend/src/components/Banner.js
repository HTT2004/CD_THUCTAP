import React, { useState, useEffect } from 'react';
import BannerService from './../service/BannerService';

const Banner = () => {
  const [banners, setbanners] = useState([]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBanners = async () => {
      setLoading(true);
      try {
        const response = await BannerService.getList();
        console.log("Banner data:", response);
        const data = Array.isArray(response) ? response : response.banners || [];
        setbanners(data); // Backend trả về mảng trực tiếp
        setCurrentBanner(0);
      } catch (error) {
        console.error("Error fetching banners:", error);
        setError("Có lỗi khi lấy dữ liệu banner!");
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [banners]);

  return (
    <div className="relative w-full h-[500px] overflow-hidden">
      {loading ? (
        <div className="flex items-center justify-center w-full h-[500px]">
          <p>Đang tải...</p>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center w-full h-[500px] text-red-500">
          <p>{error}</p>
        </div>
      ) : banners.length > 0 ? (
        <div
          className="relative flex transition-transform duration-500"
          style={{ transform: `translateX(-${currentBanner * 100}%)` }}
        >
          {banners.map((banner, index) => (
            <div className="flex-shrink-0 w-full h-[500px]" key={index}>
              {banner.image && (
                <img
                  src={banner.image} // Sửa URL hình ảnh
                  alt={banner.name || `banner ${index + 1}`}
                  className="object-cover w-full h-full"
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center w-full h-[500px]">
          <p>Không có banner nào.</p>
        </div>
      )}

      <button
        className="absolute p-2 transform -translate-y-1/2 bg-white rounded-full shadow-lg top-1/2 left-4"
        onClick={() => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)}
      >
        ‹
      </button>
      <button
        className="absolute p-2 transform -translate-y-1/2 bg-white rounded-full shadow-lg top-1/2 right-4"
        onClick={() => setCurrentBanner((prev) => (prev + 1) % banners.length)}
      >
        ›
      </button>
    </div>
  );
};

export default Banner;