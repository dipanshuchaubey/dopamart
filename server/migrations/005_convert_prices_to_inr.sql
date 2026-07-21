-- Convert product prices from USD to INR (1 USD ≈ 96 INR)
-- Only run update if prices look like USD (< 10000)
UPDATE products 
SET price = ROUND(price * 96), 
    original_price = ROUND(original_price * 96) 
WHERE price < 5000;
