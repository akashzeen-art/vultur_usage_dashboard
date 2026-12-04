export default function handler(_req, res) {
  res.status(200).json({
    ok: true,
    hasApiKey: Boolean(process.env.VULTR_API_KEY),
  })
}
