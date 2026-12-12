import { useState } from 'react';
import { COMPARE_LIMIT, getCompareIds, saveCompareIds } from '../services/productApi';

// Quản lý danh sách so sánh
export function useCompare(products, initialIds) {
  const [ids, setIds] = useState(() => initialIds || getCompareIds());
  const [message, setMessage] = useState('');

  const items = ids
      .map((cid) => products.find((p) => String(p.id) === cid))
      .filter(Boolean);

  const update = (next) => {
    setIds(next);
    saveCompareIds(next);
    setMessage('');
    return next;
  };

  const has = (id) => ids.includes(String(id));

  const add = (p) => {
    if (has(p.id)) return ids;
    if (items.length > 0 && items[0].category !== p.category) {
      setMessage('Chỉ so sánh được các sản phẩm cùng danh mục.');
      return ids;
    }
    if (ids.length >= COMPARE_LIMIT) {
      setMessage(`Chỉ so sánh tối đa ${COMPARE_LIMIT} sản phẩm.`);
      return ids;
    }
    return update([...ids, String(p.id)]);
  };

  const remove = (id) => update(ids.filter((cid) => cid !== String(id)));
  const toggle = (p) => (has(p.id) ? remove(p.id) : add(p));
  const clear = () => update([]);

  return { ids, items, has, add, remove, toggle, clear, message, setMessage };
}
