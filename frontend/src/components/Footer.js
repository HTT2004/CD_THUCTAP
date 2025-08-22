import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <div className="text-black bg-white border-t border-gray-200 shadow-inner">
      <footer className="font-sans tracking-wide">
        <div className="px-6 mx-auto max-w-7xl py-14 sm:px-10">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
            
            {/* Logo & Mô tả */}
            <div className="space-y-4 lg:col-span-2">
              <Link to="/" className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-cyan-400 drop-shadow">
                THẮNG STORE
              </Link>
              <p className="max-w-md p-4 text-sm leading-relaxed text-gray-600 shadow-sm bg-gray-50 rounded-xl">
              THẮNG STORE xin chào các bạn! Chúc các bạn có một trải nghiệm vui vẻ. Xin cảm ơn!
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="mb-4 text-lg font-semibold text-gray-900">Navigation</h4>
              <ul className="space-y-3 text-sm">
                <li><Link to="/" className="transition-colors hover:text-blue-600">Trang Chủ</Link></li>
                <li><Link to="/product" className="transition-colors hover:text-blue-600">Sản Phẩm</Link></li>
                <li><Link to="/contact" className="transition-colors hover:text-blue-600">Liên Hệ</Link></li>
              </ul>
            </div>

            {/* Follow Us */}
            <div>
              <h4 className="mb-4 text-lg font-semibold text-gray-900">Follow Us</h4>
              <ul className="flex gap-4">
                <li>
                  <a href="https://www.facebook.com/ht.thw279" target="_blank" rel="noopener noreferrer">
                    <svg className="w-6 h-6 transition fill-gray-500 hover:fill-blue-600" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 5 3.66 9.12 8.44 9.88v-7H8v-2.88h2.44V9.5c0-2.4 1.44-3.72 3.62-3.72 1.05 0 2.14.18 2.14.18v2.36h-1.2c-1.18 0-1.55.73-1.55 1.48v1.76h2.64l-.42 2.88h-2.22v7C18.34 21.12 22 17 22 12z" />
                    </svg>
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/htthang.09?igsh=anRxNGJtd2Q0anl0&utm_source=qr" target="_blank" rel="noopener noreferrer">
                    <svg className="w-6 h-6 transition fill-gray-500 hover:fill-pink-500" viewBox="0 0 24 24">
                      <path d="M7 2C4.243 2 2 4.243 2 7v10c0 2.757 2.243 5 5 5h10c2.757 0 5-2.243 5-5V7c0-2.757-2.243-5-5-5H7zm10 2c1.654 0 3 1.346 3 3v10c0 1.654-1.346 3-3 3H7c-1.654 0-3-1.346-3-3V7c0-1.654 1.346-3 3-3h10zm-5 3c-2.206 0-4 1.794-4 4s1.794 4 4 4 4-1.794 4-4-1.794-4-4-4zm0 2c1.103 0 2 .897 2 2s-.897 2-2 2-2-.897-2-2 .897-2 2-2zm4.5-1.5a1.5 1.5 0 11-3.001.001A1.5 1.5 0 0116.5 5.5z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a href="https://zalo.me/0326347289" target="_blank" rel="noopener noreferrer">
                    <svg className="w-6 h-6 transition fill-gray-500 hover:fill-cyan-500" viewBox="0 0 24 24">
                      <path d="M2 12C2 6.477 6.477 2 12 2c5.523 0 10 4.477 10 10 0 2.954-1.32 5.602-3.4 7.4L12 22l-6.6-2.6C3.32 17.602 2 14.954 2 12z"/>
                    </svg>
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h4 className="mb-4 text-lg font-semibold text-gray-900">Contact Us</h4>
              <ul className="space-y-3 text-sm text-gray-600">
                <li><Link to="/contact" className="transition-colors hover:text-blue-600">77/15 Tân Lập 2, Hiệp Phú, Thủ Đức</Link></li>
                <li><a href="mailto:huynhthanhthang4@gmail.com" className="hover:text-blue-600">huynhthanhthang4@gmail.com</a></li>
                <li><a href="tel:+84901399485" className="hover:text-blue-600">+84 326 347 289</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="py-5 text-center border-t border-gray-200 bg-gradient-to-r from-red-500 to-blue-500">
          <p className="text-sm font-bold text-white">© 2025 THẮNG STORE. Hello World.</p>
        </div>
      </footer>
    </div>
  )
}
