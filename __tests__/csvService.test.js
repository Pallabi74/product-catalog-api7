const fs = require('fs');
const path = require('path');
const { parseAndValidateCSV, validateProduct } = require('../src/services/csvService');

describe('CSV Service - validateProduct', () => {
  describe('Required field validation', () => {
    test('should fail when SKU is missing', () => {
      const row = {
        sku: '',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('SKU is required');
    });

    test('should fail when name is missing', () => {
      const row = {
        sku: 'SKU123',
        name: '',
        brand: 'Brand A',
        mrp: '100',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Name is required');
    });

    test('should fail when brand is missing', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: '',
        mrp: '100',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Brand is required');
    });

    test('should fail when MRP is missing', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('MRP is required');
    });

    test('should fail when price is missing', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: ''
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Price is required');
    });

    test('should fail when multiple required fields are missing', () => {
      const row = {
        sku: '',
        name: '',
        brand: '',
        mrp: '',
        price: ''
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(5);
    });
  });

  describe('Numeric field validation', () => {
    test('should fail when MRP is not a valid number', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: 'invalid',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('MRP must be a valid number');
    });

    test('should fail when price is not a valid number', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: 'invalid'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Price must be a valid number');
    });

    test('should fail when quantity is not a valid number', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80',
        quantity: 'invalid'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Quantity must be a valid number');
    });

    test('should accept valid numeric values', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80',
        quantity: '10'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
      expect(result.product.mrp).toBe(100);
      expect(result.product.price).toBe(80);
      expect(result.product.quantity).toBe(10);
    });
  });

  describe('Business rule validation', () => {
    test('should fail when price is greater than MRP', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '80',
        price: '100'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Price must be less than or equal to MRP');
    });

    test('should pass when price equals MRP', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '100'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
    });

    test('should pass when price is less than MRP', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
    });

    test('should fail when quantity is negative', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80',
        quantity: '-5'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Quantity must be greater than or equal to 0');
    });

    test('should pass when quantity is zero', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80',
        quantity: '0'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
      expect(result.product.quantity).toBe(0);
    });
  });

  describe('Optional field handling', () => {
    test('should handle missing optional fields (color, size, quantity)', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        mrp: '100',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
      expect(result.product.color).toBe(null);
      expect(result.product.size).toBe(null);
      expect(result.product.quantity).toBe(0);
    });

    test('should include optional fields when present', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        color: 'Blue',
        size: 'M',
        mrp: '100',
        price: '80',
        quantity: '10'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
      expect(result.product.color).toBe('Blue');
      expect(result.product.size).toBe('M');
      expect(result.product.quantity).toBe(10);
    });

    test('should trim whitespace from all fields', () => {
      const row = {
        sku: '  SKU123  ',
        name: '  Product Name  ',
        brand: '  Brand A  ',
        color: '  Blue  ',
        size: '  M  ',
        mrp: '100',
        price: '80'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
      expect(result.product.sku).toBe('SKU123');
      expect(result.product.name).toBe('Product Name');
      expect(result.product.brand).toBe('Brand A');
      expect(result.product.color).toBe('Blue');
      expect(result.product.size).toBe('M');
    });
  });

  describe('Complex validation scenarios', () => {
    test('should return valid product with all fields correct', () => {
      const row = {
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        color: 'Blue',
        size: 'M',
        mrp: '1500',
        price: '1200',
        quantity: '50'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(true);
      expect(result.product).toEqual({
        sku: 'SKU123',
        name: 'Product Name',
        brand: 'Brand A',
        color: 'Blue',
        size: 'M',
        mrp: 1500,
        price: 1200,
        quantity: 50
      });
    });

    test('should accumulate multiple errors', () => {
      const row = {
        sku: '',
        name: '',
        brand: 'Brand A',
        mrp: 'invalid',
        price: '150',
        quantity: '-5'
      };
      
      const result = validateProduct(row, 2);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(4);
    });
  });
});

describe('CSV Service - parseAndValidateCSV', () => {
  const testDir = path.join(__dirname, 'test-files');
  
  beforeAll(() => {
    // Create test directory if it doesn't exist
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }
  });

  afterAll(() => {
    // Clean up test directory
    if (fs.existsSync(testDir)) {
      const files = fs.readdirSync(testDir);
      files.forEach(file => {
        fs.unlinkSync(path.join(testDir, file));
      });
      fs.rmdirSync(testDir);
    }
  });

  test('should parse valid CSV file successfully', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity
SKU001,Product 1,Brand A,Red,L,1000,800,10
SKU002,Product 2,Brand B,Blue,M,1500,1200,20`;
    
    const filePath = path.join(testDir, 'valid.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(2);
    expect(result.failedRows.length).toBe(0);
    expect(result.validProducts[0].sku).toBe('SKU001');
    expect(result.validProducts[1].sku).toBe('SKU002');
  });

  test('should handle CSV with validation errors', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity
SKU001,Product 1,Brand A,Red,L,1000,800,10
,Product 2,Brand B,Blue,M,1500,1200,20
SKU003,Product 3,Brand C,Green,S,invalid,500,5`;
    
    const filePath = path.join(testDir, 'with-errors.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(1);
    expect(result.failedRows.length).toBe(2);
    expect(result.validProducts[0].sku).toBe('SKU001');
  });

  test('should handle CSV with price greater than MRP', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity
SKU001,Product 1,Brand A,Red,L,800,1000,10`;
    
    const filePath = path.join(testDir, 'price-error.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(0);
    expect(result.failedRows.length).toBe(1);
    expect(result.failedRows[0].errors).toContain('Price must be less than or equal to MRP');
  });

  test('should handle empty CSV file', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity`;
    
    const filePath = path.join(testDir, 'empty.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(0);
    expect(result.failedRows.length).toBe(0);
  });

  test('should handle CSV with mixed valid and invalid rows', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity
SKU001,Product 1,Brand A,Red,L,1000,800,10
,,,,,,,
SKU003,Product 3,Brand C,Green,S,2000,1800,5
SKU004,Product 4,Brand D,Yellow,XL,1500,1600,15
SKU005,Product 5,Brand E,Black,M,3000,2500,30`;
    
    const filePath = path.join(testDir, 'mixed.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(3);
    expect(result.failedRows.length).toBe(2);
  });

  test('should track row numbers for failed rows', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity
SKU001,Product 1,Brand A,Red,L,1000,800,10
,Product 2,Brand B,Blue,M,1500,1200,20
SKU003,Product 3,Brand C,Green,S,2000,1800,5
,Product 4,Brand D,Yellow,XL,invalid,1500,15`;
    
    const filePath = path.join(testDir, 'row-numbers.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.failedRows.length).toBe(2);
    expect(result.failedRows[0].row).toBe(3);
    expect(result.failedRows[1].row).toBe(5);
  });

  test('should handle CSV with optional fields missing', async () => {
    const csvContent = `sku,name,brand,mrp,price
SKU001,Product 1,Brand A,1000,800
SKU002,Product 2,Brand B,1500,1200`;
    
    const filePath = path.join(testDir, 'optional-missing.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(2);
    expect(result.validProducts[0].color).toBe(null);
    expect(result.validProducts[0].size).toBe(null);
    expect(result.validProducts[0].quantity).toBe(0);
  });

  test('should handle CSV with negative quantity', async () => {
    const csvContent = `sku,name,brand,color,size,mrp,price,quantity
SKU001,Product 1,Brand A,Red,L,1000,800,-5`;
    
    const filePath = path.join(testDir, 'negative-quantity.csv');
    fs.writeFileSync(filePath, csvContent);
    
    const result = await parseAndValidateCSV(filePath);
    
    expect(result.validProducts.length).toBe(0);
    expect(result.failedRows.length).toBe(1);
    expect(result.failedRows[0].errors).toContain('Quantity must be greater than or equal to 0');
  });
});

