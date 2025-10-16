const { searchProducts } = require('../src/services/dbService');
const db = require('../src/db/database');

// Mock the database
jest.mock('../src/db/database');

describe('Search Filters - searchProducts', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('Brand filter', () => {
    test('should filter by brand (case insensitive)', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', brand: 'Nike', price: 1000 },
        { id: 2, sku: 'SKU002', name: 'Product 2', brand: 'Nike', price: 1200 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('LOWER(brand) = LOWER(?)');
        expect(params).toContain('Nike');
        callback(null, mockProducts);
      });

      const filters = { brand: 'Nike' };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
      expect(db.all).toHaveBeenCalledTimes(1);
    });

    test('should handle brand filter with different case', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', brand: 'Nike', price: 1000 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(params).toContain('nike');
        callback(null, mockProducts);
      });

      const filters = { brand: 'nike' };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });
  });

  describe('Color filter', () => {
    test('should filter by color (case insensitive)', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', color: 'Red', price: 1000 },
        { id: 2, sku: 'SKU002', name: 'Product 2', color: 'Red', price: 1200 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('LOWER(color) = LOWER(?)');
        expect(params).toContain('Red');
        callback(null, mockProducts);
      });

      const filters = { color: 'Red' };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
      expect(db.all).toHaveBeenCalledTimes(1);
    });

    test('should handle color filter with different case', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', color: 'Blue', price: 1000 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(params).toContain('BLUE');
        callback(null, mockProducts);
      });

      const filters = { color: 'BLUE' };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });
  });

  describe('Price range filters', () => {
    test('should filter by minimum price', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', price: 1500 },
        { id: 2, sku: 'SKU002', name: 'Product 2', price: 2000 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('price >= ?');
        expect(params).toContain(1500);
        callback(null, mockProducts);
      });

      const filters = { minPrice: 1500 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
      expect(db.all).toHaveBeenCalledTimes(1);
    });

    test('should filter by maximum price', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', price: 1000 },
        { id: 2, sku: 'SKU002', name: 'Product 2', price: 1200 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('price <= ?');
        expect(params).toContain(1500);
        callback(null, mockProducts);
      });

      const filters = { maxPrice: 1500 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
      expect(db.all).toHaveBeenCalledTimes(1);
    });

    test('should filter by both minimum and maximum price', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', price: 1200 },
        { id: 2, sku: 'SKU002', name: 'Product 2', price: 1400 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('price >= ?');
        expect(query).toContain('price <= ?');
        expect(params).toContain(1000);
        expect(params).toContain(1500);
        callback(null, mockProducts);
      });

      const filters = { minPrice: 1000, maxPrice: 1500 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
      expect(db.all).toHaveBeenCalledTimes(1);
    });

    test('should handle edge case where minPrice equals maxPrice', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', price: 1000 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(params).toContain(1000);
        callback(null, mockProducts);
      });

      const filters = { minPrice: 1000, maxPrice: 1000 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });

    test('should handle price filter with zero', async () => {
      const mockProducts = [];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('price >= ?');
        expect(params).toContain(0);
        callback(null, mockProducts);
      });

      const filters = { minPrice: 0 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });
  });

  describe('Combined filters', () => {
    test('should apply brand and color filters together', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', brand: 'Nike', color: 'Red', price: 1000 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('LOWER(brand) = LOWER(?)');
        expect(query).toContain('LOWER(color) = LOWER(?)');
        expect(params).toEqual(['Nike', 'Red']);
        callback(null, mockProducts);
      });

      const filters = { brand: 'Nike', color: 'Red' };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });

    test('should apply brand and price range filters together', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', brand: 'Nike', price: 1200 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('LOWER(brand) = LOWER(?)');
        expect(query).toContain('price >= ?');
        expect(query).toContain('price <= ?');
        expect(params).toEqual(['Nike', 1000, 1500]);
        callback(null, mockProducts);
      });

      const filters = { brand: 'Nike', minPrice: 1000, maxPrice: 1500 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });

    test('should apply all filters together', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', brand: 'Nike', color: 'Red', price: 1200 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('LOWER(brand) = LOWER(?)');
        expect(query).toContain('LOWER(color) = LOWER(?)');
        expect(query).toContain('price >= ?');
        expect(query).toContain('price <= ?');
        expect(params).toEqual(['Nike', 'Red', 1000, 1500]);
        callback(null, mockProducts);
      });

      const filters = { brand: 'Nike', color: 'Red', minPrice: 1000, maxPrice: 1500 };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });
  });

  describe('Empty and no filter scenarios', () => {
    test('should return all products when no filters provided', async () => {
      const mockProducts = [
        { id: 1, sku: 'SKU001', name: 'Product 1', price: 1000 },
        { id: 2, sku: 'SKU002', name: 'Product 2', price: 1200 },
        { id: 3, sku: 'SKU003', name: 'Product 3', price: 1500 }
      ];

      db.all.mockImplementation((query, params, callback) => {
        expect(query).toContain('WHERE 1=1');
        expect(params).toEqual([]);
        callback(null, mockProducts);
      });

      const filters = {};
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });

    test('should return empty array when no products match', async () => {
      db.all.mockImplementation((query, params, callback) => {
        callback(null, []);
      });

      const filters = { brand: 'NonExistentBrand' };
      const result = await searchProducts(filters);

      expect(result).toEqual([]);
    });
  });

  describe('Error handling', () => {
    test('should reject promise on database error', async () => {
      const dbError = new Error('Database connection failed');

      db.all.mockImplementation((query, params, callback) => {
        callback(dbError, null);
      });

      const filters = { brand: 'Nike' };
      
      await expect(searchProducts(filters)).rejects.toThrow('Database connection failed');
    });

    test('should handle malformed filter gracefully', async () => {
      const mockProducts = [];

      db.all.mockImplementation((query, params, callback) => {
        callback(null, mockProducts);
      });

      const filters = { brand: null };
      const result = await searchProducts(filters);

      expect(result).toEqual(mockProducts);
    });
  });

  describe('Query construction', () => {
    test('should build correct SQL query with brand filter only', async () => {
      db.all.mockImplementation((query, params, callback) => {
        expect(query).toBe('SELECT * FROM products WHERE 1=1 AND LOWER(brand) = LOWER(?)');
        expect(params).toEqual(['Nike']);
        callback(null, []);
      });

      await searchProducts({ brand: 'Nike' });
    });

    test('should build correct SQL query with color filter only', async () => {
      db.all.mockImplementation((query, params, callback) => {
        expect(query).toBe('SELECT * FROM products WHERE 1=1 AND LOWER(color) = LOWER(?)');
        expect(params).toEqual(['Red']);
        callback(null, []);
      });

      await searchProducts({ color: 'Red' });
    });

    test('should build correct SQL query with minPrice filter only', async () => {
      db.all.mockImplementation((query, params, callback) => {
        expect(query).toBe('SELECT * FROM products WHERE 1=1 AND price >= ?');
        expect(params).toEqual([1000]);
        callback(null, []);
      });

      await searchProducts({ minPrice: 1000 });
    });

    test('should build correct SQL query with maxPrice filter only', async () => {
      db.all.mockImplementation((query, params, callback) => {
        expect(query).toBe('SELECT * FROM products WHERE 1=1 AND price <= ?');
        expect(params).toEqual([2000]);
        callback(null, []);
      });

      await searchProducts({ maxPrice: 2000 });
    });

    test('should maintain correct parameter order in complex query', async () => {
      db.all.mockImplementation((query, params, callback) => {
        expect(params[0]).toBe('Nike');
        expect(params[1]).toBe('Blue');
        expect(params[2]).toBe(500);
        expect(params[3]).toBe(1500);
        callback(null, []);
      });

      await searchProducts({ brand: 'Nike', color: 'Blue', minPrice: 500, maxPrice: 1500 });
    });
  });
});

