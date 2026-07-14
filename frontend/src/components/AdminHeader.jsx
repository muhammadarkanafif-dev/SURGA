import React from 'react';
import { NotificationBell } from './NotificationBell';

export const AdminHeader = ({ title }) => {
  return (
    <div className="flex items-center justify-between mb-8">
      <h1 className="text-2xl font-black text-[#1A1A2E] dark:text-white">{title}</h1>
      <NotificationBell />
    </div>
  );
};

export default AdminHeader;
