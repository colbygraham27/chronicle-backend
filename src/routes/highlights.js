const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');

// GET ALL HIGHLIGHTS
router.get('/', auth, async (req, res) => {
  try {
    const highlights = await prisma.highlight.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(highlights);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// CREATE HIGHLIGHT
router.post('/', auth, async (req, res) => {
  const { type, text, journalNumber, date } = req.body;
  try {
    const highlight = await prisma.highlight.create({
      data: { type, text, journalNumber, date, userId: req.userId },
    });
    res.status(201).json(highlight);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE HIGHLIGHT
router.delete('/:id', auth, async (req, res) => {
  try {
    await prisma.highlight.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
