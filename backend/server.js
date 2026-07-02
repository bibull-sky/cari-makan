import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

const app = express();
const PORT = process.env.PORT || 5000;
const ADMIN_EMAIL = 'admin@carimakan.test';
const ADMIN_PASSWORD = 'admin123';

app.use(cors());
app.use(express.json());

// Helper functions to read/write db.json
const ensureDefaultData = (db) => {
  const normalizedDb = {
    users: Array.isArray(db.users) ? db.users : [],
    orders: Array.isArray(db.orders) ? db.orders : [],
    customMenus: Array.isArray(db.customMenus) ? db.customMenus : []
  };

  normalizedDb.orders = normalizedDb.orders.map(order => ({
    ...order,
    status: order.status || 'Diproses',
    paymentStatus: order.paymentStatus || 'Belum Dibayar',
    statusUpdatedAt: order.statusUpdatedAt || order.createdAt || new Date().toISOString()
  }));

  const adminIndex = normalizedDb.users.findIndex(user => user.email === ADMIN_EMAIL);
  const adminUser = {
    id: 'admin-001',
    name: 'Admin CariMakan',
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: 'admin',
    cart: []
  };

  if (adminIndex >= 0) {
    normalizedDb.users[adminIndex] = {
      ...adminUser,
      ...normalizedDb.users[adminIndex],
      role: 'admin',
      cart: normalizedDb.users[adminIndex].cart || []
    };
  } else {
    normalizedDb.users.unshift(adminUser);
  }

  return normalizedDb;
};

const readDB = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(ensureDefaultData({}), null, 2));
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return ensureDefaultData(JSON.parse(data));
  } catch (error) {
    console.error('Error reading DB:', error);
    return ensureDefaultData({});
  }
};

const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing DB:', error);
  }
};

// Helper middleware to authenticate using simple Authorization header: Bearer <email>
const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized. Missing token.' });
  }
  const email = authHeader.split(' ')[1];
  const db = readDB();
  const user = db.users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized. Invalid session.' });
  }
  req.user = user;
  next();
};

const authenticateAdmin = (req, res, next) => {
  authenticateUser(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden. Admin access only.' });
    }
    next();
  });
};

const buildCustomMenu = ({ name, category, area, price, imageUrl, description, instructions }) => ({
  idMeal: `local-${Date.now()}`,
  strMeal: name,
  strCategory: category,
  strArea: area || 'CariMakan',
  strMealThumb: imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  strInstructions: instructions || description || 'Menu dibuat langsung oleh admin CariMakan.',
  price: Number(price),
  isCustom: true,
  createdAt: new Date().toISOString()
});

const applyMenuPayload = (menu, { name, category, area, price, imageUrl, description, instructions }) => ({
  ...menu,
  strMeal: name.trim(),
  strCategory: category.trim(),
  strArea: area ? area.trim() : 'CariMakan',
  strMealThumb: imageUrl ? imageUrl.trim() : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  strInstructions: instructions?.trim() || description?.trim() || 'Menu dibuat langsung oleh admin CariMakan.',
  price: Number(price),
  updatedAt: new Date().toISOString()
});

const getCustomMenus = (db, { query = '', category = 'All' } = {}) => {
  const normalizedQuery = query.trim().toLowerCase();
  return db.customMenus.filter(menu => {
    const matchesQuery = !normalizedQuery || menu.strMeal.toLowerCase().includes(normalizedQuery);
    const matchesCategory = category === 'All' || menu.strCategory === category;
    return matchesQuery && matchesCategory;
  });
};

// --- MENU ENDPOINTS ---

app.get('/api/meals/search', (req, res) => {
  const query = req.query.q || '';
  try {
    const db = readDB();
    const customMenus = getCustomMenus(db, { query });
    res.json({ meals: customMenus });
  } catch (error) {
    console.error('Error searching menus:', error);
    res.status(500).json({ message: 'Failed to fetch menu items' });
  }
});

app.get('/api/meals/categories', (req, res) => {
  try {
    const db = readDB();
    const customCategories = [...new Set(db.customMenus.map(menu => menu.strCategory).filter(Boolean))]
      .map((categoryName, index) => ({
        idCategory: `local-${index + 1}`,
        strCategory: categoryName,
        strCategoryThumb: '',
        strCategoryDescription: 'Kategori menu lokal CariMakan'
      }));

    res.json({ categories: customCategories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

app.get('/api/meals/category/:categoryName', (req, res) => {
  const { categoryName } = req.params;
  try {
    const db = readDB();
    const customMenus = getCustomMenus(db, { category: categoryName });
    res.json({ meals: customMenus });
  } catch (error) {
    console.error('Error filtering by category:', error);
    res.status(500).json({ message: 'Failed to fetch category meals' });
  }
});

app.get('/api/meals/:id', (req, res) => {
  const { id } = req.params;
  try {
    const db = readDB();
    const customMenu = db.customMenus.find(menu => menu.idMeal === id);
    if (customMenu) {
      return res.json({ meal: customMenu });
    }
    return res.status(404).json({ message: 'Meal not found' });
  } catch (error) {
    console.error('Error fetching meal detail:', error);
    res.status(500).json({ message: 'Failed to fetch meal detail' });
  }
});


// --- AUTHENTICATION ---

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  
  const db = readDB();
  const existingUser = db.users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: 'Email already registered' });
  }

  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    password, // in a real app, this should be hashed
    role: 'customer',
    cart: []
  };

  db.users.push(newUser);
  writeDB(db);

  // Simple token is just the email for demo purposes
  const token = email;
  res.status(201).json({
    message: 'User registered successfully',
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
    token
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const db = readDB();
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const token = email;
  res.json({
    message: 'Login successful',
    user: { id: user.id, name: user.name, email: user.email, role: user.role || 'customer' },
    token
  });
});


// --- ADMIN MENU MANAGEMENT ---

app.get('/api/admin/menus', authenticateAdmin, (req, res) => {
  const db = readDB();
  res.json({ menus: db.customMenus });
});

app.post('/api/admin/menus', authenticateAdmin, (req, res) => {
  const { name, category, price, area, imageUrl, description, instructions } = req.body;
  if (!name || !category || !price) {
    return res.status(400).json({ message: 'Name, category and price are required' });
  }

  const parsedPrice = Number(price);
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: 'Price must be a positive number' });
  }

  const db = readDB();
  const newMenu = buildCustomMenu({
    name: name.trim(),
    category: category.trim(),
    area: area ? area.trim() : '',
    price: parsedPrice,
    imageUrl: imageUrl ? imageUrl.trim() : '',
    description: description ? description.trim() : '',
    instructions: instructions ? instructions.trim() : ''
  });

  db.customMenus.unshift(newMenu);
  writeDB(db);

  res.status(201).json({ message: 'Menu added successfully', menu: newMenu });
});

app.put('/api/admin/menus/:id', authenticateAdmin, (req, res) => {
  const { name, category, price, area, imageUrl, description, instructions } = req.body;
  if (!name || !category || !price) {
    return res.status(400).json({ message: 'Name, category and price are required' });
  }

  const parsedPrice = Number(price);
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: 'Price must be a positive number' });
  }

  const db = readDB();
  const menuIndex = db.customMenus.findIndex(menu => menu.idMeal === req.params.id);
  if (menuIndex === -1) {
    return res.status(404).json({ message: 'Menu not found' });
  }

  const updatedMenu = applyMenuPayload(db.customMenus[menuIndex], {
    name,
    category,
    area,
    price: parsedPrice,
    imageUrl,
    description,
    instructions
  });

  db.customMenus[menuIndex] = updatedMenu;
  db.users = db.users.map(user => ({
    ...user,
    cart: Array.isArray(user.cart)
      ? user.cart.map(item => item.idMeal === updatedMenu.idMeal
        ? {
            ...item,
            strMeal: updatedMenu.strMeal,
            strCategory: updatedMenu.strCategory,
            strArea: updatedMenu.strArea,
            strMealThumb: updatedMenu.strMealThumb,
            strInstructions: updatedMenu.strInstructions,
            price: updatedMenu.price
          }
        : item)
      : []
  }));

  writeDB(db);
  res.json({ message: 'Menu updated successfully', menu: updatedMenu });
});

app.delete('/api/admin/menus/:id', authenticateAdmin, (req, res) => {
  const db = readDB();
  const menuIndex = db.customMenus.findIndex(menu => menu.idMeal === req.params.id);
  if (menuIndex === -1) {
    return res.status(404).json({ message: 'Menu not found' });
  }

  const [deletedMenu] = db.customMenus.splice(menuIndex, 1);
  db.users = db.users.map(user => ({
    ...user,
    cart: Array.isArray(user.cart)
      ? user.cart.filter(item => item.idMeal !== deletedMenu.idMeal)
      : []
  }));

  writeDB(db);
  res.json({ message: 'Menu deleted successfully', menu: deletedMenu });
});


// --- CART MANAGEMENT ---

app.get('/api/cart', authenticateUser, (req, res) => {
  res.json({ cart: req.user.cart || [] });
});

app.post('/api/cart', authenticateUser, (req, res) => {
  const { cart } = req.body;
  if (!Array.isArray(cart)) {
    return res.status(400).json({ message: 'Cart must be an array' });
  }

  const db = readDB();
  const userIdx = db.users.findIndex(u => u.email === req.user.email);
  db.users[userIdx].cart = cart;
  writeDB(db);

  res.json({ message: 'Cart updated successfully', cart });
});


// --- ORDER MANAGEMENT ---

app.post('/api/orders', authenticateUser, (req, res) => {
  const { items, shippingDetails, paymentMethod, total } = req.body;
  if (!items || items.length === 0 || !shippingDetails || !paymentMethod) {
    return res.status(400).json({ message: 'Order details are incomplete' });
  }

  const db = readDB();
  const newOrder = {
    id: 'ORD-' + Math.floor(100000 + Math.random() * 900000).toString(),
    userId: req.user.id,
    userEmail: req.user.email,
    items,
    shippingDetails,
    paymentMethod,
    total,
    status: 'Diproses',
    paymentStatus: paymentMethod === 'Bayar di Tempat (COD)' ? 'Belum Dibayar' : 'Menunggu Konfirmasi',
    statusUpdatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };

  db.orders.push(newOrder);

  // Clear cart for the user
  const userIdx = db.users.findIndex(u => u.email === req.user.email);
  db.users[userIdx].cart = [];
  
  writeDB(db);

  res.status(201).json({
    message: 'Order placed successfully',
    order: newOrder
  });
});

app.get('/api/orders', authenticateUser, (req, res) => {
  const db = readDB();
  const canViewAllOrders = ['admin', 'restoran'].includes(req.user.role);
  const orders = canViewAllOrders
    ? db.orders
    : db.orders.filter(o => o.userId === req.user.id);

  res.json({ orders });
});

app.put('/api/admin/orders/:id', authenticateAdmin, (req, res) => {
  const allowedStatuses = ['Diproses', 'Disiapkan', 'Dikirim', 'Selesai', 'Dibatalkan'];
  const allowedPaymentStatuses = ['Belum Dibayar', 'Menunggu Konfirmasi', 'Sudah Dibayar'];
  const { status, paymentStatus } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid order status' });
  }

  if (!allowedPaymentStatuses.includes(paymentStatus)) {
    return res.status(400).json({ message: 'Invalid payment status' });
  }

  const db = readDB();
  const orderIndex = db.orders.findIndex(order => order.id === req.params.id);
  if (orderIndex === -1) {
    return res.status(404).json({ message: 'Order not found' });
  }

  db.orders[orderIndex] = {
    ...db.orders[orderIndex],
    status,
    paymentStatus,
    statusUpdatedAt: new Date().toISOString()
  };

  writeDB(db);
  res.json({ message: 'Order updated successfully', order: db.orders[orderIndex] });
});

app.listen(PORT, () => {
  console.log(`CariMakan Backend listening on http://localhost:${PORT}`);
});
