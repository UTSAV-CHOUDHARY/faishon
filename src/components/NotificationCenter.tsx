import React from 'react';
import { BellRing, Check, Send, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NotificationCenter: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    notifications,
    unreadCount,
    browserPushPermission,
    wsConnected,
    markNotificationRead,
    dismissNotification,
    requestBrowserPushPermission,
    pushLiveNotification,
  } = useAuth();

  return (
    <div
      role="dialog"
      aria-label="Real-time notifications"
      className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-12 w-[calc(100vw-24px)] sm:w-[360px] bg-[#FAF8F4] border border-[#DCD4C6] rounded-xl shadow-xl z-50 overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#E6DFD2] flex items-center justify-between bg-[#F4EFE6]">
        <div>
          <p className="text-xs font-semibold text-[#14291E] tracking-wide">
            Club Push Dispatch ({unreadCount} unread)
          </p>
          <p className="text-[11px] text-[#6A655C]">
            {wsConnected ? 'Live stream active' : 'Reconnecting dispatch...'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notifications"
          className="p-1.5 rounded-md text-[#5C584F] hover:text-[#14291E] hover:bg-[#E7E0D3] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Browser Push Opt-In & Live Test Bar */}
      <div className="px-4 py-2.5 bg-[#F8F5EE] border-b border-[#E6DFD2] flex items-center justify-between gap-2">
        {browserPushPermission !== 'granted' ? (
          <button
            type="button"
            onClick={() => void requestBrowserPushPermission()}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#14291E] hover:underline cursor-pointer"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>
              {browserPushPermission === 'denied'
                ? 'Browser Push Blocked'
                : 'Enable Browser Push Alerts'}
            </span>
          </button>
        ) : (
          <span className="text-[11px] text-[#14291E] font-medium">
            Browser Push Active
          </span>
        )}
        <button
          type="button"
          onClick={() =>
            void pushLiveNotification({
              title: 'Live Club Concierge',
              message: 'Thermal Suite cedar sauna warmed to 88°C at Sarojini Nagar Market. Quiet hours open.',
              category: 'club',
            })
          }
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#14291E] text-[#F4EFE6] text-[11px] font-medium hover:bg-[#1E3B2C] cursor-pointer"
        >
          <Send className="w-3 h-3" />
          <span>Test Push</span>
        </button>
      </div>

      {/* Notification List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-[#EDE7DA]">
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-[#6A655C]">
              No club alerts yet. Book a class, reserve a tour, or trigger a live push above.
            </p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`px-4 py-3 transition-colors ${
                item.read ? 'bg-[#FAF8F4]' : 'bg-[#F0ECE2]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-[#6A655C] mb-0.5">
                    <span className="uppercase tracking-wider">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.createdAtLabel}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#1A1D19] truncate">{item.title}</p>
                  <p className="text-xs text-[#5C584F] mt-0.5 leading-relaxed">{item.message}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => void markNotificationRead(item.id)}
                      title="Mark as read"
                      className="p-1 rounded text-[#14291E] hover:bg-[#E2DACE] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void dismissNotification(item.id)}
                    title="Dismiss"
                    className="p-1 rounded text-[#7A7469] hover:text-[#1A1D19] hover:bg-[#E2DACE] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const LiveToastStack: React.FC = () => {
  const { toasts, dismissToast } = useAuth();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-32px)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-[#14291E] text-[#F4EFE6] rounded-xl px-4 py-3.5 shadow-xl border border-[#294838] flex items-start justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#B8C4B9] mb-0.5">
              {toast.category} dispatch
            </p>
            <p className="text-xs font-semibold text-white">{toast.title}</p>
            <p className="text-xs text-[#DCD8CE] mt-0.5 leading-snug">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss alert"
            className="text-[#B8C4B9] hover:text-white p-1 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
