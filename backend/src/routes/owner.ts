import { Router } from 'express';
import { prisma } from '../prismaClient';
import { authenticate, authorizeRole, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticate, authorizeRole(['STORE_OWNER']));

// Get owner dashboard stats (average rating and list of users who rated)
router.get('/dashboard', async (req: any, res: any) => {
  try {
    const ownerId = (req as AuthRequest).user!.id;

    // Find all stores owned by this owner
    const stores = await prisma.store.findMany({
      where: { ownerId },
      include: {
        ratings: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        }
      }
    });

    const dashboardData = stores.map(store => {
      const averageRating = store.ratings.length > 0 
        ? store.ratings.reduce((acc, r) => acc + r.score, 0) / store.ratings.length 
        : 0;
      
      const ratingsDetails = store.ratings.map(r => ({
        ratingId: r.id,
        score: r.score,
        userName: r.user.name,
        userEmail: r.user.email,
        createdAt: r.createdAt
      }));

      return {
        storeId: store.id,
        storeName: store.name,
        averageRating,
        totalRatings: store.ratings.length,
        ratings: ratingsDetails
      };
    });

    res.json(dashboardData);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
