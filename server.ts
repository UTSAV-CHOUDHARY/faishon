import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

type ClubKey = 'sarojini' | 'khan-market' | 'connaught';

interface ClubOccupancyState {
  id: ClubKey;
  name: string;
  percentage: number;
  activeMembers: number;
  capacity: number;
  status: 'Quiet Hours' | 'Optimal' | 'Moderate';
  updatedAt: string;
}

const clubOccupancy: Record<ClubKey, ClubOccupancyState> = {
  sarojini: {
    id: 'sarojini',
    name: 'Sarojini Nagar Market Flagship',
    percentage: 42,
    activeMembers: 18,
    capacity: 43,
    status: 'Quiet Hours',
    updatedAt: new Date().toISOString(),
  },
  'khan-market': {
    id: 'khan-market',
    name: 'Khan Market Pavilion',
    percentage: 58,
    activeMembers: 22,
    capacity: 38,
    status: 'Optimal',
    updatedAt: new Date().toISOString(),
  },
  connaught: {
    id: 'connaught',
    name: 'Connaught Place Atelier',
    percentage: 34,
    activeMembers: 12,
    capacity: 35,
    status: 'Quiet Hours',
    updatedAt: new Date().toISOString(),
  },
};

const newsletterEmails = new Set<string>();

interface CachedPlaceResult {
  id?: string;
  displayName?: string;
  formattedAddress?: string;
  location?: { lat: number; lng: number };
  googleMapsUri?: string;
  directionsUri?: string;
  fetchedAt: number;
}

const placesCache: Record<string, CachedPlaceResult> = {};

function getMapsApiKey(): string {
  const raw =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'MY_GOOGLE_MAPS_API_KEY') {
    return '';
  }
  return trimmed;
}

function computeStatus(pct: number): 'Quiet Hours' | 'Optimal' | 'Moderate' {
  if (pct < 45) return 'Quiet Hours';
  if (pct < 70) return 'Optimal';
  return 'Moderate';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const clients = new Set<WebSocket>();

  function broadcast(event: string, payload: unknown) {
    const message = JSON.stringify({ event, payload, timestamp: new Date().toISOString() });
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  }

  wss.on('connection', (ws) => {
    clients.add(ws);
    ws.send(
      JSON.stringify({
        event: 'occupancy:init',
        payload: Object.values(clubOccupancy),
        timestamp: new Date().toISOString(),
      })
    );

    ws.on('message', (raw) => {
      try {
        const parsed = JSON.parse(raw.toString()) as { event?: string; payload?: Record<string, unknown> };
        if (parsed.event === 'ping') {
          ws.send(JSON.stringify({ event: 'pong', timestamp: new Date().toISOString() }));
        }
      } catch {
        // Ignore malformed websocket messages
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
    });
  });

  // Periodic subtle live occupancy drift so connected clients stay synced with club floor capacity
  const occupancyInterval = setInterval(() => {
    const clubKeys: ClubKey[] = ['sarojini', 'khan-market', 'connaught'];
    const targetKey = clubKeys[Math.floor(Math.random() * clubKeys.length)];
    const club = clubOccupancy[targetKey];
    const delta = Math.random() > 0.5 ? 1 : -1;
    const nextActive = Math.max(8, Math.min(club.capacity - 4, club.activeMembers + delta));
    const nextPct = Math.round((nextActive / club.capacity) * 100);
    clubOccupancy[targetKey] = {
      ...club,
      activeMembers: nextActive,
      percentage: nextPct,
      status: computeStatus(nextPct),
      updatedAt: new Date().toISOString(),
    };
    broadcast('occupancy:update', Object.values(clubOccupancy));
  }, 18000);

  server.on('close', () => {
    clearInterval(occupancyInterval);
  });

  // API Endpoints
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aura-athletics-delhi', timestamp: new Date().toISOString() });
  });

  app.get('/api/occupancy', (_req, res) => {
    res.json({ clubs: Object.values(clubOccupancy) });
  });

  // Google Maps JS runtime configuration (exposes browser-scoped Maps key if configured in server env)
  app.get('/api/maps/config', (_req, res) => {
    const apiKey = getMapsApiKey();
    res.json({
      configured: Boolean(apiKey),
      apiKey,
    });
  });

  // Server-side proxy for Places API (New) Text Search (avoids client-side CORS issues)
  app.get('/api/maps/place', async (req, res) => {
    const rawQuery = typeof req.query.q === 'string' && req.query.q.trim()
      ? req.query.q.trim().slice(0, 160)
      : 'Sarojini Nagar Market, New Delhi, Delhi';

    const cached = placesCache[rawQuery];
    if (cached && Date.now() - cached.fetchedAt < 1000 * 60 * 60) {
      return res.json({ configured: true, place: cached });
    }

    const apiKey = getMapsApiKey();
    if (!apiKey) {
      return res.json({
        configured: false,
        place: null,
      });
    }

    try {
      const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.googleMapsLinks',
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
        body: JSON.stringify({
          textQuery: rawQuery,
          regionCode: 'IN',
          languageCode: 'en',
          pageSize: 1,
        }),
      });

      const data = (await response.json()) as {
        places?: Array<{
          id?: string;
          displayName?: { text?: string };
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
          googleMapsUri?: string;
          googleMapsLinks?: { directionsUri?: string; placeUri?: string };
        }>;
        error?: { status?: string; message?: string };
      };

      if (response.status === 429 || data?.error?.status === 'RESOURCE_EXHAUSTED') {
        return res.status(429).json({
          configured: true,
          quotaExceeded: true,
          error: data.error?.message || 'Google Maps Platform demo quota exceeded.',
        });
      }

      if (!response.ok) {
        return res.status(response.status).json({
          configured: true,
          error: data?.error?.message || 'Places API request failed.',
        });
      }

      const first = data.places?.[0];
      if (!first) {
        return res.json({ configured: true, place: null });
      }

      const result: CachedPlaceResult = {
        id: first.id,
        displayName: first.displayName?.text,
        formattedAddress: first.formattedAddress,
        location:
          typeof first.location?.latitude === 'number' && typeof first.location?.longitude === 'number'
            ? { lat: first.location.latitude, lng: first.location.longitude }
            : undefined,
        googleMapsUri: first.googleMapsUri || first.googleMapsLinks?.placeUri,
        directionsUri: first.googleMapsLinks?.directionsUri,
        fetchedAt: Date.now(),
      };

      placesCache[rawQuery] = result;
      return res.json({ configured: true, place: result });
    } catch (error) {
      console.error('Places search proxy error:', error);
      return res.status(500).json({
        configured: true,
        error: 'Unable to fetch place details.',
      });
    }
  });

  app.post('/api/newsletter', (req, res) => {
    const { email } = req.body as { email?: unknown };
    if (typeof email !== 'string') {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    const trimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed) || trimmed.length > 160) {
      return res.status(400).json({ error: 'Please enter a properly formatted email address.' });
    }

    const alreadySubscribed = newsletterEmails.has(trimmed);
    newsletterEmails.add(trimmed);

    broadcast('notification:push', {
      id: `nl-${Date.now()}`,
      title: 'Private Dispatch Confirmed',
      message: `Delhi sanctuary invitations and seasonal tour openings will be sent to ${trimmed}.`,
      category: 'system',
    });

    return res.json({
      subscribed: true,
      alreadySubscribed,
      email: trimmed,
      message: alreadySubscribed
        ? 'You are already on the Aura Private Dispatch list.'
        : 'Welcome to the Aura Private Dispatch. Invitations will arrive shortly.',
    });
  });

  app.post('/api/notifications/trigger', (req, res) => {
    const { title, message, category } = req.body as {
      title?: unknown;
      message?: unknown;
      category?: unknown;
    };
    if (typeof title !== 'string' || typeof message !== 'string' || !title.trim() || !message.trim()) {
      return res.status(400).json({ error: 'Title and message are required.' });
    }
    const safeCategory =
      category === 'booking' || category === 'club' || category === 'membership' || category === 'system'
        ? category
        : 'system';

    const payload = {
      id: `push-${Date.now()}`,
      title: title.trim().slice(0, 120),
      message: message.trim().slice(0, 400),
      category: safeCategory,
      createdAt: new Date().toISOString(),
    };

    broadcast('notification:push', payload);
    return res.json({ delivered: true, notification: payload });
  });

  app.post('/api/ai-consultation', async (req, res) => {
    const { goal, frequency, preferredClub, focusArea } = req.body as {
      goal?: unknown;
      frequency?: unknown;
      preferredClub?: unknown;
      focusArea?: unknown;
    };

    const safeGoal = typeof goal === 'string' && goal.trim() ? goal.trim().slice(0, 200) : 'Athletic Longevity & Strength';
    const safeFreq = typeof frequency === 'string' && frequency.trim() ? frequency.trim().slice(0, 60) : '3-4 sessions weekly';
    const safeClub =
      typeof preferredClub === 'string' && preferredClub.trim()
        ? preferredClub.trim().slice(0, 60)
        : 'Sarojini Nagar Market Flagship';
    const safeFocus = typeof focusArea === 'string' && focusArea.trim() ? focusArea.trim().slice(0, 120) : 'Strength & Thermal Recovery';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.json({
        source: 'curated-protocol',
        protocol: {
          title: `Bespoke ${safeGoal} Blueprint`,
          recommendedCoach: safeFocus.toLowerCase().includes('reformer') ? 'Elena Rostova' : 'Marcus Vance',
          club: safeClub,
          summary: `Structured ${safeFreq} cadence at ${safeClub} integrating progressive compound strength, controlled mobility, and deliberate contrast thermal recovery.`,
          weeklyBlocks: [
            { day: 'Session 01', focus: 'Foundational Strength & Posterior Chain', suite: 'The Private Strength Floor · 55 min' },
            { day: 'Session 02', focus: 'Spinal Mobility & Reformer Control', suite: 'Reformer & Mobility Atelier · 50 min' },
            { day: 'Session 03', focus: 'Zone 2 Aerobic Conditioning + Contrast Thermal', suite: 'Thermal & Recovery Suite · 60 min' },
          ],
          recoveryGuidance: 'Pair heavy strength sessions with 15 minutes at 88°C Finnish cedarwood sauna followed by 3 minutes in the 8°C travertine plunge.',
        },
      });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are the Head Performance Director at Aura Athletics, a bespoke private athletic club in New Delhi (flagship at Sarojini Nagar Market, plus sanctuaries at Khan Market and Connaught Place; Master Coaches: Marcus Vance for Strength & Olympic Conditioning, Elena Rostova for Biomechanics & Reformer Pilates, David Kim for Longevity & Mobility, Sophia Lindqvist for Metabolic Conditioning & Recovery).
Create a concise, refined, structured weekly athletic & recovery protocol for a member with:
- Primary Goal: ${safeGoal}
- Weekly Cadence: ${safeFreq}
- Preferred Club: ${safeClub}
- Focus Area: ${safeFocus}

Respond ONLY in valid JSON with this exact schema:
{
  "title": "short refined protocol title",
  "recommendedCoach": "one of Marcus Vance, Elena Rostova, David Kim, or Sophia Lindqvist",
  "club": "${safeClub}",
  "summary": "2 concise sentences in calm architectural luxury tone",
  "weeklyBlocks": [
    { "day": "Session 01", "focus": "...", "suite": "..." },
    { "day": "Session 02", "focus": "...", "suite": "..." },
    { "day": "Session 03", "focus": "...", "suite": "..." }
  ],
  "recoveryGuidance": "1-2 practical thermal/recovery protocol sentences"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text || '';
      const parsed = JSON.parse(text);
      return res.json({ source: 'gemini', protocol: parsed });
    } catch (error) {
      console.error('AI consultation error:', error);
      return res.json({
        source: 'curated-protocol',
        protocol: {
          title: `Bespoke ${safeGoal} Blueprint`,
          recommendedCoach: 'Marcus Vance',
          club: safeClub,
          summary: `A calibrated ${safeFreq} program balancing mechanical tension, postural integrity, and parasympathetic recovery at ${safeClub}.`,
          weeklyBlocks: [
            { day: 'Session 01', focus: 'Olympic Strength & Force Production', suite: 'The Private Strength Floor · 55 min' },
            { day: 'Session 02', focus: 'Precision Reformer & Joint Articulation', suite: 'Reformer & Mobility Atelier · 50 min' },
            { day: 'Session 03', focus: 'Metabolic Threshold + Cedarwood Sauna', suite: 'Thermal & Recovery Suite · 60 min' },
          ],
          recoveryGuidance: 'Complete two rounds of contrast hydrotherapy (12 min sauna, 2 min cold plunge) within 30 minutes post-training.',
        },
      });
    }
  });

  // Vite integration in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Aura Athletics server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
