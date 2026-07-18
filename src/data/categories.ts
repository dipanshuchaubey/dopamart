export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export const categories: Category[] = [
  { id: 'all', name: 'All', emoji: '✨' },
  { id: 'electronics', name: 'Electronics', emoji: '📱' },
  { id: 'sneakers', name: 'Sneakers', emoji: '👟' },
  { id: 'fashion', name: 'Fashion', emoji: '👕' },
  { id: 'accessories', name: 'Accessories', emoji: '💎' },
];
