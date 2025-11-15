
import React, { useEffect } from 'react';
import { ToastMessage } from '../types';
import { Icons } from './icons';

interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 3000);

    return () => {
      clearTimeout(timer);
    };
  }, [toast, onDismiss]);

  const bgColor = toast.type === 'success' ? 'bg-green-500' : 'bg-red-500';
  const Icon = toast.type === 'success' ? Icons.Success : Icons.Alert;

  return (
    <div
      className={`max-w-xs w-full ${bgColor} text-white rounded-lg shadow-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
    >
      <div className="flex-1 w-0 p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0 pt-0.5">
            <Icon className="h-6 w-6" />
          </div>
          <div className="ml-3 flex-1">
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
        </div>
      </div>
      <div className="flex border-l border-white border-opacity-20">
        <button
          onClick={() => onDismiss(toast.id)}
          className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium hover:bg-white hover:bg-opacity-20 focus:outline-none focus:ring-2 focus:ring-white"
        >
          Close
        </button>
      </div>
    </div>
  );
};


interface ToastContainerProps {
    toasts: ToastMessage[];
    onDismiss: (id: number) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
    return (
        <div
            aria-live="assertive"
            className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-start z-50"
        >
            <div className="w-full flex flex-col items-center space-y-4 sm:items-end">
                {toasts.map((toast) => (
                    <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
                ))}
            </div>
        </div>
    );
}
