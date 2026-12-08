import { useMemo } from 'react';

export default function useGroupOrderSummaryViewModel({ cartItems = [], groupCartItems = [], isGroupOrder = false, userId, userName = 'You' } = {}) {
  const people = useMemo(() => {
    if (!isGroupOrder) return [{ id: userId || 'you', name: userName, items: cartItems }];
    const otherMembers = groupCartItems.filter((item) => item.userId !== userId);
    const ownItems = cartItems.map((item) => ({ ...item, userId, userName }));
    const source = [...otherMembers, ...ownItems];
    const byUser = new Map();
    for (const item of source) {
      const id = item.userId || userId || 'you';
      const current = byUser.get(id) || { id, name: id === userId ? userName : (item.userName || 'Participant'), items: [] };
      current.items.push(item);
      byUser.set(id, current);
    }
    if (!byUser.has(userId || 'you')) byUser.set(userId || 'you', { id: userId || 'you', name: userName, items: [] });
    return [...byUser.values()];
  }, [cartItems, groupCartItems, isGroupOrder, userId, userName]);
  const participants = people.map((person) => ({
    ...person,
    total: person.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
  }));
  const subtotal = participants.reduce((sum, person) => sum + person.total, 0);
  return { state: { participants, subtotal, total: subtotal } };
}
