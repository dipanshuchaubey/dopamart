CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    emoji TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    price NUMERIC NOT NULL,
    original_price NUMERIC NOT NULL,
    discount NUMERIC NOT NULL,
    rating NUMERIC NOT NULL,
    review_count INTEGER NOT NULL,
    emoji TEXT NOT NULL,
    gradient TEXT NOT NULL,
    category_id TEXT NOT NULL REFERENCES categories(id),
    description TEXT NOT NULL,
    colors JSONB NOT NULL DEFAULT '[]',
    sizes JSONB NOT NULL DEFAULT '[]',
    badge TEXT
);

CREATE TABLE IF NOT EXISTS cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    selected_color TEXT NOT NULL DEFAULT '',
    selected_size TEXT NOT NULL DEFAULT '',
    coupon_applied BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS wishlist_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT NOT NULL REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code TEXT NOT NULL UNIQUE,
    total NUMERIC NOT NULL,
    status TEXT NOT NULL DEFAULT 'Processing',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    selected_color TEXT NOT NULL DEFAULT '',
    selected_size TEXT NOT NULL DEFAULT '',
    price_at_purchase NUMERIC NOT NULL
);
