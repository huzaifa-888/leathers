-- Optional starter catalogue (the 6 categories and 9 sample products).
-- Run AFTER schema.sql. Photos are the ones bundled in /public. Edit or delete everything later from /admin.

insert into categories (name, image) values
  ('Men''s Jackets', '/categories/mens.webp'),
  ('Women''s Jackets', '/categories/womens.webp'),
  ('Wallets', '/categories/wallets.webp'),
  ('Handbags', '/categories/handbags.webp'),
  ('Belts', '/categories/belts.webp'),
  ('Accessories', '/categories/accessories.webp')
on conflict (name) do nothing;

insert into products (id, name, category, price, sale, sizes, colors, is_new, best, sold_out, sold_out_sizes, images, description, details) values
  ('rider-jacket', 'Rider Jacket', 'Men''s Jackets', 24500, 21500, array['S','M','L','XL']::text[], array['Black','Dark Brown','Tan']::text[], false, true, false, '{}'::text[], array['/products/rider-jacket.webp']::text[], 'A classic biker silhouette in durable leather, made for everyday wear and years of use.', array['Genuine leather outer','Quilted inner lining','Heavy-duty zip','Two zip pockets and one inner pocket']::text[]),
  ('bomber-jacket', 'Heritage Bomber', 'Men''s Jackets', 22000, null, array['S','M','L','XL']::text[], array['Black','Dark Brown','Tan']::text[], true, false, false, '{}'::text[], array['/products/bomber-jacket.webp']::text[], 'A relaxed cut in rich brown leather. Easy to layer, easy to live in.', array['Genuine leather outer','Stand collar','Front zip closure','Two side zip pockets']::text[]),
  ('moto-jacket', 'Women''s Moto Jacket', 'Women''s Jackets', 23000, null, array['S','M','L','XL']::text[], array['Black','Dark Brown','Tan']::text[], false, true, false, '{}'::text[], array['/products/moto-jacket.webp']::text[], 'A fitted moto jacket with clean lines and a sharp collar, tailored for women.', array['Genuine leather outer','Fitted cut','Asymmetric zip front','Zip cuffs']::text[]),
  ('belted-vest', 'Belted Leather Vest', 'Women''s Jackets', 18500, null, array['S','M','L','XL']::text[], array['Black']::text[], true, false, false, '{}'::text[], array['/products/belted-vest.webp']::text[], 'A sleeveless wrap-style vest with a tie belt. Dress it up or layer it over a knit.', array['Soft leather finish','Tie belt at the waist','Structured shoulders']::text[]),
  ('bifold', 'Classic Bifold Wallet', 'Wallets', 3200, null, null, array['Black','Dark Brown','Tan']::text[], false, true, false, '{}'::text[], array['/products/bifold.webp']::text[], 'A slim bifold wallet that holds cards and cash without the bulk.', array['Genuine leather','Multiple card slots','Full-length note compartment','Hand-stitched edges']::text[]),
  ('tote', 'Structured Tote', 'Handbags', 12500, 10900, null, array['Black','Dark Brown','Tan']::text[], true, true, false, '{}'::text[], array['/products/tote.webp']::text[], 'A roomy structured bag for work, travel and daily carry.', array['Genuine leather','Fits a 13-inch laptop','Zip top closure','Detachable strap ring']::text[]),
  ('mini-bag', 'Mini Top-Handle Bag', 'Handbags', 9800, null, null, array['Orange','Black']::text[], true, false, false, '{}'::text[], array['/products/mini-bag.webp']::text[], 'A compact top-handle bag with a flap front and gold-tone handle caps.', array['Smooth leather finish','Flap closure','Fits phone, cards and keys']::text[]),
  ('belt', 'Full Grain Belt', 'Belts', 2800, null, array['32','34','36','38']::text[], array['Black','Dark Brown','Tan']::text[], true, false, false, '{}'::text[], array['/products/belt.webp']::text[], 'A full grain leather belt with a solid brass buckle. Sizes are waist sizes in inches.', array['Full grain leather','Solid brass buckle','Edge-finished strap','Order your waist size']::text[]),
  ('card-holder', 'Card Holder', 'Accessories', 1800, null, null, array['Black','Dark Brown','Tan']::text[], true, false, false, '{}'::text[], array['/products/card-holder.webp']::text[], 'A compact card holder for the essentials.', array['Genuine leather','Holds up to 6 cards','Slim pocket-friendly profile']::text[])
on conflict (id) do nothing;
