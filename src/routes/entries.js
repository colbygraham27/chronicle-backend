const router = require('express').Router();
const auth = require('../middleware/auth');
const prisma = require('../prisma');

router.get('/', auth, async (req, res) => {
  try {
    const entries = await prisma.entry.findMany({
      where: { userId: req.userId },
      include: { habitLogs: true },
      orderBy: { date: 'desc' },
    });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:date', auth, async (req, res) => {
  try {
    const entry = await prisma.entry.findUnique({
      where: { userId_date: { userId: req.userId, date: req.params.date } },
      include: { habitLogs: true },
    });
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  const { date, rating, content, habitLogs, title } = req.body;
  console.log(`[Entry] SAVE userId=${req.userId} date=${date} title="${title}" habitLogs=${habitLogs?.length}`);
  try {
    const count = await prisma.entry.count({ where: { userId: req.userId } });
    const entry = await prisma.entry.upsert({
      where: { userId_date: { userId: req.userId, date } },
      update: { rating, content, title: title || '' },
      create: { userId: req.userId, date, rating, content, title: title || '', journalNumber: count + 1 },
    });

    if (habitLogs && habitLogs.length > 0) {
      for (const log of habitLogs) {
        await prisma.habitLog.upsert({
          where: { habitId_entryId: { habitId: log.habitId, entryId: entry.id } },
          update: { completed: log.completed },
          create: { habitId: log.habitId, entryId: entry.id, completed: log.completed, date },
        });
      }
    }

    const updated = await prisma.entry.findUnique({
      where: { id: entry.id },
      include: { habitLogs: true },
    });
    console.log(`[Entry] SAVED id=${updated.id} habitLogs=${updated.habitLogs.length}`);
    res.json(updated);
  } catch (err) {
    console.error('[Entry] DB ERROR:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await prisma.entry.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
