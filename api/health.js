export default function handler(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'QuickCart Nigeria v2.0',
    ai: process.env.CLAUDE_API_KEY ? 'ready' : 'no key set',
    time: new Date().toISOString()
  });
}
