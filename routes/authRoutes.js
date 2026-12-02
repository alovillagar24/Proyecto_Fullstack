const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Registro de usuario
router.post('/register', async (req, res) => {
  try {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const requestedRole = req.body.role === 'admin' ? 'admin' : 'user';

    if (!username || username.length < 3) {
      return res.status(400).json({ error: 'El nombre de usuario debe tener al menos 3 caracteres.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      username,
      password: hashedPassword,
      role: requestedRole
    });

    await newUser.save();
    return res.status(201).json({
      message: 'Usuario registrado exitosamente',
      role: newUser.role
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'El nombre de usuario ya está registrado.' });
    }
    return res.status(400).json({ error: 'Datos de registro inválidos.' });
  }
});

// Login y generación de JWT con rol
router.post('/login', async (req, res) => {
  try {
    const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Debe proporcionar usuario y contraseña.' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) {
      return res.status(400).json({ error: 'Usuario o contraseña incorrectos' });
    }

    const role = user.role || 'user';
    const token = jwt.sign(
      { _id: user._id, role },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    return res.json({
      message: 'Login exitoso',
      token,
      role,
      username: user.username
    });
  } catch (err) {
    return res.status(500).json({ error: 'Error en el servidor' });
  }
});

// Endpoint de logout
router.post('/logout', (req, res) => {
  return res.status(200).json({ message: 'Sesión cerrada correctamente' });
});

module.exports = router;