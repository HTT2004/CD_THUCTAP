import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-routing-machine';
import 'leaflet-control-geocoder/dist/Control.Geocoder.css';
import 'leaflet-control-geocoder';
import ContactService from '../service/ContactService';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom amethyst icon for origin
const amethystIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [28, 46],
  iconAnchor: [14, 46],
  popupAnchor: [1, -38],
  shadowSize: [46, 46],
});

// Custom emerald icon for destination
const emeraldIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [28, 46],
  iconAnchor: [14, 46],
  popupAnchor: [1, -38],
  shadowSize: [46, 46],
});

const center = [10.847519, 106.779989];

// Fixed destination: 77/15 Tân Lập 2, Hiệp Phú, Thủ Đức
const defaultDestination = {
  lat: 10.847519,
  lng: 106.779989,
  popupContent: (
    <div className="text-sm font-bold">
      Địa chỉ: 77/15 Tân Lập 2, Hiệp Phú, Thủ Đức, TP.HCM
      <br />
      Tọa độ: {10.847519.toFixed(5)}, {106.779989.toFixed(5)}
    </div>
  ),
};

// Hover marker component
function HoverMarker({ position, icon, popupContent }) {
  const markerRef = useRef();

  const eventHandlers = {
    mouseover: () => {
      if (markerRef.current) {
        markerRef.current.openPopup();
      }
    },
    mouseout: () => {
      if (markerRef.current) {
        markerRef.current.closePopup();
      }
    },
  };

  return (
    <Marker
      position={position}
      icon={icon}
      eventHandlers={eventHandlers}
      ref={markerRef}
    >
      <Popup className="custom-popup">
        <div className="p-4 text-sm font-bold text-gray-900 border shadow-2xl bg-white/95 backdrop-blur-lg rounded-2xl border-white/30">
          {popupContent}
        </div>
      </Popup>
    </Marker>
  );
}

// Location selector component with reverse geocoding using Nominatim
function LocationSelector({ origin, setOrigin }) {
  const map = useMap();

  useMapEvents({
    click(e) {
      const { latlng } = e;
      fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latlng.lat}&lon=${latlng.lng}&accept-language=vi&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'MyContactApp/1.0 (your-email@example.com)', // Thay bằng email của bạn
          },
        }
      )
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log('Nominatim Reverse geocoding response:', data);
          if (data && data.display_name) {
            const address = data.display_name;
            const popupContent = (
              <div className="text-sm font-bold">
                Địa chỉ: {address}
                <br />
                Tọa độ: {latlng.lat.toFixed(5)}, {latlng.lng.toFixed(5)}
              </div>
            );
            setOrigin({ ...latlng, popupContent }); // Luôn đặt origin mới
          } else {
            toast.error('Không thể lấy thông tin địa chỉ!', {
              position: 'top-right',
              autoClose: 3000,
            });
          }
        })
        .catch((error) => {
          console.error('Nominatim Reverse geocoding error:', error);
          toast.error(`Lỗi khi lấy thông tin địa chỉ: ${error.message}`, {
            position: 'top-right',
            autoClose: 3000,
          });
        });
    },
  });

  return null;
}

// Routing component
function Routing({ origin, destination, setRouteInfo }) {
  const map = useMap();
  const routingControlRef = useRef(null);
  const routeLabelRef = useRef(null);

  useEffect(() => {
    if (!origin || !destination) return;

    if (routingControlRef.current) {
      map.removeControl(routingControlRef.current);
      if (routeLabelRef.current) {
        map.removeLayer(routeLabelRef.current);
        routeLabelRef.current = null;
      }
    }

    routingControlRef.current = L.Routing.control({
      waypoints: [L.latLng(origin.lat, origin.lng), L.latLng(destination.lat, destination.lng)],
      routeWhileDragging: true,
      showAlternatives: false,
      lineOptions: {
        styles: [{ color: '#A78BFA', weight: 8, opacity: 0.9 }],
      },
      createMarker: () => null,
    }).addTo(map);

    routingControlRef.current.on('routesfound', (e) => {
      const route = e.routes[0];
      const summary = route.summary;

      const distanceKm = (summary.totalDistance / 1000).toFixed(2);
      const durationMin = Math.floor(summary.totalTime / 60);

      setRouteInfo({
        distance: distanceKm,
        duration: durationMin,
      });

      if (routeLabelRef.current) {
        map.removeLayer(routeLabelRef.current);
      }

      const line = route.coordinates;
      const midIndex = Math.floor(line.length / 2);
      const midLatLng = line[midIndex];

      const html = `
        <div style="
          background: linear-gradient(135deg, rgba(167, 139, 250, 0.95), rgba(139, 92, 246, 0.95));
          color: white;
          padding: 10px 20px;
          border-radius: 40px;
          font-weight: 800;
          font-size: 17px;
          white-space: nowrap;
          box-shadow: 0 10px 24px rgba(0,0,0,0.4);
          transform: translate(-50%, -50%);
          border: 2px solid rgba(255,255,255,0.4);
          text-shadow: 0 2px 4px rgba(0,0,0,0.2);
        ">
          ${distanceKm} km | ${durationMin} phút
        </div>
      `;

      const icon = L.divIcon({
        className: '',
        html,
        iconSize: null,
      });

      routeLabelRef.current = L.marker(midLatLng, { icon, interactive: false }).addTo(map);
    });

    return () => {
      if (routingControlRef.current) {
        map.removeControl(routingControlRef.current);
        routingControlRef.current = null;
      }
    };
  }, [origin, destination, map, setRouteInfo]);

  return null;
}

// Geocoder control component using Nominatim
function GeocoderControl({ setOrigin }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const geocoder = L.Control.geocoder({
      defaultMarkGeocode: false,
      geocoder: new L.Control.Geocoder.Nominatim({
        geocodingQueryParams: {
          'accept-language': 'vi',
          countrycodes: 'vn',
          addressdetails: 1,
        },
      }),
      placeholder: 'Nhập điểm xuất phát (ví dụ: 123 Đường ABC, TP.HCM)',
      errorMessage: 'Không tìm thấy địa chỉ!',
    })
      .on('markgeocode', (e) => {
        console.log('Nominatim Geocoding result:', e.geocode);
        const center = e.geocode.center;
        const address = e.geocode.name;
        const popupContent = (
          <div className="text-sm font-bold">
            Địa chỉ: {address}
            <br />
            Tọa độ: {center.lat.toFixed(5)}, {center.lng.toFixed(5)}
          </div>
        );

        map.setView(center, 16);
        setOrigin({ lat: center.lat, lng: center.lng, popupContent }); // Luôn đặt origin mới
      })
      .on('geocode', (e) => {
        if (!e.results || e.results.length === 0) {
          toast.error('Không tìm thấy địa chỉ!', {
            position: 'top-right',
            autoClose: 3000,
          });
        }
      })
      .addTo(map);

    return () => {
      geocoder.remove();
    };
  }, [map, setOrigin]);

  return null;
}

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [origin, setOrigin] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);

  // Fixed destination
  const destination = defaultDestination;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formattedPhone = formData.phone.replace(/\D/g, '');
    const updatedFormData = { ...formData, phone: formattedPhone };

    try {
      await ContactService.add(updatedFormData);
      toast.success('Thêm liên hệ thành công!', {
        position: 'top-right',
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: true,
      });
      setFormData({ name: '', email: '', phone: '', address: '' });
      setErrorMessage('');
    } catch (error) {
      console.error('Lỗi khi thêm liên hệ:', error);
      toast.error('Có lỗi xảy ra, vui lòng thử lại!', {
        position: 'top-right',
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: true,
      });
      setSuccessMessage('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-8 overflow-hidden bg-gradient-to-br from-purple-50 via-indigo-50 to-teal-50">
      {/* Particle Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="particle-glow" style={{ left: '10%', top: '15%', animationDelay: '0s' }}></div>
        <div className="particle-glow" style={{ left: '25%', top: '45%', animationDelay: '1s' }}></div>
        <div className="particle-glow" style={{ left: '50%', top: '30%', animationDelay: '2s' }}></div>
        <div className="particle-glow" style={{ left: '75%', top: '65%', animationDelay: '3s' }}></div>
        <div className="particle-glow" style={{ left: '90%', top: '25%', animationDelay: '4s' }}></div>
      </div>

      <div className="z-10 flex flex-col w-full overflow-hidden border bg-blue-500/10 max-w-7xl backdrop-blur-3xl rounded-3xl shadow-3xl md:flex-row border-white/40">
        {/* Form Section */}
        <div className="w-full p-12 md:w-1/2 bg-gradient-to-br from-purple-100/50 to-indigo-100/50">
          <h1 className="mb-5 text-4xl font-extrabold tracking-tight text-center text-blue-800 md:text-5xl drop-shadow-lg">
            Thêm Liên Hệ
          </h1>
          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="relative group">
              <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-700 transition-colors group-hover:text-purple-600">
                Họ và tên
              </label>
              <div className="absolute inset-y-0 left-0 flex items-center pt-8 pl-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400 transition-colors group-hover:text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full pl-12 pr-4 py-3.5 bg-white/80 border border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-purple-300 focus:border-purple-500 transition-all duration-300 placeholder-gray-400 hover:shadow-lg hover:border-purple-300 group-hover:ring-2 group-hover:ring-purple-200"
                placeholder="Nhập họ và tên"
              />
            </div>
            <div className="relative group">
              <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-700 transition-colors group-hover:text-purple-600">
                Email
              </label>
              <div className="absolute inset-y-0 left-0 flex items-center pt-8 pl-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400 transition-colors group-hover:text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l9-6 9 6v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                </svg>
              </div>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full pl-12 pr-4 py-3.5 bg-white/80 border border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-purple-300 focus:border-purple-500 transition-all duration-300 placeholder-gray-400 hover:shadow-lg hover:border-purple-300 group-hover:ring-2 group-hover:ring-purple-200"
                placeholder="Nhập email"
              />
            </div>
            <div className="relative group">
              <label htmlFor="phone" className="block mb-2 text-sm font-medium text-gray-700 transition-colors group-hover:text-purple-600">
                Số điện thoại
              </label>
              <div className="absolute inset-y-0 left-0 flex items-center pt-8 pl-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400 transition-colors group-hover:text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="w-full pl-12 pr-4 py-3.5 bg-white/80 border border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-purple-300 focus:border-purple-500 transition-all duration-300 placeholder-gray-400 hover:shadow-lg hover:border-purple-300 group-hover:ring-2 group-hover:ring-purple-200"
                placeholder="Nhập số điện thoại"
              />
            </div>
            <div className="relative group">
              <label htmlFor="address" className="block mb-2 text-sm font-medium text-gray-700 transition-colors group-hover:text-purple-600">
                Địa chỉ
              </label>
              <div className="absolute inset-y-0 left-0 flex items-center pt-8 pl-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400 transition-colors group-hover:text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L12 12m0 0l-5.657 5.657M12 12V3m0 9l5.657-5.657M12 12L6.343 6.343" />
                </svg>
              </div>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                required
                className="w-full pl-12 pr-4 py-3.5 bg-white/80 border border-gray-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-purple-300 focus:border-purple-500 transition-all duration-300 placeholder-gray-400 hover:shadow-lg hover:border-purple-300 group-hover:ring-2 group-hover:ring-purple-200"
                placeholder="Nhập địa chỉ"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full px-8 py-4 text-lg font-bold text-white transition-all duration-300 transform shadow-xl bg-gradient-to-r from-purple-700 to-indigo-700 rounded-2xl hover:from-purple-800 hover:to-indigo-800 focus:outline-none focus:ring-4 focus:ring-purple-400 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1 hover:shadow-2xl group"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="w-6 h-6 mr-3 text-white animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Đang gửi...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  Thêm liên hệ
                </span>
              )}
            </button>
          </form>
          {successMessage && (
            <div className="flex items-center justify-center p-5 mt-8 space-x-3 border shadow-md bg-emerald-100/80 backdrop-blur-lg rounded-2xl text-emerald-800 animate-glow-in border-emerald-200/50">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <p className="text-lg font-semibold">{successMessage}</p>
            </div>
          )}
          {errorMessage && (
            <div className="flex items-center justify-center p-5 mt-8 space-x-3 border shadow-md bg-rose-100/80 backdrop-blur-lg rounded-2xl text-rose-800 animate-glow-in border-rose-200/50">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <p className="text-lg font-semibold">{errorMessage}</p>
            </div>
          )}
        </div>

        {/* Map Section */}
        <div className="flex flex-col w-full p-12 space-y-8 md:w-1/2">
          <div className="relative overflow-hidden border bg-white/95 backdrop-blur-3xl rounded-3xl shadow-3xl border-white/40">
            <MapContainer
              center={center}
              zoom={16}
              scrollWheelZoom={true}
              style={{ height: '600px', width: '100%' }}
            >
              <TileLayer
                attribution='© OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {origin && (
                <HoverMarker
                  position={[origin.lat, origin.lng]}
                  icon={amethystIcon}
                  popupContent={origin.popupContent}
                />
              )}

              <HoverMarker
                position={[destination.lat, destination.lng]}
                icon={emeraldIcon}
                popupContent={destination.popupContent}
              />

              <LocationSelector
                origin={origin}
                setOrigin={setOrigin}
              />

              <Routing origin={origin} destination={destination} setRouteInfo={setRouteInfo} />

              <GeocoderControl setOrigin={setOrigin} />
            </MapContainer>
            <div className="absolute p-4 border shadow-xl top-6 left-6 bg-white/95 backdrop-blur-lg rounded-2xl border-white/30 animate-slide-in">
              <p className="text-sm font-bold text-gray-800">
                Nhấn hoặc tìm kiếm để chọn điểm xuất phát
              </p>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}