export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { product, store } = req.body;
  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'CLAUDE_API_KEY not set.' });
  if (!product) return res.status(400).json({ error: 'Product name required.' });

  const prompt = `You are a Nigerian e-commerce expert. For the product: "${product}", generate a deal listing for the Nigerian market.
Return ONLY valid JSON (no markdown):
{"name":"full product name","brand":"brand","category":"Smartphones/Laptops/Gaming/Electronics/Accessories/Appliances/Fashion","price":number_in_NGN,"originalPrice":number_in_NGN,"store":"${store||'Jumia'}","storeUrl":"https://...","tag":"HOT/NEW/SALE/LIMITED or empty","quantity":10,"description":"2 sentences","keySpecs":["spec1","spec2","spec3"]}
USD to NGN rate is approximately 1600. Prices must be realistic for Nigeria.`;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await r.json();
    const text = (data.content?.[0]?.text || '').replace(/```json|```/g, '').trim();
    const listing = JSON.parse(text);
    return res.status(200).json({ listing });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
