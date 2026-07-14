import React, { useEffect } from 'react';
import { Bell, CheckCircle2, MessageSquare, Info, Trash2, CheckCheck, AlertTriangle, AlertCircle } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { formatDistanceToNow } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export const Notifikasi = () => {
  const { notifications, loading, markAsRead, markAllAsRead } = useNotifications();

  const getNotifIcon = (type) => {
    switch (type) {
      case 'STATUS_UPDATE': return { icon: CheckCircle2, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/20" };
      case 'NEW_COMMENT': return { icon: MessageSquare, color: "text-teal-500 bg-teal-50 dark:bg-teal-950/20" };
      case 'HOAX_FLAG': return { icon: AlertTriangle, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/20" };
      case 'AUTO_HOAX': return { icon: AlertCircle, color: "text-red-500 bg-red-50 dark:bg-red-950/20" };
      default: return { icon: Info, color: "text-slate-500 bg-slate-50 dark:bg-slate-900/40" };
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display text-text-main">Notifikasi Saya</h2>
          <p className="text-xs text-text-muted">Pemberitahuan perubahan status laporan Anda secara real-time</p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/5 rounded-xl transition-colors"
          >
            <CheckCheck size={16} /> Tandai Semua Dibaca
          </button>
        )}
      </div>

      <div className="rounded-xl border border-border-custom bg-bg-card p-6 shadow-sm divide-y divide-border-custom">
        {notifications.length > 0 ? notifications.map((n) => {
          const { icon: Icon, color } = getNotifIcon(n.type);
          return (
            <div
              key={n.id}
              onClick={() => !n.is_read && markAsRead(n.id)}
              className={`py-4 flex gap-4 first:pt-0 last:pb-0 group cursor-pointer transition-colors ${!n.is_read ? 'bg-primary/5 -mx-6 px-6 first:rounded-t-xl last:rounded-b-xl' : ''}`}
            >
              <div className={`rounded-full p-2.5 shrink-0 h-10 w-10 flex items-center justify-center ${color} ${!n.is_read ? 'ring-2 ring-primary/20' : ''}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-1">
                <p className={`text-sm leading-relaxed ${!n.is_read ? 'text-text-main font-bold' : 'text-text-muted'}`}>
                  {n.message}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-[10px] text-text-muted">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true, locale: idLocale })}
                  </p>
                  {!n.is_read && <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse"></span>}
                </div>
              </div>
            </div>
          );
        }) : (
          <div className="py-12 text-center space-y-4">
            <Bell className="mx-auto h-12 w-12 text-text-muted/30" />
            <p className="text-sm text-text-muted font-medium">Belum ada notifikasi untuk Anda.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifikasi;
