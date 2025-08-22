import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token'); // Kiểm tra token trong localStorage
  return token ? children : <Navigate to="/login" />; // Nếu có token, render children; nếu không, chuyển hướng đến /login
};

export default PrivateRoute;