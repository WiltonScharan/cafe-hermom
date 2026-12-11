// Café Hermom: busca o nome do produto pelo código de barras.
// Roda na Vercel (pasta /api). Consulta primeiro o Cosmos (Bluesoft), que tem
// a maior base de produtos brasileiros, e depois o Open Food Facts.
// O token do Cosmos fica na Vercel (Settings > Environment Variables >
// COSMOS_TOKEN) e nunca aparece no site. Sem token, usa só o Open Food Facts.

async function cosmos(codigo, token) {
  const headers = { 'X-Cosmos-Token': token, 'User-Agent': 'Cosmos-API-Request', 'Content-Type': 'application/json' };
  const urls = [`https://api.cosmos.bluesoft.com.br/gtins/${codigo}.json`, `https://cosmos.bluesoft.com.br/api/gtins/${codigo}`];
  for (const url of urls) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(7000) });
      if (r.status === 404) return null;
      if (!r.ok) continue;
      const j = await r.json();
      if (!j || !j.description) return null;
      const peso = j.net_weight ? `${j.net_weight}g` : '';
      return { nome: String(j.description).trim(), marca: (j.brand && j.brand.name) || '', quantidade: /\d\s*(ml|l|g|kg|un)\b/i.test(j.description) ? '' : peso, imagem: j.thumbnail || '', fonte: 'Cosmos' };
    } catch (e) { /* tenta o próximo endereço */ }
  }
  return null;
}

async function openFoodFacts(codigo) {
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${codigo}.json?fields=product_name_pt,product_name,generic_name_pt,brands,quantity,image_front_small_url`, {
      headers: { 'User-Agent': 'CafeHermom/1.0 (sistema do cafe da igreja)' }, signal: AbortSignal.timeout(7000),
    });
    if (!r.ok) return null;
    const j = await r.json(), p = j && j.product;
    if (!j || j.status !== 1 || !p) return null;
    const nome = String(p.product_name_pt || p.product_name || p.generic_name_pt || '').trim();
    if (!nome) return null;
    return { nome, marca: String(p.brands || '').split(',')[0].trim(), quantidade: String(p.quantity || '').trim(), imagem: p.image_front_small_url || '', fonte: 'Open Food Facts' };
  } catch (e) { return null; }
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const codigo = String((req.query && req.query.codigo) || '').replace(/\D/g, '');
  if (!/^\d{8,14}$/.test(codigo)) { res.statusCode = 400; return res.end(JSON.stringify({ erro: 'Código inválido' })); }
  if (req.headers['sec-fetch-site'] === 'cross-site') { res.statusCode = 403; return res.end(JSON.stringify({ erro: 'Acesso negado' })); }
  const token = process.env.COSMOS_TOKEN;
  let r = null;
  if (token) r = await cosmos(codigo, token);
  if (!r) r = await openFoodFacts(codigo);
  res.setHeader('Cache-Control', r ? 's-maxage=2592000, stale-while-revalidate=86400' : 's-maxage=21600');
  res.end(JSON.stringify(r ? { encontrado: true, ...r } : { encontrado: false }));
};
