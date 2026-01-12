'use client';

import { useEffect, useState } from 'react';
import { Alert } from '@heroui/alert';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const colorMap = {
    success: 'success',
    error: 'danger',
    info: 'default',
  } as const;

  return (
    <div className="fixed top-4 right-4 z-50 min-w-[300px]">
      <Alert
        color={colorMap[type]}
        variant="flat"
        title={type === 'success' ? '成功' : type === 'error' ? '错误' : '提示'}
        onClose={onClose}
      >
        {message}
      </Alert>
    </div>
  );
}
