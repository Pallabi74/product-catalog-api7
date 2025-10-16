const db = require('../db/database');

/**
 * Insert products into database
 * @param {Array} products - Array of product objects
 * @returns {Promise<{stored: number, failed: Array}>}
 */
function insertProducts(products) {
  return new Promise((resolve, reject) => {
    let stored = 0;
    let processed = 0;
    const failed = [];

    if (products.length === 0) {
      return resolve({ stored: 0, failed: [] });
    }

    const insertQuery = `
      INSERT OR REPLACE INTO products (sku, name, brand, color, size, mrp, price, quantity)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    products.forEach((product, index) => {
      db.run(
        insertQuery,
        [
          product.sku,
          product.name,
          product.brand,
          product.color,
          product.size,
          product.mrp,
          product.price,
          product.quantity
        ],
        function (err) {
          processed++;

          if (err) {
            failed.push({
              sku: product.sku,
              error: err.message
            });
          } else {
            stored++;
          }

          // When all products are processed
          if (processed === products.length) {
            resolve({ stored, failed });
          }
        }
      );
    });
  });
}

/**
 * Get all products with pagination
 * @param {number} page - Page number (default 1)
 * @param {number} limit - Items per page (default 50)
 * @returns {Promise<Array>}
 */
function getProducts(page = 1, limit = 50) {
  return new Promise((resolve, reject) => {
    const offset = (page - 1) * limit;
    const query = 'SELECT * FROM products LIMIT ? OFFSET ?';

    db.all(query, [limit, offset], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

/**
 * Get total count of products
 * @returns {Promise<number>}
 */
function getProductCount() {
  return new Promise((resolve, reject) => {
    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row.count);
      }
    });
  });
}

/**
 * Search products with filters
 * @param {Object} filters - Filter criteria {brand, color, minPrice, maxPrice}
 * @returns {Promise<Array>}
 */
function searchProducts(filters) {
  return new Promise((resolve, reject) => {
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (filters.brand) {
      query += ' AND LOWER(brand) = LOWER(?)';
      params.push(filters.brand);
    }

    if (filters.color) {
      query += ' AND LOWER(color) = LOWER(?)';
      params.push(filters.color);
    }

    if (filters.minPrice !== undefined) {
      query += ' AND price >= ?';
      params.push(filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      query += ' AND price <= ?';
      params.push(filters.maxPrice);
    }

    db.all(query, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

module.exports = {
  insertProducts,
  getProducts,
  getProductCount,
  searchProducts
};


