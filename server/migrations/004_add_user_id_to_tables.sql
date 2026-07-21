-- Add user_id column to cart_items, wishlist_items, orders
-- Nullable because existing rows (if any) won't have a user_id
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id);
ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id);

-- Indexes for efficient per-user queries
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items (user_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_items_user_id ON wishlist_items (user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders (user_id);
