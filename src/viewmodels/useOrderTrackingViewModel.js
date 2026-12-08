import { useEffect, useRef, useState } from 'react';
import { subscribeToOrder } from '../repositories/orderRepository';
import { cacheOrderLocally } from '../services/database';

const ORDER_STEPS = [
  { title: 'Order placed', detail: 'Your order has been saved.' },
  { title: 'Preparing', detail: 'The restaurant is preparing the order.' },
  { title: 'Out for delivery', detail: 'The order is on its way.' },
  { title: 'Delivered', detail: 'The order has been delivered.' },
];

function getStatusIndex(status) {
  const value = String(status || '').toLowerCase();
  if (value.includes('deliver')) return 3;
  if (value.includes('out for')) return 2;
  if (value.includes('prepar')) return 1;
  if (value.includes('cancel')) return -1;
  return 0;
}

export default function useOrderTrackingViewModel({ order, address, onOrderUpdate } = {}) {
  const [trackedOrder, setTrackedOrder] = useState(order || null);
  const onOrderUpdateRef = useRef(onOrderUpdate);
  onOrderUpdateRef.current = onOrderUpdate;

  useEffect(() => {
    setTrackedOrder(order || null);
    return subscribeToOrder(order?.id, (update) => {
      setTrackedOrder((current) => {
        if (!current) return current;
        const next = { ...current, status: update.status, updatedAt: update.updatedAt };
        cacheOrderLocally(next).catch((error) => console.warn('The latest order status could not be cached.', error?.code));
        onOrderUpdateRef.current?.(next);
        return next;
      });
    });
  }, [order?.id]);

  const step = getStatusIndex(trackedOrder?.status);
  const statusLabel = trackedOrder?.status || 'Order status unavailable';
  const deliveryAddress = address || order?.deliveryAddress || null;
  const addressLine = [
    deliveryAddress?.street,
    deliveryAddress?.building && `Building ${deliveryAddress.building}`,
    deliveryAddress?.apartment && `Apartment ${deliveryAddress.apartment}`,
  ].filter(Boolean).join(', ');

  return {
    state: {
      reference: trackedOrder?.reference || (trackedOrder?.id ? `AK-${trackedOrder.id.slice(-8).toUpperCase()}` : 'Not available'),
      status: statusLabel,
      step,
      isCancelled: step < 0,
      isDelivered: step === 3,
      steps: ORDER_STEPS,
      recipient: deliveryAddress?.recipient || 'Recipient not set',
      addressLine: addressLine || 'No address provided',
      phone: deliveryAddress?.phone || '',
      createdAt: trackedOrder?.createdAt ? new Date(trackedOrder.createdAt).toLocaleString() : null,
      updatedAt: trackedOrder?.updatedAt ? new Date(trackedOrder.updatedAt).toLocaleString() : null,
      hasOrder: Boolean(trackedOrder?.id),
      title: step < 0 ? 'Order cancelled' : step === 3 ? 'Order delivered' : step === 2 ? 'Your order is on its way' : step === 1 ? 'Your order is being prepared' : 'Order placed',
    },
  };
}
