-- CreateTable
CREATE TABLE "SectionItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT '',
    "titleAr" TEXT NOT NULL DEFAULT '',
    "titleEn" TEXT NOT NULL DEFAULT '',
    "descAr" TEXT NOT NULL DEFAULT '',
    "descEn" TEXT NOT NULL DEFAULT '',
    "prefix" TEXT NOT NULL DEFAULT '',
    "value" TEXT NOT NULL DEFAULT '',
    "suffix" TEXT NOT NULL DEFAULT '',
    "link" TEXT NOT NULL DEFAULT '',
    "metaAr" TEXT NOT NULL DEFAULT '',
    "metaEn" TEXT NOT NULL DEFAULT '',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'ar',
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "SectionItem_kind_sortOrder_idx" ON "SectionItem"("kind", "sortOrder");

-- Seed default services (shown on home + services page)
INSERT INTO "SectionItem" ("id", "kind", "icon", "titleAr", "titleEn", "descAr", "descEn", "published", "sortOrder", "updatedAt") VALUES
('seed-service-marketplace', 'services', 'ShoppingBag', 'Marketplace', 'Marketplace', 'منصة شاملة تضم آلاف البائعين والمنتجات في مكان واحد.', 'A comprehensive platform with thousands of sellers and products in one place.', true, 1, CURRENT_TIMESTAMP),
('seed-service-live', 'services', 'Video', 'Live Commerce', 'Live Commerce', 'تسوق مباشر وتفاعلي مع البث المباشر والرد على استفساراتك.', 'Interactive live shopping with real-time Q&A.', true, 2, CURRENT_TIMESTAMP),
('seed-service-ar', 'services', 'Glasses', 'AR Shopping', 'AR Shopping', 'جرب المنتجات في منزلك باستخدام الواقع المعزز.', 'Try products in your home using Augmented Reality.', true, 3, CURRENT_TIMESTAMP),
('seed-service-ai', 'services', 'Sparkles', 'AI Image Search', 'AI Image Search', 'ابحث عن أي منتج بصورته ودع الذكاء الاصطناعي يجده لك.', 'Search for any product by image and let AI find it for you.', true, 4, CURRENT_TIMESTAMP),
('seed-service-story', 'services', 'BookOpen', 'Story Commerce', 'Story Commerce', 'تسوق من خلال قصص المنتجات والمراجعات.', 'Shop through product stories and reviews.', true, 5, CURRENT_TIMESTAMP),
('seed-service-seller', 'services', 'Store', 'Seller Enablement', 'Seller Enablement', 'أدوات متقدمة لمساعدة البائعين على النمو والنجاح.', 'Advanced tools to help sellers grow and succeed.', true, 6, CURRENT_TIMESTAMP);

-- Seed default about cards
INSERT INTO "SectionItem" ("id", "kind", "icon", "titleAr", "titleEn", "descAr", "descEn", "published", "sortOrder", "updatedAt") VALUES
('seed-about-story', 'about', 'Rocket', 'قصتنا', 'Our Story', 'تأسست Lyvo Shop في عام 2025 بهدف بسيط: جعل التسوق الإلكتروني أسهل وأكثر متعة للجميع. بدأنا بفكرة، واليوم لدينا آلاف المنتجات وآلاف العملاء السعداء.', 'Lyvo Shop was founded in 2025 with a simple goal: to make online shopping easier and more enjoyable for everyone. We started with an idea, and today we have thousands of products and happy customers.', true, 1, CURRENT_TIMESTAMP),
('seed-about-vision', 'about', 'Eye', 'رؤيتنا', 'Our Vision', 'أن نكون المنصة الأولى للتسوق في مصر والشرق الأوسط، من خلال تقديم تجربة تسوق مبتكرة تجمع بين التكنولوجيا والخدمة الممتازة.', 'To be the leading shopping platform in Egypt and the Middle East by providing an innovative shopping experience that combines technology and excellent service.', true, 2, CURRENT_TIMESTAMP),
('seed-about-mission', 'about', 'Target', 'رسالتنا', 'Our Mission', 'تمكين التجار من الوصول لعملائهم، وتمكين العملاء من العثور على ما يحتاجونه بسهولة وثقة، باستخدام أحدث تقنيات التجارة الإلكترونية.', 'Empowering merchants to reach their customers, and empowering customers to find what they need easily and confidently using the latest e-commerce technologies.', true, 3, CURRENT_TIMESTAMP);

-- Seed default home stats
INSERT INTO "SectionItem" ("id", "kind", "titleAr", "titleEn", "prefix", "value", "suffix", "published", "sortOrder", "updatedAt") VALUES
('seed-stat-products', 'stats', 'منتج متاح', 'Products Available', '+', '22000', '', true, 1, CURRENT_TIMESTAMP),
('seed-stat-categories', 'stats', 'قسم تسوق', 'Shopping Categories', '', '21', '', true, 2, CURRENT_TIMESTAMP),
('seed-stat-founded', 'stats', 'تأسست', 'Founded in', '', '2025', '', true, 3, CURRENT_TIMESTAMP),
('seed-stat-delivery', 'stats', 'توصيل لكل مصر', 'Delivery Across Egypt', '', '100', '%', true, 4, CURRENT_TIMESTAMP);

-- Seed default seller benefits
INSERT INTO "SectionItem" ("id", "kind", "titleAr", "titleEn", "published", "sortOrder", "updatedAt") VALUES
('seed-seller-benefit-1', 'seller_benefits', 'وصول لآلاف العملاء المحتملين', 'Access to thousands of potential customers', true, 1, CURRENT_TIMESTAMP),
('seed-seller-benefit-2', 'seller_benefits', 'لوحة تحكم سهلة لإدارة منتجاتك', 'Easy dashboard to manage your products', true, 2, CURRENT_TIMESTAMP),
('seed-seller-benefit-3', 'seller_benefits', 'دعم فني على مدار الساعة', '24/7 technical support', true, 3, CURRENT_TIMESTAMP),
('seed-seller-benefit-4', 'seller_benefits', 'حلول دفع آمنة وسريعة', 'Secure and fast payment solutions', true, 4, CURRENT_TIMESTAMP);
