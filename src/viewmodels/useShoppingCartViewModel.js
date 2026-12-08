import { useMemo } from 'react';

export default function useShoppingCartViewModel({ cartItems = [], groupParticipants = [], userName = 'You', isGroupOrder = false } = {}) {
  const ownTotal = useMemo(() => cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0), [cartItems]);
  const othersTotal = useMemo(() => groupParticipants.reduce((sum, person) => sum + (person.items || []).reduce((amount, item) => amount + Number(item.price || 0) * Number(item.quantity || 0), 0), 0), [groupParticipants]);
  return {
    state: {
      ownTotal,
      othersTotal,
      groupTotal: ownTotal + othersTotal,
      hasItems: cartItems.length > 0 || (isGroupOrder && groupParticipants.length > 0),
      participantLabel: `${cartItems.length} item type${cartItems.length === 1 ? '' : 's'}`,
      userName,
    },
  };
}
