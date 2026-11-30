import { Prisma } from "@repo/db"
import { prisma as db } from "@repo/db/client";

export const getProductCatalogSummary = async () => {
  const products = await db.product.findMany();
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const subCategories = [...new Set(products.map((p) => p.subCategory))].sort();
  const prices = products.map((p) => parseFloat(p.price.toString()));
  return {
    categories,
    subCategories,
    priceRange: {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    },
    totalProducts: products.length,
  };
};

type SearchProductsParams = {
  query?: string;
  category?: string;
  subCategory?: string;
  maxPrice?: number;
  minPrice?: number;
  limit?: number;
};

export const searchProducts = async (params: SearchProductsParams = {}) => {
  const { query, category, subCategory, maxPrice, minPrice, limit = 10 } = params;

  const where: Prisma.ProductWhereInput = {};

  if (query?.trim()) {
    const search = query.trim();
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  if (category?.trim()) {
    where.category = {
      contains: category.trim(),
      mode: "insensitive",
    };
  }

  if (subCategory?.trim()) {
    where.subCategory = {
      contains: subCategory.trim(),
      mode: "insensitive",
    };
  }

  if (
    (typeof minPrice === "number" && minPrice >= 0) ||
    (typeof maxPrice === "number" && maxPrice >= 0)
  ) {
    where.price = {
      ...(typeof minPrice === "number" && minPrice >= 0 ? { gte: minPrice } : {}),
      ...(typeof maxPrice === "number" && maxPrice >= 0 ? { lte: maxPrice } : {}),
    };
  }

  return await db.product.findMany({
    where,
    take: Math.min(Math.max(limit, 1), 50),
  });
};

export const getProductById = async (productId: string) => {
  const product = await db.product.findUnique({
    where: {
        id: productId
    }
  });
  return product;
};

export const listAllProducts = async () => {
  const products = await db.product.findMany()
  return products;
};