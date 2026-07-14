import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const PublicLayout = () => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-bg-app text-text-main transition-colors duration-300">
      <Navbar />
      <main className={`flex-1 ${isLandingPage ? '' : 'pt-16'}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
export default PublicLayout;
