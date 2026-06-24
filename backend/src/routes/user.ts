import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../prismaClient';
import { authenticate, authorizeRole, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate, authorizeRole(['NORMAL']));

// Get list of stores (with overall rating and user's specific rating)
router.get('/stores', async (req: any, res: any) => {
  try {
    const { search } = req.query;
    const userId = (req as AuthRequest).user!.id;

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: 'insensitive' } },
        { address: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const stores = await prisma.store.findMany({
      where,
      include: { 
        ratings: true
      }
    });

    const storesWithRatingInfo = stores.map(store => {
      const averageRating = store.ratings.length > 0 
        ? store.ratings.reduce((acc, r) => acc + r.score, 0) / store.ratings.length 
        : 0;
      
      const userRatingObj = store.ratings.find(r => r.userId === userId);
      
      return {
        id: store.id,
        name: store.name,
        address: store.address,
        averageRating,
        userRating: userRatingObj ? userRatingObj.score : null
      };
    });

    res.json(storesWithRatingInfo);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit or modify a rating
router.post('/stores/:storeId/rate', [
  body('score').isInt({ min: 1, max: 5 }).withMessage('Score must be an integer between 1 and 5')
], async (req: any, res: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { storeId } = req.params;
  const { score } = req.body;
  const userId = (req as AuthRequest).user!.id;

  try {
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) return res.status(404).json({ error: 'Store not found' });

    // Upsert rating
    const rating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId,
          storeId
        }
      },
      update: {
        score
      },
      create: {
        userId,
        storeId,
        score
      }
    });

    res.json({ message: 'Rating submitted successfully', rating });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
