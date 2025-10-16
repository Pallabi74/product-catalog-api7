const app = require('./app');
require('./db/database'); // Initialize database connection

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


