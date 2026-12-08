import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  {
    slug: "baby-care",
    skuCode: "BC",
    usage: "Apply a small amount to clean skin and use only as directed.",
    products: [
      [
        "Cetaphil Baby Daily Lotion 200ml",
        "cetaphil",
        1250,
        1100,
        70,
        "gentle daily hydration",
      ],
      [
        "Vaseline Baby Comfort Barrier Cream 100ml",
        "vaseline",
        780,
        690,
        85,
        "lightweight moisture and comfort",
      ],
      [
        "Simple Baby Soft Wash 250ml",
        "simple",
        950,
        820,
        55,
        "mild everyday cleansing",
      ],
      [
        "Lux Baby Powder Fresh Body Wash 200ml",
        "lux",
        720,
        650,
        60,
        "soft cleansing for bath time",
      ],
      [
        "Some By Mi Baby Cica Comfort Balm 50ml",
        "some-by-me",
        1150,
        990,
        45,
        "soothing-feel daily care",
      ],
    ],
  },
  {
    slug: "cream-moisturizers",
    skuCode: "CM",
    usage: "Smooth over clean, dry skin and adjust the amount to your comfort.",
    products: [
      [
        "Cetaphil Daily Hydrating Face Cream 50g",
        "cetaphil",
        1850,
        1650,
        65,
        "lightweight lasting moisture",
      ],
      [
        "Simple Water Boost Gel Cream 50ml",
        "simple",
        1450,
        1290,
        80,
        "fresh, fast-absorbing hydration",
      ],
      [
        "Vaseline Cocoa Glow Body Cream 250ml",
        "vaseline",
        1050,
        920,
        90,
        "rich moisture with a cocoa scent",
      ],
      [
        "Some By Mi Snail Truecica Repair Cream 60g",
        "some-by-me",
        1950,
        1750,
        50,
        "comforting moisture for a smooth feel",
      ],
      [
        "Celimax Dual Barrier Softening Cream 50ml",
        "celimax",
        2100,
        1890,
        55,
        "barrier-focused everyday moisture",
      ],
    ],
  },
  {
    slug: "eye-care",
    skuCode: "EC",
    usage:
      "Tap a small amount around the eye area on clean skin; avoid direct eye contact.",
    products: [
      [
        "Celimax The Real Noni Energy Eye Cream 20ml",
        "celimax",
        1850,
        1650,
        45,
        "nourishing lightweight eye-area care",
      ],
      [
        "Cetaphil Hydrating Eye Gel-Cream 15g",
        "cetaphil",
        1690,
        1490,
        55,
        "cooling hydration for the delicate eye area",
      ],
      [
        "Jumiso All Day Vitamin Brightening Eye Cream 20ml",
        "jumiso",
        1750,
        1550,
        60,
        "bright-feel daily eye-area care",
      ],
      [
        "Some By Mi Retinol Intense Advanced Eye Cream 30ml",
        "some-by-me",
        2050,
        1850,
        40,
        "smooth-feel care for an evening routine",
      ],
      [
        "The Ordinary Caffeine Depuffing Eye Serum 30ml",
        "ordinary",
        2250,
        2050,
        50,
        "lightweight caffeine eye-area hydration",
      ],
    ],
  },
  {
    slug: "face-mask",
    skuCode: "FM",
    usage:
      "Apply evenly to clean skin, leave on as directed, then rinse or remove.",
    products: [
      [
        "Some By Mi Real Tea Tree Calming Care Mask 20g",
        "some-by-me",
        350,
        299,
        100,
        "refreshing tea tree-inspired sheet-mask care",
      ],
      [
        "Jumiso Waterfull Hyaluronic Sheet Mask 25ml",
        "jumiso",
        320,
        279,
        110,
        "hydrating sheet-mask treatment",
      ],
      [
        "Celimax Ji Woo Gae Heartleaf BHA Peeling Pad Mask 60 pads",
        "celimax",
        1690,
        1490,
        45,
        "easy-to-use exfoliating pad care",
      ],
      [
        "Simple Kind to Skin Deep Cleansing Clay Mask 50ml",
        "simple",
        850,
        750,
        65,
        "clay-based care for a refreshed feel",
      ],
      [
        "Vaseline Aloe Fresh Overnight Gel Mask 100ml",
        "vaseline",
        990,
        850,
        70,
        "cooling overnight moisture",
      ],
    ],
  },
  {
    slug: "facewash-cleanser",
    skuCode: "FC",
    usage:
      "Massage gently onto damp skin and rinse thoroughly with lukewarm water.",
    products: [
      [
        "Cetaphil Gentle Foaming Cleanser 236ml",
        "cetaphil",
        2100,
        1890,
        70,
        "soft foaming daily cleansing",
      ],
      [
        "Simple Moisturising Facial Wash 150ml",
        "simple",
        980,
        850,
        95,
        "comfortable everyday cleansing",
      ],
      [
        "Some By Mi AHA BHA PHA 30 Days Miracle Acne Clear Foam 100ml",
        "some-by-me",
        1350,
        1190,
        60,
        "fresh-feel cleansing for daily use",
      ],
      [
        "Celimax Dual Barrier Mild Gel Cleanser 150ml",
        "celimax",
        1550,
        1390,
        55,
        "gentle gel cleansing with a soft finish",
      ],
      [
        "Jumiso Pore-Purifying Salicylic Acid Cleanser 150ml",
        "jumiso",
        1450,
        1290,
        65,
        "clean-rinse pore care",
      ],
    ],
  },
  {
    slug: "fragrance",
    skuCode: "FR",
    usage:
      "Apply to pulse points or clothing from a comfortable distance; avoid eyes and irritated skin.",
    products: [
      [
        "Lux Velvet Petals Eau de Parfum 50ml",
        "lux",
        1450,
        1290,
        50,
        "floral fragrance for everyday wear",
      ],
      [
        "Lux Fresh Jasmine Body Mist 100ml",
        "lux",
        850,
        750,
        75,
        "light jasmine-scented freshness",
      ],
      [
        "Lux Amber Silk Perfume Spray 50ml",
        "lux",
        1590,
        1390,
        45,
        "warm amber fragrance",
      ],
      [
        "Vaseline Cocoa Glow Body Mist 100ml",
        "vaseline",
        780,
        690,
        80,
        "soft cocoa-scented body freshness",
      ],
      [
        "Vaseline Aloe Breeze Body Splash 150ml",
        "vaseline",
        720,
        620,
        85,
        "light, fresh body splash",
      ],
    ],
  },
  {
    slug: "hair-care",
    skuCode: "HC",
    usage:
      "Apply to scalp or hair lengths as appropriate; rinse where directed on the label.",
    products: [
      [
        "Some By Mi Cica Peptide Anti Hair Loss Derma Scalp Shampoo 285ml",
        "some-by-me",
        1850,
        1650,
        45,
        "refreshing scalp-cleansing routine",
      ],
      [
        "Lux Soft Rose Nourishing Shampoo 300ml",
        "lux",
        690,
        590,
        90,
        "soft, clean-feel hair care",
      ],
      [
        "Vaseline Intensive Repair Scalp & Hair Oil 100ml",
        "vaseline",
        850,
        750,
        65,
        "light oil care for scalp and hair lengths",
      ],
      [
        "Cetaphil Baby Gentle Wash & Shampoo 230ml",
        "cetaphil",
        1150,
        990,
        55,
        "gentle bath-time hair and skin cleansing",
      ],
      [
        "Simple Daily Care Frizz Control Conditioner 200ml",
        "simple",
        920,
        790,
        70,
        "smooth-feel conditioning for everyday use",
      ],
    ],
  },
  {
    slug: "lip-care",
    skuCode: "LC",
    usage:
      "Apply a thin layer to lips as needed; avoid use on irritated or broken skin.",
    products: [
      [
        "Vaseline Lip Therapy Cocoa Butter Tin 20g",
        "vaseline",
        390,
        330,
        120,
        "cocoa-scented moisture for lips",
      ],
      [
        "Lux Soft Rose Lip Balm SPF 15 4.5g",
        "lux",
        350,
        299,
        95,
        "soft rose-tinted daily lip care",
      ],
      [
        "Simple Kind to Skin Hydrating Lip Balm 4.5g",
        "simple",
        420,
        360,
        85,
        "simple, fragrance-light lip moisture",
      ],
      [
        "Cetaphil Moisturizing Lip Balm 10g",
        "cetaphil",
        650,
        550,
        70,
        "comforting moisture for dry-feeling lips",
      ],
      [
        "Some By Mi V10 Hyal Lip Protector 7g",
        "some-by-me",
        790,
        690,
        65,
        "lightweight hydrating lip care",
      ],
    ],
  },
  {
    slug: "sunscreen-sunblock",
    skuCode: "SS",
    usage:
      "Apply generously before sun exposure and reapply as directed on the product label.",
    products: [
      [
        "Cetaphil Sun SPF 50+ Light Gel 50ml",
        "cetaphil",
        2350,
        2150,
        60,
        "lightweight daily sun-care protection",
      ],
      [
        "Some By Mi Truecica Mineral Calming Tone-Up Suncream SPF50+ 50ml",
        "some-by-me",
        1890,
        1690,
        55,
        "comfortable mineral sun-care with a tone-up finish",
      ],
      [
        "Jumiso Waterfull Hyaluronic Acid Sunscreen SPF50+ 50ml",
        "jumiso",
        1790,
        1590,
        70,
        "hydrating-feel daily sunscreen",
      ],
      [
        "Simple Protect 'N' Glow Radiance Booster SPF 30 50ml",
        "simple",
        1450,
        1290,
        75,
        "light daily sun-care with a radiant finish",
      ],
      [
        "Celimax Oil Control Light Sunscreen SPF50+ 50ml",
        "celimax",
        1950,
        1750,
        50,
        "light-feel sun-care for everyday wear",
      ],
    ],
  },
  {
    slug: "toner-serum",
    skuCode: "TS",
    usage:
      "Apply after cleansing and before moisturizer; follow the product label and patch test first.",
    products: [
      [
        "Celimax The Vita-A Retinal Shot Tightening Booster 15ml",
        "celimax",
        2250,
        1990,
        45,
        "targeted-feel evening serum care",
      ],
      [
        "Jumiso Waterfull Hyaluronic Acid Serum 50ml",
        "jumiso",
        1750,
        1550,
        70,
        "lightweight hydration for a dewy feel",
      ],
      [
        "The Ordinary Hyaluronic Acid 2% + B5 Hydrating Serum 30ml",
        "ordinary",
        1990,
        1790,
        60,
        "simple hydration-focused serum",
      ],
      [
        "Some By Mi Yuja Niacin Brightening Toner 150ml",
        "some-by-me",
        1690,
        1490,
        55,
        "fresh-feel daily toner",
      ],
      [
        "Simple Soothing Facial Toner 200ml",
        "simple",
        890,
        790,
        80,
        "light, comfortable hydration after cleansing",
      ],
    ],
  },
];

const TARGET_PRODUCT_COUNT = 30;
const SOURCE_PRODUCTS_PER_CATEGORY = 5;
const PRODUCTS_PER_CATEGORY_TO_SEED = TARGET_PRODUCT_COUNT / categories.length;

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function createProducts() {
  return categories.flatMap((category) =>
    category.products
      .slice(0, PRODUCTS_PER_CATEGORY_TO_SEED)
      .map(([name, brandSlug, price, salePrice, stock, focus], index) => ({
        name,
        slug: slugify(name),
        sku: `DER-${category.skuCode}-${String(index + 1).padStart(2, "0")}`,
        brandSlug,
        categorySlug: category.slug,
        price,
        salePrice,
        stock,
        shortDescription: `${focus[0].toUpperCase()}${focus.slice(1)} for a simple ${category.slug.replaceAll("-", " ")} routine.`,
        description: `${name} is designed for ${focus}. Add it to a straightforward ${category.slug.replaceAll("-", " ")} routine. ${category.usage} Follow the directions on the product label and discontinue use if irritation occurs.`,
      })),
  );
}

function matchesExisting(existing, product, brandId, categoryId) {
  return (
    existing.name === product.name &&
    existing.slug === product.slug &&
    existing.sku === product.sku &&
    existing.brandId === brandId &&
    existing.categoryId === categoryId &&
    existing.price === product.price &&
    existing.salePrice === product.salePrice &&
    existing.stock === product.stock &&
    existing.shortDescription === product.shortDescription &&
    existing.description === product.description
  );
}

async function main() {
  if (!Number.isInteger(PRODUCTS_PER_CATEGORY_TO_SEED)) {
    throw new Error(
      `The ${TARGET_PRODUCT_COUNT}-product target must divide evenly across categories.`,
    );
  }

  const desiredProducts = createProducts();
  const categorySlugs = [
    ...new Set(desiredProducts.map((item) => item.categorySlug)),
  ];
  const brandSlugs = [
    ...new Set(desiredProducts.map((item) => item.brandSlug)),
  ];

  if (
    categories.some(
      (category) => category.products.length !== SOURCE_PRODUCTS_PER_CATEGORY,
    )
  ) {
    throw new Error(
      `Seed data must contain exactly ${SOURCE_PRODUCTS_PER_CATEGORY} products for each category.`,
    );
  }
  if (desiredProducts.length !== TARGET_PRODUCT_COUNT) {
    throw new Error(
      `Expected ${TARGET_PRODUCT_COUNT} products for the ${categories.length}-category catalog; found ${desiredProducts.length}.`,
    );
  }

  const [categoryRecords, brandRecords] = await Promise.all([
    prisma.category.findMany({
      where: { slug: { in: categorySlugs } },
      select: { id: true, slug: true },
    }),
    prisma.brand.findMany({
      where: { slug: { in: brandSlugs } },
      select: { id: true, slug: true },
    }),
  ]);
  const categoryBySlug = new Map(
    categoryRecords.map((item) => [item.slug, item]),
  );
  const brandBySlug = new Map(brandRecords.map((item) => [item.slug, item]));

  const missingCategories = categorySlugs.filter(
    (slug) => !categoryBySlug.has(slug),
  );
  const missingBrands = brandSlugs.filter((slug) => !brandBySlug.has(slug));
  if (missingCategories.length || missingBrands.length) {
    throw new Error(
      `Missing relations; no products were inserted. Categories: ${missingCategories.join(", ") || "none"}. Brands: ${missingBrands.join(", ") || "none"}.`,
    );
  }

  const expected = desiredProducts.map((product) => ({
    ...product,
    brandId: brandBySlug.get(product.brandSlug).id,
    categoryId: categoryBySlug.get(product.categorySlug).id,
  }));
  const duplicateSlugs = new Set();
  const duplicateSkus = new Set();
  for (const product of expected) {
    if (duplicateSlugs.has(product.slug) || duplicateSkus.has(product.sku)) {
      throw new Error("Seed data contains duplicate product slugs or SKUs.");
    }
    duplicateSlugs.add(product.slug);
    duplicateSkus.add(product.sku);
  }

  const existingProducts = await prisma.product.findMany({
    where: {
      OR: [
        { slug: { in: expected.map((item) => item.slug) } },
        { sku: { in: expected.map((item) => item.sku) } },
      ],
    },
    select: {
      name: true,
      slug: true,
      sku: true,
      brandId: true,
      categoryId: true,
      price: true,
      salePrice: true,
      stock: true,
      shortDescription: true,
      description: true,
    },
  });

  const existingBySlug = new Map(
    existingProducts.map((item) => [item.slug, item]),
  );
  const existingBySku = new Map(
    existingProducts.map((item) => [item.sku, item]),
  );

  const alreadyPresent = [];
  const pending = [];
  const conflicts = [];

  for (const product of expected) {
    const existing = existingBySlug.get(product.slug);
    const skuOwner = existingBySku.get(product.sku);
    if (
      existing &&
      matchesExisting(existing, product, product.brandId, product.categoryId)
    ) {
      alreadyPresent.push(product.slug);
    } else if (existing || skuOwner) {
      conflicts.push(product.slug);
    } else {
      pending.push(product);
    }
  }

  if (conflicts.length) {
    throw new Error(
      `Conflicting existing products found; no records were changed: ${conflicts.join(", ")}`,
    );
  }

  if (process.argv.includes("--dry-run")) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          categories: categorySlugs.length,
          brands: brandSlugs.length,
          plannedProducts: desiredProducts.length,
          alreadyPresent: alreadyPresent.length,
          toInsert: pending.length,
          products: pending.map(
            ({ name, categorySlug, brandSlug, price, salePrice, stock }) => ({
              name,
              category: categorySlug,
              brand: brandSlug,
              price,
              salePrice,
              stock,
            }),
          ),
        },
        null,
        2,
      ),
    );
    return;
  }

  const failures = [];
  let inserted = 0;
  for (const product of pending) {
    try {
      await prisma.product.create({
        data: {
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription,
          description: product.description,
          price: product.price,
          salePrice: product.salePrice,
          stock: product.stock,
          brand: { connect: { id: product.brandId } },
          category: { connect: { id: product.categoryId } },
        },
      });
      inserted += 1;
    } catch (error) {
      failures.push({
        slug: product.slug,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const verifiedProducts = await prisma.product.findMany({
    where: { slug: { in: expected.map((item) => item.slug) } },
    select: {
      name: true,
      slug: true,
      sku: true,
      brandId: true,
      categoryId: true,
      price: true,
      salePrice: true,
      stock: true,
      shortDescription: true,
      description: true,
    },
  });
  const verifiedBySlug = new Map(
    verifiedProducts.map((item) => [item.slug, item]),
  );
  const invalid = expected
    .filter((product) => {
      const actual = verifiedBySlug.get(product.slug);
      return (
        !actual ||
        !matchesExisting(actual, product, product.brandId, product.categoryId)
      );
    })
    .map((item) => item.slug);
  const perCategory = Object.fromEntries(
    categorySlugs.map((slug) => [
      slug,
      verifiedProducts.filter((product) => {
        const expectedProduct = expected.find(
          (item) => item.slug === product.slug,
        );
        return expectedProduct?.categorySlug === slug;
      }).length,
    ]),
  );

  console.log(
    JSON.stringify(
      {
        planned: expected.length,
        inserted,
        alreadyPresent: alreadyPresent.length,
        verified: verifiedProducts.length,
        perCategory,
        failures,
        verificationFailures: invalid,
      },
      null,
      2,
    ),
  );

  if (
    failures.length ||
    invalid.length ||
    verifiedProducts.length !== expected.length
  ) {
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error("Catalog product seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
