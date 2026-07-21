-- Add image_url column to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Update existing products with image_url and INR pricing (converted 1 USD ~ 96 INR)
UPDATE products SET 
    price = 43104, original_price = 52704,
    image_url = 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80'
WHERE id = 'airpods-max';

UPDATE products SET 
    price = 10560, original_price = 14400,
    image_url = 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80'
WHERE id = 'nike-dunk-low';

UPDATE products SET 
    price = 239904, original_price = 268704,
    image_url = 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'
WHERE id = 'macbook-pro';

UPDATE products SET 
    price = 70080, original_price = 81600,
    image_url = 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80'
WHERE id = 'gucci-ace';

UPDATE products SET 
    price = 47904, original_price = 57504,
    image_url = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'
WHERE id = 'dyson-airwrap';

UPDATE products SET 
    price = 28320, original_price = 37920,
    image_url = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80'
WHERE id = 'off-white-tee';

UPDATE products SET 
    price = 15648, original_price = 20448,
    image_url = 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'
WHERE id = 'ray-ban-wayfarer';

UPDATE products SET 
    price = 67104, original_price = 76704,
    image_url = 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80'
WHERE id = 'ps5-pro';

UPDATE products SET 
    price = 188160, original_price = 211200,
    image_url = 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80'
WHERE id = 'lv-neverfull';

UPDATE products SET 
    price = 22080, original_price = 28800,
    image_url = 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80'
WHERE id = 'yeezy-350';

UPDATE products SET 
    price = 76704, original_price = 86304,
    image_url = 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
WHERE id = 'apple-watch-ultra';

UPDATE products SET 
    price = 85920, original_price = 100800,
    image_url = 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80'
WHERE id = 'balenciaga-speed';

UPDATE products SET 
    price = 36384, original_price = 41184,
    image_url = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
WHERE id = 'bose-qc-ultra';

UPDATE products SET 
    price = 123840, original_price = 144000,
    image_url = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'
WHERE id = 'prada-re-nylon';

UPDATE products SET 
    price = 24960, original_price = 31680,
    image_url = 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80'
WHERE id = 'tom-ford-oud';

UPDATE products SET 
    price = 17280, original_price = 21120,
    image_url = 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80'
WHERE id = 'jordan-1-retro';

-- Insert additional products for expanded listing
INSERT INTO products (id, name, brand, price, original_price, discount, rating, review_count, emoji, gradient, category_id, description, colors, sizes, badge, image_url) VALUES
    ('rolex-submariner', 'Submariner Date', 'Rolex', 1055000, 1200000, 12, 4.9, 1420, '⌚', 'linear-gradient(145deg, #064e3b 0%, #022c22 100%)', 'accessories', 'The reference timepiece among modern luxury diving watches. Oystersteel case with Cerachrom bezel in black ceramic.', '["Oystersteel","Yellow Gold/Steel"]', '["41mm"]', 'LIMITED', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'),
    ('sony-wh1000xm5', 'WH-1000XM5 Headphones', 'Sony', 29990, 34990, 14, 4.8, 5120, '🎧', 'linear-gradient(145deg, #1e293b 0%, #0f172a 100%)', 'electronics', 'Industry-leading noise cancelling with two processors and 8 microphones. Specially engineered driver unit for exceptional audio.', '["Black","Silver","Midnight Blue"]', '["One Size"]', 'HOT', 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80'),
    ('supreme-hoodie', 'Box Logo Hooded Sweatshirt', 'Supreme', 38400, 48000, 20, 4.7, 890, '🧥', 'linear-gradient(145deg, #881337 0%, #4c0519 100%)', 'fashion', 'Heavyweight fleece hooded sweatshirt with embroidered box logo on chest. Signature classic streetwear essential.', '["Heather Grey","Black","Red","Navy"]', '["S","M","L","XL"]', 'LIMITED', 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'),
    ('ipad-pro-m4', 'iPad Pro 13" M4', 'Apple', 129900, 149900, 13, 4.9, 2340, '📱', 'linear-gradient(145deg, #334155 0%, #1e293b 100%)', 'electronics', 'The thinnest Apple product ever. Break-through Ultra Retina XDR display powered by the groundbreaking M4 chip.', '["Space Black","Silver"]', '["256GB","512GB","1TB"]', 'NEW', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80'),
    ('travis-scott-jordan', 'Air Jordan 1 Low Travis Scott', 'Jordan', 115000, 140000, 18, 4.9, 3100, '👟', 'linear-gradient(145deg, #78350f 0%, #451a03 100%)', 'sneakers', 'Featuring reverse oversized Swoosh design and Cactus Jack detailing. Premium nubuck and suede construction.', '["Reverse Mocha","Olive","Medium Olive"]', '["US 8","US 9","US 10","US 11"]', 'HOT', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80')
ON CONFLICT (id) DO UPDATE SET 
    image_url = EXCLUDED.image_url,
    price = EXCLUDED.price,
    original_price = EXCLUDED.original_price;
