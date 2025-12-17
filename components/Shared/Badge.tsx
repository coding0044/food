import React from 'react';
import { OrderStatus } from '../../types';

interface BadgeProps {
  status: OrderStatus;
}

export const Badge: React.FC<BadgeProps> = ({ status }) => {
  const styles = {
    [OrderStatus.PENDING]: "bg-yellow-100 text-yellow-800",
    [OrderStatus.PREPARING]: "bg-blue-100 text-blue-800",
    [OrderStatus.READY_FOR_PICKUP]: "bg-purple-100 text-purple-800",
    [OrderStatus.OUT_FOR_DELIVERY]: "bg-orange-100 text-orange-800",
    [OrderStatus.DELIVERED]: "bg-green-100 text-green-800",
    [OrderStatus.CANCELLED]: "bg-red-100 text-red-800",
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};