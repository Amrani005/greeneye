// prisma/seed-products.js
// prisma/seed-products.js
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { v2: cloudinary } = require('cloudinary');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

// تحميل متغيرات البيئة من .env.local أو .env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const IMAGES_DIR = path.resolve(process.cwd(), 'seed-images');
const CLOUDINARY_FOLDER = 'eyewear-store/products';

const productsData = [
  {
    name: 'S345-01 Japanese Navigator',
    category: 'Sunglasses',
    price: 185.0,
    size: ['59-15-145'],
    isFeatured: true,
    localImages: ['33927043.jpeg', '30271002.jpeg'],
    description:
      'Bold double-bridge navigator sunglasses crafted in Japan, pairing a matte black rim with a brushed champagne-gold metal core and reflective bronze-gold lenses.',
    properties: {
      model: 'S345-01 03',
      frameShape: 'Navigator / Square Aviator',
      frameMaterial: 'Titanium & Matte Acetate',
      lensType: 'Bronze-Gold Mirrored, UV400',
      color: 'Matte Black / Brushed Champagne Gold',
      bridgeType: 'Double Bridge',
      dimensions: '59-15-145 mm',
      origin: 'Made in Japan',
      gender: 'Unisex',
    },
  },
  {
    name: 'Titan Crystal-Temple Tortoise',
    category: 'Sunglasses',
    price: 135.0,
    size: ['56-17-140'],
    isFeatured: true,
    localImages: ['32677205.jpeg'],
    description:
      'Elegant oversized butterfly sunglasses combining rich dark tortoiseshell with a translucent cobalt-blue inner acetate layer, brown gradient lenses, and crystal-inlaid cut-out metal temples.',
    properties: {
      model: 'TITAN-CE',
      frameShape: 'Oversized Butterfly / Square',
      frameMaterial: 'Dual-Layer Acetate & Metal Temples',
      lensType: 'Brown Gradient, UV400',
      color: 'Tortoiseshell / Cobalt Blue & Silver',
      details: 'Cut-out metallic temples with crystal accents',
      gender: 'Women',
    },
  },
  {
    name: 'Ray-Ban Hexagonal Classic Gold',
    category: 'Sunglasses',
    price: 170.0,
    size: ['51-21-145', '54-21-145'],
    isFeatured: true,
    localImages: ['38185097.jpeg'],
    description:
      'Iconic geometric hexagonal sunglasses built with an ultra-slim gold metal frame, classic G-15 green crystal flat lenses, and adjustable nose pads for all-day comfort.',
    properties: {
      brand: 'Ray-Ban',
      model: 'Hexagonal Flat Lenses (RB3548N Style)',
      frameShape: 'Hexagonal / Geometric',
      frameMaterial: 'Thin Gold Metal',
      lensType: 'G-15 Green Crystal, UV400',
      color: 'Gold / Classic Green',
      nosePads: 'Adjustable',
      gender: 'Unisex',
    },
  },
  {
    name: 'Noir Vintage Round Metal',
    category: 'Sunglasses',
    price: 110.0,
    size: ['49-20-145'],
    isFeatured: false,
    localImages: ['11516772.jpeg'],
    description:
      'Minimalist retro round sunglasses featuring a lightweight dark gunmetal frame, sleek single bridge, and dark smoked circular lenses for a timeless everyday look.',
    properties: {
      model: 'VR-115',
      frameShape: 'Round',
      frameMaterial: 'Lightweight Stainless Metal',
      lensType: 'Dark Smoked Tint, UV400',
      color: 'Gunmetal Black / Dark Smoke',
      nosePads: 'Adjustable Silicone',
      gender: 'Unisex',
    },
  },
  {
    name: 'Burgundy Browline Classic',
    category: 'Optical',
    price: 125.0,
    size: ['51-21-145'],
    isFeatured: true,
    localImages: ['36310717.jpeg'],
    description:
      'Refined Clubmaster-inspired optical frames combining a deep burgundy acetate browline with a slim silver lower rim and adjustable nose pads—ready for prescription or blue-light lenses.',
    properties: {
      model: 'BL-363',
      frameShape: 'Browline / Clubmaster',
      frameMaterial: 'Acetate Brow & Stainless Steel Lower Rim',
      lensType: 'Clear Demo Lenses (Prescription & Blue-Light Ready)',
      color: 'Deep Burgundy / Silver',
      nosePads: 'Adjustable',
      gender: 'Unisex',
    },
  },
  {
    name: 'M098 Noir & Gold Cat-Eye',
    category: 'Optical',
    price: 130.0,
    size: ['54-18-145'],
    isFeatured: true,
    localImages: ['29811437.jpeg', '29811438.jpeg'],
    description:
      'Chic glossy black cat-eye optical frames finished with subtle gold corner rivets, slender gold metal temples, and curved black acetate tips for a polished feminine silhouette.',
    properties: {
      model: 'M098',
      frameShape: 'Cat-Eye',
      frameMaterial: 'Glossy Acetate Front & Gold Metal Temples',
      lensType: 'Clear Optical Lenses (Prescription & Anti-Reflective Ready)',
      color: 'Glossy Black / Gold',
      dimensions: '54-18-145 mm',
      gender: 'Women',
    },
  },
  // --- KIDS CATEGORY (Drop these 2 images into ./seed-images/ when ready) ---
  {
    name: 'Junior Flex TR90 Round',
    category: 'Kids',
    price: 65.0,
    size: ['44-16-125', '46-16-130'],
    isFeatured: false,
    localImages: ['kids-flex-optical.jpeg'],
    description:
      "Ultra-lightweight, bend-resistant children's optical frame engineered from flexible TR90 with soft silicone nose support for active school days and screen protection.",
    properties: {
      model: 'KD-101',
      frameShape: 'Soft Round',
      frameMaterial: 'Flexible TR90 & Silicone',
      lensType: 'Impact-Resistant Polycarbonate (Blue-Light / Rx Ready)',
      color: 'Navy Blue / Matte Clear',
      ageRange: '6-10 years',
      gender: 'Kids',
    },
  },
  {
    name: 'Junior Active Polarized Sun',
    category: 'Kids',
    price: 55.0,
    size: ['45-15-125'],
    isFeatured: false,
    localImages: ['kids-sun-shield.jpeg'],
    description:
      "Durable kids' sunglasses with shatterproof polarized UV400 lenses and a lightweight wraparound rubberized frame built for outdoor play and bright sun.",
    properties: {
      model: 'KD-204',
      frameShape: 'Wayfarer / Sport',
      frameMaterial: 'Flexible TPEE Rubberized Polymer',
      lensType: 'Polarized Polycarbonate, UV400',
      color: 'Coral Red / Dark Gray',
      ageRange: '5-9 years',
      gender: 'Kids',
    },
  },
];

async function uploadImageToCloudinary(filename) {
  const fullPath = path.join(IMAGES_DIR, filename);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const publicId = path.parse(filename).name;
  const result = await cloudinary.uploader.upload(fullPath, {
    folder: CLOUDINARY_FOLDER,
    public_id: publicId,
    overwrite: true,
    resource_type: 'image',
  });

  return result.secure_url;
}

async function seed() {
  if (
    !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw new Error('Missing Cloudinary credentials in .env.local or .env');
  }

  console.log('Starting Cloudinary upload & Neon database seed...\n');

  for (const item of productsData) {
    const uploadedUrls = [];

    for (const filename of item.localImages) {
      const url = await uploadImageToCloudinary(filename);
      if (url) {
        uploadedUrls.push(url);
      } else {
        console.warn(`⚠️  Image not found: seed-images/${filename}`);
      }
    }

    if (uploadedUrls.length === 0) {
      console.warn(`⏭️  Skipping "${item.name}" (no local images found yet).\n`);
      continue;
    }

    const existing = await prisma.product.findFirst({
      where: { name: item.name },
    });

    const payload = {
      name: item.name,
      description: item.description,
      properties: item.properties,
      category: item.category,
      price: item.price,
      size: JSON.stringify(item.size),
      imageUrl: uploadedUrls[0],
      images: JSON.stringify(uploadedUrls),
      isFeatured: item.isFeatured,
      isArchived: false,
    };

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: payload,
      });
      console.log(`🔄 Updated: ${item.name} (${uploadedUrls.length} image(s))`);
    } else {
      await prisma.product.create({ data: payload });
      console.log(`✅ Created: ${item.name} (${uploadedUrls.length} image(s))`);
    }
  }

  console.log('\nDone seeding products.');
}

seed()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });