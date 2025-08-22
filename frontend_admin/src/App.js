import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Category from './components/Category';
import User from './components/User';
import Product from './components/Product';
import Order from './components/Order';
import AddCategory from './component form/AddCategory';
import EditCategory from './component form/EditCategory';
import AddProduct from './component form/AddProduct';
import EditProduct from './component form/EditProduct';
import OrderDetail from './components/OrderDetail';
import Login from './components/Login';
import PrivateRoute from './PrivateRoute';
import Brand from './components/Brand';
import AddBrand from './component form/AddBrand';
import EditBrand from './component form/EditBrand';
import Banner from './components/Banner';
import AddBanner from './component form/AddBanner';
import EditBanner from './component form/EditBanner';
import ChatComponent from './components/ChatComponent';
import Contact from './components/Contact';
import EditContact from './component form/EditContact';
import ProductStore from './components/ProductStore';
import ProductSale from './components/ProductSale';
import EditProductSale from './component form/EditProductSale';
import EditProductStore from './component form/EditProductStore';
import EditOrder from './component form/EditOrder';

const Layout = ({ children }) => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <div className="flex min-h-screen bg-gray-100">
      {!isLoginPage && <Sidebar />}
      <div className="flex-grow p-6">
        {children}
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Layout><Login /></Layout>} />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route
          path="/dashboard"
          element={
            <Layout>
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/category"
          element={
            <Layout>
              <PrivateRoute>
                <Category />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/category/add"
          element={
            <Layout>
              <PrivateRoute>
                <AddCategory />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/category/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditCategory />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/brand"
          element={
            <Layout>
              <PrivateRoute>
                <Brand />
              </PrivateRoute>
            </Layout>
          }
        />
         <Route
          path="/brand/add"
          element={
            <Layout>
              <PrivateRoute>
                <AddBrand/>
              </PrivateRoute>
            </Layout>
          }
        />
         <Route
          path="/brand/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditBrand/>
              </PrivateRoute>
            </Layout>
          }
        />
         <Route
          path="/contact"
          element={
            <Layout>
              <PrivateRoute>
                <Contact />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/contact/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditContact />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/product"
          element={
            <Layout>
              <PrivateRoute>
                <Product />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/product/add"
          element={
            <Layout>
              <PrivateRoute>
                <AddProduct />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/product/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditProduct />
              </PrivateRoute>
            </Layout>
          }
        />
         <Route
          path="/productstore"
          element={
            <Layout>
              <PrivateRoute>
                <ProductStore />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/productstore/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditProductStore />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/productsale"
          element={
            <Layout>
              <PrivateRoute>
                <ProductSale />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/productsale/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditProductSale />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/banner"
          element={
            <Layout>
              <PrivateRoute>
                <Banner />
              </PrivateRoute>
            </Layout>
          }
        />
         <Route
          path="/banner/add"
          element={
            <Layout>
              <PrivateRoute>
                <AddBanner />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/banner/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditBanner />
              </PrivateRoute>
            </Layout>
          }
        /> 
        <Route
          path="/user"
          element={
            <Layout>
              <PrivateRoute>
                <User />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/order/edit/:id"
          element={
            <Layout>
              <PrivateRoute>
                <EditOrder />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/order"
          element={
            <Layout>
              <PrivateRoute>
                <Order />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/orderdetail/order/:orderId"
          element={
            <Layout>
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            </Layout>
          }
        />
        <Route
          path="/chat"
          element={
            <Layout>
              <PrivateRoute>
                <ChatComponent sender="admin" />
              </PrivateRoute>
            </Layout>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;