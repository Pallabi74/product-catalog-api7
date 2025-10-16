const fs = require('fs');
const csv = require('csv-parser');

/**
 * Parse and validate CSV file
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<{validProducts: Array, failedRows: Array}>}
 */
function parseAndValidateCSV(filePath) {
  return new Promise((resolve, reject) => {
    const validProducts = [];
    const failedRows = [];
    let rowNumber = 1; // Start from 1 (header is row 0)

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        rowNumber++;
        const validation = validateProduct(row, rowNumber);
        
        if (validation.isValid) {
          validProducts.push(validation.product);
        } else {
          failedRows.push({
            row: rowNumber,
            data: row,
            errors: validation.errors
          });
        }
      })
      .on('end', () => {
        // Clean up uploaded file
        fs.unlink(filePath, (err) => {
          if (err) console.error('Error deleting temp file:', err);
        });
        
        resolve({ validProducts, failedRows });
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

/**
 * Validate a single product row
 * @param {Object} row - CSV row data
 * @param {number} rowNumber - Row number for error reporting
 * @returns {Object} - Validation result
 */
function validateProduct(row, rowNumber) {
  const errors = [];
  
  // Check required fields
  if (!row.sku || row.sku.trim() === '') {
    errors.push('SKU is required');
  }
  if (!row.name || row.name.trim() === '') {
    errors.push('Name is required');
  }
  if (!row.brand || row.brand.trim() === '') {
    errors.push('Brand is required');
  }
  if (!row.mrp || row.mrp.trim() === '') {
    errors.push('MRP is required');
  }
  if (!row.price || row.price.trim() === '') {
    errors.push('Price is required');
  }

  // Convert numeric fields
  const mrp = parseInt(row.mrp);
  const price = parseInt(row.price);
  const quantity = row.quantity ? parseInt(row.quantity) : 0;

  // Validate numeric fields
  if (isNaN(mrp)) {
    errors.push('MRP must be a valid number');
  }
  if (isNaN(price)) {
    errors.push('Price must be a valid number');
  }
  if (isNaN(quantity)) {
    errors.push('Quantity must be a valid number');
  }

  // Validate business rules
  if (!isNaN(price) && !isNaN(mrp) && price > mrp) {
    errors.push('Price must be less than or equal to MRP');
  }
  if (!isNaN(quantity) && quantity < 0) {
    errors.push('Quantity must be greater than or equal to 0');
  }

  if (errors.length > 0) {
    return { isValid: false, errors };
  }

  // Return validated product
  return {
    isValid: true,
    product: {
      sku: row.sku.trim(),
      name: row.name.trim(),
      brand: row.brand.trim(),
      color: row.color ? row.color.trim() : null,
      size: row.size ? row.size.trim() : null,
      mrp: mrp,
      price: price,
      quantity: quantity
    }
  };
}

module.exports = {
  parseAndValidateCSV,
  validateProduct
};


