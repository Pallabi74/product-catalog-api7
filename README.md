# Product Catalog API & Storefront

Live Demo: https://product-catalog-api7.onrender.com/

A Node.js backend service for managing product catalogs via CSV uploads. This service allows sellers to upload, validate, store, and search product data through REST APIs.

## Tech Stack

- **Node.js** with **Express**
- **SQLite3** for database
- **Multer** for file uploads
- **csv-parser** for CSV processing

## Features

- ✅ CSV file upload with validation
- ✅ Product data validation (required fields, price constraints, quantity checks)
- ✅ SQLite database storage
- ✅ List all products with pagination
- ✅ Search/filter products by brand, color, and price range
- ✅ Error handling and validation feedback

## Project Structure

```
/
├── src/
│   ├── app.js                      # Express app setup
│   ├── server.js                   # Server entry point
│   ├── routes/
│   │   └── products.js             # Product routes
│   ├── controllers/
│   │   └── productController.js    # Business logic
│   ├── services/
│   │   ├── csvService.js           # CSV parsing & validation
│   │   └── dbService.js            # Database operations
│   ├── db/
│   │   └── database.js             # SQLite connection
│   └── middleware/
│       └── errorHandler.js         # Error handling
├── uploads/                        # Temporary CSV uploads
├── products.db                     # SQLite database file
├── products.csv                    # Sample CSV file
├── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (or navigate to project directory):
   ```bash
   cd /Users/stonezoo/Gramming/Dev/Khushi
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Server will be running on**:
   ```
   http://localhost:8000
   ```

## API Documentation

### 1. Upload CSV

Upload a CSV file containing product data. The file will be validated and valid products will be stored in the database.

**Endpoint:** `POST /upload`

**Content-Type:** `multipart/form-data`

**Request:**
```bash
curl -X POST -F "file=@products.csv" http://localhost:8000/upload
```

**Response:**
```json
{
  "stored": 18,
  "failed": [
    {
      "row": 5,
      "data": { "sku": "INVALID-001", "name": "", "brand": "TestBrand" },
      "errors": ["Name is required", "Price must be less than or equal to MRP"]
    }
  ]
}
```

**Validation Rules:**
- Required fields: `sku`, `name`, `brand`, `mrp`, `price`
- `price` must be ≤ `mrp`
- `quantity` must be ≥ 0
- All numeric fields must be valid integers

**CSV Format:**
```csv
sku,name,brand,color,size,mrp,price,quantity
TSHIRT-RED-001,Classic Cotton T-Shirt,StreamThreads,Red,M,799,499,20
JEANS-BLU-032,Slim Fit Jeans,DenimWorks,Blue,32,1999,1599,15
```

---

### 2. List All Products

Retrieve all products with pagination support.

**Endpoint:** `GET /products`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50)

**Request:**
```bash
curl http://localhost:8000/products?page=1&limit=10
```

**Response:**
```json
{
  "page": 1,
  "limit": 10,
  "total": 20,
  "totalPages": 2,
  "products": [
    {
      "sku": "TSHIRT-RED-001",
      "name": "Classic Cotton T-Shirt",
      "brand": "StreamThreads",
      "color": "Red",
      "size": "M",
      "mrp": 799,
      "price": 499,
      "quantity": 20
    },
    {
      "sku": "JEANS-BLU-032",
      "name": "Slim Fit Jeans",
      "brand": "DenimWorks",
      "color": "Blue",
      "size": "32",
      "mrp": 1999,
      "price": 1599,
      "quantity": 15
    }
  ]
}
```

---

### 3. Search Products

Search and filter products by brand, color, and/or price range.

**Endpoint:** `GET /products/search`

**Query Parameters:**
- `brand` (optional): Filter by brand name (case-insensitive)
- `color` (optional): Filter by color (case-insensitive)
- `minPrice` (optional): Minimum price (inclusive)
- `maxPrice` (optional): Maximum price (inclusive)

**Examples:**

**Filter by brand:**
```bash
curl "http://localhost:8000/products/search?brand=StreamThreads"
```

**Filter by color:**
```bash
curl "http://localhost:8000/products/search?color=Red"
```

**Filter by price range:**
```bash
curl "http://localhost:8000/products/search?minPrice=500&maxPrice=2000"
```

**Combine multiple filters:**
```bash
curl "http://localhost:8000/products/search?brand=BloomWear&maxPrice=2500"
```

**Response:**
```json
[
  {
    "sku": "DRESS-PNK-S",
    "name": "Floral Summer Dress",
    "brand": "BloomWear",
    "color": "Pink",
    "size": "S",
    "mrp": 2499,
    "price": 2199,
    "quantity": 10
  }
]
```

---

## Testing the API

### Using the Sample CSV File

A sample `products.csv` file is included in the project. You can test the upload functionality with:

```bash
curl -X POST -F "file=@products.csv" http://localhost:8000/upload
```

### Health Check

Check if the server is running:

```bash
curl http://localhost:8000/health
```

Response:
```json
{
  "status": "ok"
}
```

---

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- **200**: Success
- **400**: Bad request (validation errors, missing file, invalid parameters)
- **500**: Internal server error

**Error Response Format:**
```json
{
  "error": "Error message here"
}
```

---

## Database Schema

**Table: `products`**

| Column   | Type    | Constraints           |
|----------|---------|-----------------------|
| sku      | TEXT    | PRIMARY KEY           |
| name     | TEXT    | NOT NULL              |
| brand    | TEXT    | NOT NULL              |
| color    | TEXT    | NULL                  |
| size     | TEXT    | NULL                  |
| mrp      | INTEGER | NOT NULL              |
| price    | INTEGER | NOT NULL              |
| quantity | INTEGER | DEFAULT 0             |

---

## Notes

- CSV files are temporarily stored in the `uploads/` directory and deleted after processing
- Duplicate SKUs will be replaced with the new data (INSERT OR REPLACE)
- The SQLite database file (`products.db`) is created automatically in the root directory
- All brand and color searches are case-insensitive

---

## License

ISC


