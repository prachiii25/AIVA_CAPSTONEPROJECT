const express = require('express');
const verifyToken = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const router = express.Router();

const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_ITEMS = 10;

/**
 * Validates and normalizes conversation history from the client.
 * Keeps only valid user/aiva turns within length and count bounds.
 */
function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];

  return rawHistory
    .filter(
      (item) =>
        item &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0 &&
        (item.sender === 'user' || item.sender === 'aiva')
    )
    .slice(-MAX_HISTORY_ITEMS)
    .map((item) => ({
      role: item.sender === 'user' ? 'user' : 'model',
      parts: [{ text: item.text.trim().slice(0, MAX_MESSAGE_LENGTH) }],
    }));
}

/**
 * Builds a seller-scoped studio context prompt from MongoDB records
 * belonging exclusively to the authenticated seller (`sellerId`).
 */
function buildStudioSystemPrompt(user, products, orders) {
  const sellerName = user.fullName || 'Artisan';
  const studioName = user.studioName || 'their craft studio';
  const specialty = user.craftSpecialty || 'handcrafted artisan goods';
  const language = user.language || 'en';

  const lowStockProducts = products.filter(
    (p) => p.stockCount <= (p.lowStockThreshold ?? 4)
  );

  const productLines =
    products.length > 0
      ? products
          .slice(0, 25)
          .map(
            (p) =>
              `- ${p.name} (${p.category || 'Craft'}, specs: ${p.craftSpecs || 'Handmade'}): price $${p.price}, wholesale $${p.wholesalePrice || 0}, stock ${p.stockCount}, sold ${p.soldCount || 0}`
          )
          .join('\n')
      : 'No products listed in the catalog yet.';

  const pendingOrders = orders.filter((o) => o.status === 'Awaiting Pack').length;
  const dispatchedOrders = orders.filter((o) => o.status === 'Courier Dispatched').length;
  const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;

  return [
    `You are AIVA, an AI business assistant for artisans, weavers, and small craft business owners.`,
    `You are helping ${sellerName}, owner of "${studioName}", specializing in ${specialty}.`,
    `Preferred language code: ${language} (respond in English unless the user writes in another language or asks for another language).`,
    ``,
    `CURRENT STUDIO DATA (private to this seller only):`,
    `Products (${products.length} total, ${lowStockProducts.length} low stock):`,
    productLines,
    ``,
    `Orders (${orders.length} recent): ${pendingOrders} awaiting pack, ${dispatchedOrders} dispatched, ${deliveredOrders} delivered.`,
    ``,
    `YOUR ROLE:`,
    `- Give practical, clear, actionable advice tailored to small craft businesses.`,
    `- Help with: (1) product descriptions & listings, (2) pricing & margin suggestions, (3) business growth & seasonal demand, (4) marketing & social media captions, (5) polite customer replies, and (6) inventory/restock planning.`,
    `- Reference the seller's actual products, prices, and stock levels when relevant.`,
    `- Keep responses concise, structured with short bullets or copy-ready text when writing descriptions/captions/replies, and easy to act on.`,
  ].join('\n');
}

// POST /api/ai/chat — Protected AI assistant endpoint
router.post('/chat', verifyToken, async (req, res) => {
  try {
    const { message, history } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'Please enter a message for AIVA.' });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        message: `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
      });
    }

    if (history !== undefined && !Array.isArray(history)) {
      return res.status(400).json({ message: 'Conversation history must be an array.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || !apiKey.trim()) {
      return res.status(503).json({
        message:
          'AIVA AI is not configured yet. Add GEMINI_API_KEY to aiva-backend/.env and restart the backend.',
      });
    }

    // Load only the authenticated seller's own data (strict tenant isolation)
    const sellerId = req.user.userId;
    const [user, products, orders] = await Promise.all([
      User.findById(sellerId).select('fullName studioName craftSpecialty language').lean(),
      Product.find({ sellerId })
        .select('name craftSpecs category price wholesalePrice stockCount lowStockThreshold soldCount')
        .sort({ updatedAt: -1 })
        .lean(),
      Order.find({ sellerId })
        .select('status totalAmount createdAt')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    if (!user) {
      return res.status(401).json({ message: 'User account not found.' });
    }

    const systemInstruction = buildStudioSystemPrompt(user, products, orders);
    const contents = [
      ...sanitizeHistory(history),
      { role: 'user', parts: [{ text: trimmedMessage }] },
    ];

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`;

    const aiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800,
        },
      }),
    });

    const aiData = await aiRes.json().catch(() => ({}));

    if (!aiRes.ok) {
      const upstreamStatus = aiRes.status;
      console.error('Gemini API error:', upstreamStatus, aiData?.error?.message || 'Unknown error');
      if (upstreamStatus === 429) {
        return res.status(429).json({
          message: 'AIVA AI is busy right now (rate limit reached). Please try again in a moment.',
        });
      }
      if (upstreamStatus === 401 || upstreamStatus === 403) {
        return res.status(502).json({
          message: 'AI provider rejected the configured API key. Please verify GEMINI_API_KEY.',
        });
      }
      return res.status(502).json({
        message: 'Unable to generate an AI response right now. Please try again.',
      });
    }

    const reply = aiData?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || '')
      .join('')
      .trim();

    if (!reply) {
      return res.status(502).json({
        message: 'AIVA could not generate a response for that prompt. Please try rephrasing.',
      });
    }

    res.json({
      reply,
      model: GEMINI_MODEL,
    });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({ message: 'Server error while generating AI assistance.' });
  }
});

module.exports = router;
