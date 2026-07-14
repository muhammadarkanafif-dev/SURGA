import React, { useState } from 'react';
import { Bell, X, MessageSquare, FileText, ShieldCheck, UserCheck } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    setIsOpen(false);

    // Navigasi sesuai type dan role
    if (notification.type === 'STATUS_UPDATE' || notification.type === 'NEW_COMMENT') {
      // Warga → halaman detail laporan publik
      if (user?.role === 'warga') {
        navigate(`/laporan/${notification.reference_id}`);
      } else {
        // Admin/superadmin → halaman admin detail
        navigate(`/admin/pengaduan/${notification.reference_id}`);
      }
    }
    // ACCOUNT_RESTORED dan ROLE_CHANGED tidak perlu navigasi
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'NEW_COMMENT': return <MessageSquare className="h-4 w-4" />;
      case 'STATUS_UPDATE': return <FileText className="h-4 w-4" />;
      case 'ROLE_CHANGED': return <ShieldCheck className="h-4 w-4" />;
      case 'ACCOUNT_RESTORED': return <UserCheck className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getNotifIconColor = (type) => {
    switch (type) {
      case 'NEW_COMMENT': return 'bg-blue-50 dark:bg-blue-950/20 text-blue-500';
      case 'STATUS_UPDATE': return 'bg-primary/10 text-primary';
      case 'ROLE_CHANGED': return 'bg-purple-50 dark:bg-purple-950/20 text-purple-600';
      case 'ACCOUNT_RESTORED': return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600';
      default: return 'bg-slate-50 dark:bg-slate-900 text-text-muted';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl hover:bg-[#F8FAFC] dark:hover:bg-[#1A1A2E] transition-all"
      >
        <Bell className="h-5 w-5 text-[#64748B]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-[#EF4444] text-white text-[10px] font-black rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-12 w-80 bg-white dark:bg-[#16213E] border border-[#E2E8F0] dark:border-[#2A2A4A] rounded-2xl shadow-2xl z-50 max-h-[500px] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-[#E2E8F0] dark:border-[#2A2A4A] flex items-center justify-between">
              <h3 className="text-sm font-black text-[#1A1A2E] dark:text-white">
                Notifikasi
                {unreadCount > 0 && (
                  <span className="ml-2 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-black">
                    {unreadCount} baru
                  </span>
                )}
              </h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[10px] font-bold text-[#2DB8A8] hover:text-[#249F8F]"
                  >
                    Tandai semua
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-lg hover:bg-[#F1F5F9] dark:hover:bg-[#1A1A2E]"
                >
                  <X className="h-4 w-4 text-[#94A3B8]" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="h-10 w-10 text-[#E2E8F0] mx-auto mb-3" />
                  <p className="text-xs font-bold text-[#94A3B8]">Belum ada notifikasi</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`w-full p-4 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#1A1A2E] transition-all border-b border-[#F1F5F9] dark:border-[#2A2A4A] last:border-0 ${
                      !notification.is_read ? 'bg-[#E8FAF8]/50 dark:bg-[#2DB8A8]/10' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-xl shrink-0 ${getNotifIconColor(notification.type)}`}>
                        {getNotifIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-black text-[#1A1A2E] dark:text-white truncate pr-2">
                            {notification.type === 'STATUS_UPDATE' ? 'Update Status' :
                             notification.type === 'NEW_COMMENT' ? 'Komentar Baru' :
                             notification.type === 'ROLE_CHANGED' ? 'Perubahan Role' :
                             notification.type === 'ACCOUNT_RESTORED' ? 'Akun Dipulihkan' : 'Notifikasi'}
                          </p>
                          {!notification.is_read && (
                            <span className="w-2 h-2 bg-[#2DB8A8] rounded-full flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] font-medium text-[#64748B] dark:text-[#CBD5E1] line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-[10px] font-bold text-[#94A3B8] mt-1">
                          {new Date(notification.created_at).toLocaleString('id-ID', {
                            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
