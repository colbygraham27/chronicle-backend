const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');

router.get('/', auth, async (req, res) => {
  try {
    const [user, entries, habits, highlights] = await Promise.all([
      prisma.user.findUnique({
        where: { id: req.userId },
        select: { id: true, email: true, name: true, createdAt: true },
      }),
      prisma.entry.findMany({
        where: { userId: req.userId },
        include: { habitLogs: true },
        orderBy: { date: 'asc' },
      }),
      prisma.habit.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.highlight.findMany({
        where: { userId: req.userId },
        orderBy: { date: 'asc' },
      }),
    ]);

    res.json({ user, entries, habits, highlights });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
