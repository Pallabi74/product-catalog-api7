# Test Suite Documentation

This directory contains comprehensive unit tests for the product catalog backend service.

## Test Files

### 1. `csvService.test.js`
Tests for CSV parsing and validation functionality.

**Coverage:**
- **Required field validation**: Tests for SKU, name, brand, MRP, and price
- **Numeric field validation**: Tests for valid number parsing of MRP, price, and quantity
- **Business rule validation**: 
  - Price must be less than or equal to MRP
  - Quantity must be greater than or equal to 0
- **Optional field handling**: Tests for color, size, and quantity fields
- **CSV file parsing**: Tests for complete file parsing with valid and invalid rows
- **Edge cases**: Empty files, mixed valid/invalid rows, whitespace trimming

**Test Count**: 35 tests

**Key Test Scenarios:**
```javascript
// Required field validation
- Missing SKU, name, brand, MRP, or price
- Multiple missing fields

// Numeric validation
- Invalid number formats
- Valid numeric conversions

// Business rules
- Price > MRP (should fail)
- Price = MRP (should pass)
- Negative quantity (should fail)
- Zero quantity (should pass)

// CSV parsing
- Valid CSV files
- Files with validation errors
- Empty CSV files
- Mixed valid/invalid rows
- Row number tracking for errors
```

### 2. `searchFilters.test.js`
Tests for product search and filtering functionality.

**Coverage:**
- **Brand filter**: Case-insensitive brand filtering
- **Color filter**: Case-insensitive color filtering
- **Price range filters**: Min price, max price, and combined range filtering
- **Combined filters**: Multiple filters applied simultaneously
- **Query construction**: Proper SQL query building with parameters
- **Error handling**: Database errors and edge cases

**Test Count**: 14 tests

**Key Test Scenarios:**
```javascript
// Individual filters
- Brand filter (case insensitive)
- Color filter (case insensitive)
- Minimum price filter
- Maximum price filter
- Price range (min + max)

// Combined filters
- Brand + color
- Brand + price range
- All filters combined

// Edge cases
- No filters (return all)
- No results found
- Database errors
- Zero price values
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

## Test Coverage

Current coverage for tested services:
- **csvService.js**: >97% line coverage, >97% branch coverage
- **searchProducts**: 100% coverage with comprehensive test scenarios

## Test Structure

Each test file follows a consistent structure:
1. **Setup**: Mock dependencies and create test data
2. **Test suites**: Organized by functionality
3. **Teardown**: Clean up test files and mocks

## Mock Strategy

- **Database mocking**: Uses Jest mocks for SQLite database operations
- **File system**: Creates temporary test files that are cleaned up after tests
- **Isolation**: Each test is independent with proper setup and teardown

## Best Practices

1. **Descriptive test names**: Each test clearly describes what it's testing
2. **Arrange-Act-Assert**: Tests follow the AAA pattern
3. **One assertion focus**: Each test focuses on a specific scenario
4. **Edge case coverage**: Tests include boundary conditions and error cases
5. **Clean test data**: Temporary files are created and cleaned up properly

## Adding New Tests

When adding new tests:
1. Create test file in `__tests__/` directory with `.test.js` extension
2. Follow the existing test structure and naming conventions
3. Mock external dependencies appropriately
4. Include setup and teardown hooks as needed
5. Run tests locally before committing

## CI/CD Integration

Tests can be integrated into CI/CD pipelines:
```bash
# Example CI command
npm install && npm test
```

## Troubleshooting

**Console warnings about logging after tests:**
- These are harmless warnings from the database module
- They occur due to async database connection initialization
- They do not affect test results

**File system permissions:**
- Ensure write permissions for test file creation
- Test files are created in `__tests__/test-files/` directory
- Directory is automatically cleaned up after tests

## Future Enhancements

Potential areas for additional testing:
1. Integration tests for API endpoints
2. E2E tests for complete workflows
3. Performance tests for large CSV files
4. Database integration tests with actual SQLite
5. Controller unit tests
6. Middleware unit tests

