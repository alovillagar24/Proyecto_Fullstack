const router = require('express').Router();
const { google } = require('googleapis');
const auth = require('../middleware/auth');
const Item = require('../models/Item');

const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID || 'primary';
const TIME_ZONE = process.env.GOOGLE_TIMEZONE || 'America/Mexico_City';

function hasCalendarCredentials() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN
  );
}

function getCalendarClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000'
  );

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN
  });

  return google.calendar({ version: 'v3', auth: oauth2Client });
}

// GET /api/external/calendar/events?date=YYYY-MM-DD
router.get('/calendar/events', auth, async (req, res) => {
  if (!hasCalendarCredentials()) {
    return res.status(503).json({
      error: 'Google Calendar API no está configurada en las variables de entorno del servidor.'
    });
  }

  try {
    const dateParam =
      typeof req.query.date === 'string' && req.query.date.trim()
        ? req.query.date.trim()
        : new Date().toISOString().slice(0, 10);

    const startOfDay = new Date(`${dateParam}T00:00:00`);
    const endOfDay = new Date(`${dateParam}T23:59:59.999`);

    if (isNaN(startOfDay.getTime()) || isNaN(endOfDay.getTime())) {
      return res.status(400).json({ error: 'Formato de fecha inválido. Use YYYY-MM-DD.' });
    }

    const calendar = getCalendarClient();
    const response = await calendar.events.list({
      calendarId: CALENDAR_ID,
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      singleEvents: true,
      orderBy: 'startTime'
    });

    const events = (response.data.items || []).map((evt) => ({
      id: evt.id,
      summary: evt.summary || 'Sin título',
      start: evt.start && (evt.start.dateTime || evt.start.date),
      end: evt.end && (evt.end.dateTime || evt.end.date),
      htmlLink: evt.htmlLink || null
    }));

    return res.json({ date: dateParam, count: events.length, events });
  } catch (err) {
    console.error('Error al consultar Google Calendar:', err.message);
    const status = typeof err.code === 'number' && err.code >= 400 && err.code < 600 ? err.code : 502;
    return res.status(status).json({
      error: 'No fue posible obtener los eventos desde Google Calendar API.'
    });
  }
});

// POST /api/external/calendar/schedule
router.post('/calendar/schedule', auth, async (req, res) => {
  if (!hasCalendarCredentials()) {
    return res.status(503).json({
      error: 'Google Calendar API no está configurada en las variables de entorno del servidor.'
    });
  }

  try {
    const itemId = req.body.itemId;
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const scheduledDate = req.body.scheduledDate;
    const durationMinutes =
      Number(req.body.durationMinutes) > 0 ? Number(req.body.durationMinutes) : 60;

    if (!title) {
      return res.status(400).json({ error: 'El título de la tarea es obligatorio para agendarla.' });
    }

    if (!scheduledDate) {
      return res.status(400).json({ error: 'Debe indicar la fecha y hora para asignar la tarea.' });
    }

    const startDate = new Date(scheduledDate);
    if (isNaN(startDate.getTime())) {
      return res.status(400).json({ error: 'La fecha y hora proporcionadas no son válidas.' });
    }

    const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);

    const calendar = getCalendarClient();
    const created = await calendar.events.insert({
      calendarId: CALENDAR_ID,
      requestBody: {
        summary: `[Tarea] ${title}`,
        description: description || 'Tarea programada desde la aplicación de gestión',
        start: {
          dateTime: startDate.toISOString(),
          timeZone: TIME_ZONE
        },
        end: {
          dateTime: endDate.toISOString(),
          timeZone: TIME_ZONE
        }
      }
    });

    // Si viene itemId, se sincroniza en el modelo Item
    if (itemId) {
      const query =
        req.user.role === 'admin' ? { _id: itemId } : { _id: itemId, userId: req.user._id };
      await Item.findOneAndUpdate(query, {
        dueDate: startDate,
        calendarEventId: created.data.id
      });
    }

    return res.status(201).json({
      message: 'Tarea asignada al calendario correctamente',
      eventId: created.data.id,
      summary: created.data.summary,
      start: created.data.start && created.data.start.dateTime,
      end: created.data.end && created.data.end.dateTime,
      htmlLink: created.data.htmlLink || null
    });
  } catch (err) {
    console.error('Error al agendar en Google Calendar:', err.message);
    const status = typeof err.code === 'number' && err.code >= 400 && err.code < 600 ? err.code : 502;
    return res.status(status).json({
      error: 'Error al asignar la tarea en Google Calendar API.'
    });
  }
});

module.exports = router;