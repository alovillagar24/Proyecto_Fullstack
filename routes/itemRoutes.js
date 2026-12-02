const router = require('express').Router();
const mongoose = require('mongoose');
const Item = require('../models/Item');
const auth = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/items (user ve los propios, admin ve todos)
router.get('/', auth, authorizeRole('user', 'admin'), async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const items = await Item.find(filter).sort({ createdAt: -1 });
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ error: 'Error al obtener los elementos' });
  }
});

// POST /api/items
router.post('/', auth, authorizeRole('user', 'admin'), async (req, res) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;

    if (!title) {
      return res.status(400).json({ error: 'El título del elemento es obligatorio.' });
    }

    const newItem = new Item({
      title,
      description,
      dueDate: dueDate && !isNaN(dueDate.getTime()) ? dueDate : null,
      userId: req.user._id
    });

    const savedItem = await newItem.save();
    return res.status(201).json(savedItem);
  } catch (err) {
    return res.status(400).json({ error: 'Error al crear el elemento' });
  }
});

// PUT /api/items/:id
router.put('/:id', auth, authorizeRole('user', 'admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Identificador de elemento inválido.' });
    }

    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';

    if (!title) {
      return res.status(400).json({ error: 'El título del elemento es obligatorio.' });
    }

    const updateData = { title, description };
    if (req.body.dueDate) {
      const d = new Date(req.body.dueDate);
      if (!isNaN(d.getTime())) updateData.dueDate = d;
    }
    if (req.body.calendarEventId !== undefined) {
      updateData.calendarEventId = req.body.calendarEventId;
    }

    const query =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, userId: req.user._id };

    const updatedItem = await Item.findOneAndUpdate(query, updateData, {
      new: true,
      runValidators: true
    });

    if (!updatedItem) {
      return res.status(404).json({ error: 'Elemento no encontrado o no autorizado' });
    }

    return res.json(updatedItem);
  } catch (err) {
    return res.status(400).json({ error: 'Error al actualizar el elemento' });
  }
});

// DELETE /api/items/:id
router.delete('/:id', auth, authorizeRole('user', 'admin'), async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Identificador de elemento inválido.' });
    }

    const query =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, userId: req.user._id };

    const deletedItem = await Item.findOneAndDelete(query);

    if (!deletedItem) {
      return res.status(404).json({ error: 'Elemento no encontrado o no autorizado' });
    }

    return res.json({ message: 'Elemento eliminado correctamente' });
  } catch (err) {
    return res.status(400).json({ error: 'Error al eliminar el elemento' });
  }
});

module.exports = router;