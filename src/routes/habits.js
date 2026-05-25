const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');

// GET ALL HABITS
router.get('/', auth, async (req, res) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'asc' },
    });
    res.json(habits);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// CREATE HABIT
router.post('/', auth, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const habit = await prisma.habit.create({
      data: { name, userId: req.userId },
    });
    res.status(201).json(habit);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// UPDATE HABIT
router.put('/:id', auth, async (req, res) => {
  const { name, streak } = req.body;
  try {
    const habit = await prisma.habit.update({
      where: { id: req.params.id },
      data: { name, streak },
    });
    res.json(habit);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE HABIT
router.delete('/:id', auth, async (req, res) => {
  try {
    await prisma.habit.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
