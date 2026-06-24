import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import { prisma } from '../prismaClient';
import { authenticate, authorizeRole } from '../middleware/auth';

const router = Router();
router.use(authenticate, authorizeRole(['ADMIN']));

// Dashboard Stats
router.get('/dashboard', async (req: any, res: any) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStores = await prisma.store.count();
    const totalRatings = await prisma.rating.count();
    
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add new user
router.post('/users', [
  body('name').isLength({ min: 20, max: 60 }),
  body('email').isEmail(),
  body('password').isLength({ min: 8, max: 16 }).matches(/[A-Z]/).matches(/[!@#$%^&*(),.?":{}|<>]/),
  body('address').isLength({ max: 400 }),
  body('role').isIn(['ADMIN', 'NORMAL', 'STORE_OWNER'])
], async (req: any, res: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, address, role } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email in use' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, address, role }
    });

    res.status(201).json({ id: user.id, name, email, role });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add new store
router.post('/stores', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('address').notEmpty(),
  body('ownerId').notEmpty()
], async (req: any, res: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, address, ownerId } = req.body;

  try {
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== 'STORE_OWNER') {
      return res.status(400).json({ error: 'Valid STORE_OWNER id is required' });
    }

    const store = await prisma.store.create({
      data: { name, email, address, ownerId }
    });

    res.status(201).json(store);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get users list with filtering and sorting
router.get('/users', async (req: any, res: any) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;
    
    const where: any = {};
    if (name) where.name = { contains: String(name), mode: 'insensitive' };
    if (email) where.email = { contains: String(email), mode: 'insensitive' };
    if (address) where.address = { contains: String(address), mode: 'insensitive' };
    if (role) where.role = role;

    const orderBy: any = {};
    if (sortBy && ['name', 'email', 'address', 'role'].includes(String(sortBy))) {
      orderBy[String(sortBy)] = sortOrder === 'desc' ? 'desc' : 'asc';
    } else {
      orderBy['createdAt'] = 'desc';
    }

    const users = await prisma.user.findMany({
      where,
      orderBy,
      select: { id: true, name: true, email: true, address: true, role: true }
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single user details
router.get('/users/:id', async (req: any, res: any) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, name: true, email: true, address: true, role: true, storesOwned: { include: { ratings: true } } }
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    let storeRatings = null;
    if (user.role === 'STORE_OWNER') {
      // Calculate rating for their stores
      storeRatings = user.storesOwned.map(store => {
        const avg = store.ratings.length > 0 
          ? store.ratings.reduce((acc, r) => acc + r.score, 0) / store.ratings.length 
          : 0;
        return { storeId: store.id, storeName: store.name, averageRating: avg };
      });
    }

    res.json({ ...user, storeRatings });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get stores list with filtering and sorting
router.get('/stores', async (req: any, res: any) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;
    
    const where: any = {};
    if (name) where.name = { contains: String(name), mode: 'insensitive' };
    if (email) where.email = { contains: String(email), mode: 'insensitive' };
    if (address) where.address = { contains: String(address), mode: 'insensitive' };

    const orderBy: any = {};
    if (sortBy && ['name', 'email', 'address'].includes(String(sortBy))) {
      orderBy[String(sortBy)] = sortOrder === 'desc' ? 'desc' : 'asc';
    } else {
      orderBy['createdAt'] = 'desc';
    }

    const stores = await prisma.store.findMany({
      where,
      orderBy,
      include: { ratings: true }
    });

    const storesWithRating = stores.map(store => {
      const averageRating = store.ratings.length > 0 
        ? store.ratings.reduce((acc, r) => acc + r.score, 0) / store.ratings.length 
        : 0;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating
      };
    });

    // Handle sorting by rating (calculated field)
    if (sortBy === 'rating') {
      storesWithRating.sort((a, b) => sortOrder === 'desc' ? b.averageRating - a.averageRating : a.averageRating - b.averageRating);
    }

    res.json(storesWithRating);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
