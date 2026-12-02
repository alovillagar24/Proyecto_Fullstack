const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'secret_test_jwt';

const auth = require('../middleware/auth');
const authorizeRole = require('../middleware/authorizeRole');

describe('Pruebas automatizadas de autenticación, RBAC y validación de agenda', () => {
  const app = express();
  app.use(express.json());

  // Rutas de prueba para RBAC
  app.get('/api/user-resource', auth, authorizeRole('user', 'admin'), (req, res) => {
    res.status(200).json({ ok: true, user: req.user });
  });

  app.get('/api/admin-resource', auth, authorizeRole('admin'), (req, res) => {
    res.status(200).json({ ok: true, admin: true });
  });

  // Ruta simulada de agenda para pruebas unitarias de validación
  app.post('/api/external/calendar/schedule', auth, (req, res) => {
    const { title, scheduledDate } = req.body;
    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'El título de la tarea es obligatorio.' });
    }
    if (!scheduledDate || isNaN(new Date(scheduledDate).getTime())) {
      return res.status(400).json({ error: 'Formato de fecha inválido.' });
    }
    return res.status(201).json({ message: 'Evento validado y programado' });
  });

  const userToken = jwt.sign({ _id: 'u100', role: 'user' }, process.env.JWT_SECRET);
  const adminToken = jwt.sign({ _id: 'a999', role: 'admin' }, process.env.JWT_SECRET);

  test('Rechaza solicitud sin token con código 401', async () => {
    const res = await request(app).get('/api/user-resource');
    expect(res.status).toBe(401);
  });

  test('Rechaza token con firma inválida con código 403', async () => {
    const res = await request(app)
      .get('/api/user-resource')
      .set('Authorization', 'Bearer token_invalido');
    expect(res.status).toBe(403);
  });

  test('Permite acceso a usuario común en ruta user y restringe ruta admin con 403', async () => {
    const userRes = await request(app)
      .get('/api/user-resource')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userRes.status).toBe(200);

    const adminForbiddenRes = await request(app)
      .get('/api/admin-resource')
      .set('Authorization', `Bearer ${userToken}`);
    expect(adminForbiddenRes.status).toBe(403);
  });

  test('Permite acceso a administrador en ruta admin con 200', async () => {
    const res = await request(app)
      .get('/api/admin-resource')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });

  test('Rechaza agendar tarea si falta el título con código 400', async () => {
    const res = await request(app)
      .post('/api/external/calendar/schedule')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ scheduledDate: '2026-12-05T09:00:00Z' });
    expect(res.status).toBe(400);
  });

  test('Rechaza agendar tarea con formato de fecha inválido con código 400', async () => {
    const res = await request(app)
      .post('/api/external/calendar/schedule')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'Planificar sprint', scheduledDate: 'fecha_no_valida' });
    expect(res.status).toBe(400);
  });

  test('Valida y agenda exitosamente con código 201 ante datos correctos', async () => {
    const res = await request(app)
      .post('/api/external/calendar/schedule')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Planificar sprint',
        scheduledDate: '2026-12-05T09:00:00.000Z',
        durationMinutes: 45
      });
    expect(res.status).toBe(201);
  });
});