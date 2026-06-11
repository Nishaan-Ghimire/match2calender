import React from 'react';
import { CheckCircle, Info, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../hooks/useToast';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onClose }) => {
  return (
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full">
      {toasts.map((toast) => {
        let bgColor = 'bg-[#12121a]/95 border-emerald-500/50 shadow-[0_4px_30px_rgba(16,185,129,0.15)]';
        let textColor = 'text-emerald-400';
        let Icon = CheckCircle;

        if (toast.type === 'error') {
          bgColor = 'bg-[#12121a]/95 border-rose-500/50 shadow-[0_4px_30px_rgba(244,63,94,0.15)]';
          textColor = 'text-rose-400';
          Icon = AlertCircle;
        } else if (toast.type === 'info') {
          bgColor = 'bg-[#12121a]/95 border-indigo-500/50 shadow-[0_4px_30px_rgba(108,99,255,0.15)]';
          textColor = 'text-indigo-400';
          Icon = Info;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md transition-all duration-300 animate-slide-in ${bgColor}`}
          >
            <div className={`p-1 rounded-lg ${textColor} bg-opacity-10 bg-current`}>
              <Icon className="w-5 h-5 flex-shrink-0" />
            </div>
            <div className="flex-1 pt-0.5">
              <p className="text-sm font-medium text-[#f0f0f5]">{toast.message}</p>
            </div>
            <button
              onClick={() => onClose(toast.id)}
              className="p-1 rounded-lg text-gray-500 hover:text-gray-300 transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
