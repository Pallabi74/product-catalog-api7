const csvService = require('../services/csvService');
const dbService = require('../services/dbService');

/**
 * Handle CSV file upload and product storage
 */
async function uploadProducts(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Parse and validate CSV
    const { validProducts, failedRows } = await csvService.parseAndValidateCSV(req.file.path);

    // Insert valid products into database
    const { stored, failed } = await dbService.insertProducts(validProducts);

    // Combine validation failures and database failures
    const allFailures = [
      ...failedRows,
      ...failed.map(f => ({
        sku: f.sku,
        errors: [f.error]
      }))
    ];

    res.status(200).json({
      stored,
      failed: allFailures
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all products with pagination
 */
async function listProducts(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;

    if (page < 1 || limit < 1) {
      return res.status(400).json({ error: 'Invalid pagination parameters' });
    }

    const products = await dbService.getProducts(page, limit);
    const totalCount = await dbService.getProductCount();

    res.status(200).json({
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
      products
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Search products with filters
 */
async function searchProducts(req, res, next) {
  try {
    const filters = {};

    if (req.query.brand) {
      filters.brand = req.query.brand;
    }

    if (req.query.color) {
      filters.color = req.query.color;
    }

    if (req.query.minPrice) {
      const minPrice = parseInt(req.query.minPrice);
      if (isNaN(minPrice)) {
        return res.status(400).json({ error: 'minPrice must be a valid number' });
      }
      filters.minPrice = minPrice;
    }

    if (req.query.maxPrice) {
      const maxPrice = parseInt(req.query.maxPrice);
      if (isNaN(maxPrice)) {
        return res.status(400).json({ error: 'maxPrice must be a valid number' });
      }
      filters.maxPrice = maxPrice;
    }

    const products = await dbService.searchProducts(filters);

    res.status(200).json(products);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  uploadProducts,
  listProducts,
  searchProducts
};


