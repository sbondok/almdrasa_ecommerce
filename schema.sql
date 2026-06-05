-- SQL Schema for E-Commerce Project (Supabase)

-- Drop existing tables with CASCADE (this also drops associated triggers)
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.wishlist CASCADE;
DROP TABLE IF EXISTS public.cart CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.contact_messages CASCADE;

-- Drop functions and triggers on external auth schema
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS public.update_product_rating();

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  billing_address TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create products table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  description TEXT,
  description_ar TEXT,
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  discount_percent INT DEFAULT 0,
  rating NUMERIC DEFAULT 0.0,
  rating_count INT DEFAULT 0,
  category TEXT NOT NULL,
  category_ar TEXT NOT NULL,
  image_url TEXT,
  images TEXT[], -- secondary images
  colors TEXT[], -- hex color codes
  sizes TEXT[], -- ['XS', 'S', 'M', 'L', 'XL']
  stock INT DEFAULT 10,
  is_featured BOOLEAN DEFAULT false,
  is_best_seller BOOLEAN DEFAULT false,
  is_flash_sale BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create wishlist table
CREATE TABLE IF NOT EXISTS public.wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, product_id)
);

-- Create cart table
CREATE TABLE IF NOT EXISTS public.cart (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INT DEFAULT 1 NOT NULL,
  color TEXT,
  size TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, product_id, color, size)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' NOT NULL, -- pending, processing, shipped, delivered, cancelled
  total_amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL, -- COD, card
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  apartment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create order items table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  quantity INT NOT NULL,
  price NUMERIC NOT NULL,
  color TEXT,
  size TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create contact messages table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to allow safe re-runs)
DROP POLICY IF EXISTS "Public can view products" ON public.products;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can manage own wishlist" ON public.wishlist;
DROP POLICY IF EXISTS "Users can manage own cart" ON public.cart;
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can insert own order items" ON public.order_items;
DROP POLICY IF EXISTS "Public can view reviews" ON public.reviews;
DROP POLICY IF EXISTS "Authenticated users can insert reviews" ON public.reviews;
DROP POLICY IF EXISTS "Public can insert contact messages" ON public.contact_messages;

-- RLS Policies
CREATE POLICY "Public can view products" ON public.products FOR SELECT USING (true);

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can manage own wishlist" ON public.wishlist FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own cart" ON public.cart FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can view own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Users can insert own order items" ON public.order_items FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can view reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can insert contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Triggers for User Profile Creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 
    new.email,
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger to recalculate product ratings
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS trigger AS $$
BEGIN
  UPDATE public.products
  SET 
    rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 1) FROM public.reviews WHERE product_id = COALESCE(new.product_id, old.product_id)), 0.0),
    rating_count = COALESCE((SELECT COUNT(*) FROM public.reviews WHERE product_id = COALESCE(new.product_id, old.product_id)), 0)
  WHERE id = COALESCE(new.product_id, old.product_id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_added
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_product_rating();

-- Seed products data (clean table first)
TRUNCATE TABLE public.products CASCADE;

INSERT INTO public.products (name, name_ar, description, description_ar, price, original_price, discount_percent, rating, rating_count, category, category_ar, image_url, images, colors, sizes, stock, is_featured, is_best_seller, is_flash_sale)
VALUES
(
  'iPhone 14 Pro Max', 
  'آيفون 14 برو ماكس', 
  'Super Retina XDR display featuring Always-On and ProMotion. Dynamic Island, a magical new way to interact with iPhone. 48MP Main camera for up to 4x greater resolution.',
  'شاشة Super Retina XDR تتميز بميزة التشغيل الدائم وProMotion. الجزيرة التفاعلية (Dynamic Island)، طريقة سحرية جديدة للتفاعل مع آيفون. كاميرا رئيسية بدقة 48 ميجابكسل لدقة أكبر تصل إلى 4 مرات.',
  999.00, 1199.00, 17, 4.8, 120, 'Phones', 'الهواتف',
  'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#5A5260', '#F2F2F2', '#222222'],
  ARRAY['128GB', '256GB', '512GB'],
  15, false, false, true
),
(
  'Samsung Galaxy S23 Ultra', 
  'سامسونج جالكسي إس 23 ألترا', 
  'Galaxy S23 Ultra''s camera is the biggest leap in low-light video yet. Complete with an embedded S Pen, you can sketch and note with ease.',
  'تعد كاميرا جالكسي إس 23 ألترا أكبر قفزة في تصوير الفيديو في الإضاءة المنخفضة حتى الآن. يكتمل بقلم S Pen المدمج، حيث يمكنك الرسم وتدوين الملاحظات بسهولة.',
  899.00, 1099.00, 18, 4.7, 95, 'Phones', 'الهواتف',
  'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#2E473B', '#111111', '#E6D2B5'],
  ARRAY['256GB', '512GB'],
  20, false, true, true
),
(
  'MacBook Pro 16" M2 Pro', 
  'ماك بوك برو 16 بوصة إم 2 برو', 
  'The 16-inch MacBook Pro with M2 Pro takes power and speed to the next level, whether it''s on battery or plugged in. With a stunning Liquid Retina XDR display.',
  'يأخذ جهاز ماك بوك برو مقاس 16 بوصة المزود بمعالج إم 2 برو القوة والسرعة إلى المستوى التالي، سواء كان ذلك على البطارية أو موصلاً بالكهرباء. مع شاشة Liquid Retina XDR المذهلة.',
  2499.00, 2499.00, 0, 4.9, 88, 'Computers', 'الكمبيوتر',
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#7E7E7E', '#D9D9D9'],
  ARRAY['16GB RAM', '32GB RAM'],
  8, true, false, false
),
(
  'ASUS ROG Zephyrus G14', 
  'أسوس روج زيفيروس جي 14', 
  'Dynamic, portable, and ready to outrun the competition. The Zephyrus G14 features a high-refresh Nebula display and an AMD Ryzen processor with NVIDIA RTX graphics.',
  'ديناميكي، محمول، وجاهز للتفوق على المنافسين. يتميز زيفيروس جي 14 بشاشة نيبولا ذات معدل تحديث عالٍ ومعالج AMD Ryzen مع رسومات NVIDIA RTX.',
  1599.00, 1899.00, 15, 4.6, 62, 'Computers', 'الكمبيوتر',
  'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#111111', '#FFFFFF'],
  ARRAY['16GB RAM', '32GB RAM'],
  12, false, false, true
),
(
  'Sony WH-1000XM5 Wireless Headphones', 
  'سماعات سوني اللاسلكية WH-1000XM5', 
  'Industry-leading noise cancellation, exceptional sound quality, and crystal-clear hands-free calling. Up to 30-hour battery life with quick charging.',
  'إلغاء الضوضاء الرائد في الصناعة، وجودة صوت استثنائية، ومكالمات واضحة للغاية دون استخدام اليدين. عمر بطارية يصل إلى 30 ساعة مع شحن سريع.',
  349.00, 399.00, 12, 4.7, 150, 'Headphones', 'سماعات رأس',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#1C1C1C', '#E5DFD3'],
  ARRAY['Standard'],
  30, true, true, false
),
(
  'Apple Watch Series 8', 
  'ساعة آبل الإصدار 8', 
  'Advanced health sensors and apps, so you can take ECGs, measure heart rate, and track temperature changes. Crash Detection, sleep stages, and workout metrics.',
  'مستشعرات وتطبيقات صحية متقدمة، بحيث يمكنك إجراء تخطيط القلب وقياس معدل ضربات القلب وتتبع تغيرات درجة الحرارة. الكشف عن الحوادث، مراحل النوم، ومقاييس التمرين.',
  399.00, 449.00, 11, 4.8, 210, 'SmartWatch', 'ساعات ذكية',
  'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#1E232A', '#D01C1C', '#E3E4E5'],
  ARRAY['41mm', '45mm'],
  25, false, true, false
),
(
  'Canon EOS R5 Mirrorless Camera', 
  'كاميرا كانون EOS R5 بدون مرآة', 
  'The EOS R5 features a newly developed 45 Megapixel CMOS sensor and DIGIC X Image Processor. Shoots 8K video and captures high-speed actions up to 20 fps.',
  'تتميز كاميرا EOS R5 بمستشعر CMOS مطور حديثاً بدقة 45 ميجابكسل ومعالج صور DIGIC X. تقوم بتصوير فيديو بدقة 8K والتقاط الحركات السريعة حتى 20 إطاراً في الثانية.',
  3899.00, 3899.00, 0, 4.9, 42, 'Camera', 'الكاميرات',
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#111111'],
  ARRAY['Body Only', 'With 24-105mm Lens'],
  5, true, false, false
),
(
  'PlayStation 5 Console', 
  'جهاز بلايستيشن 5', 
  'Experience lightning-fast loading with an ultra-high-speed SSD, deeper immersion with support for haptic feedback, adaptive triggers, and 3D Audio.',
  'جرب التحميل فائق السرعة مع محرك أقراص SSD فائق السرعة، وانغماراً أعمق مع دعم الاستجابة اللمسية، والمحفزات التكيفية، والصوت ثلاثي الأبعاد.',
  499.00, 599.00, 16, 4.9, 350, 'Gaming', 'الألعاب',
  'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=500&q=80',
  ARRAY['https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=500&q=80'],
  ARRAY['#FFFFFF', '#111111'],
  ARRAY['Digital Edition', 'Disc Edition'],
  4, true, true, true
);
