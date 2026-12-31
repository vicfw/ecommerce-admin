import { extractIds, extractStringValues } from "../../lib/arrayHelpers";

/** Coerce relation field to an array (API may return JSON string or objects) */
const toArray = (value: unknown) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const normalizeProductRecord = (record: Record<string, any>) => {
  if (!record) return record;

  const badges = extractIds(toArray(record.badges));

  const categorySource =
    Array.isArray(record.categories) || typeof record.categories === "string"
      ? record.categories
      : record.categoryIds;
  const categoryIds = extractIds(toArray(categorySource));

  return {
    ...record,
    badges,
    categoryIds,
    isActive: record.isActive ?? true,
  };
};

/** Format form data to match backend product API */
export const transformProductData = (data: Record<string, any>) => {
  const images = extractStringValues(data.images);
  const badges = extractIds(data.badges);
  const categoryIds = extractIds(data.categoryIds);

  return {
    prName: data.prName || "",
    enName: data.enName || "",
    price: Number(data.price) || 0,
    description: data.description || "",
    quantity: Number(data.quantity) || 0,
    images,
    // Always send array so clearing all badges on edit unlinks them
    badges,
    weight: data.weight ? Number(data.weight) : 0,
    discount: data.discount ? Number(data.discount) : 0,
    categoryId: Number(data.categoryId),
    categoryIds,
    brandId: data.brandId ? Number(data.brandId) : undefined,
    isActive: data.isActive ?? true,
  };
};
