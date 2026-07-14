import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const WargaLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-bg-app text-text-main transition-colors duration-300">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-24 pb-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
export default WargaLayout;
