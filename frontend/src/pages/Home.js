import React from 'react';
import Banner from '../components/Banner';
import Productsale from '../components/Productsale';
import Productbestseller from '../components/Productbestseller';
import ProductNew from '../components/Productnew';
export default function Home() {
  return (
    <>
        <Banner/>
        <ProductNew/>
        {/* Divider */}
            <div className="mx-auto max-w-7xl">
                <hr className="my-8 border-t-2 border-gray-300" />
            </div>
        <Productsale/>
        {/* Divider */}
            <div className="mx-auto max-w-7xl">
                <hr className="my-8 border-t-2 border-gray-300" />
            </div>
        <Productbestseller/>
    </>
  );
}
