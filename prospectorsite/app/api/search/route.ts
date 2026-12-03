import { NextRequest, NextResponse } from 'next/server';

const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const nicheRules: Record<string, string[]> = {
  barbearia: ['shop=hairdresser', 'craft=barber'], barbeiro: ['shop=hairdresser', 'craft=barber'], salão: ['shop=hairdresser'],
  dentista: ['healthcare=dentist', 'amenity=dentist'], odontologia: ['healthcare=dentist', 'amenity=dentist'],
  mecânica: ['shop=car_repair'], mecanica: ['shop=car_repair'], oficina: ['shop=car_repair'],
  pizzaria: ['cuisine=pizza', 'amenity=restaurant'], pizza: ['cuisine=pizza'], restaurante: ['amenity=restaurant'],
  padaria: ['shop=bakery'], mercado: ['shop=supermarket'], academia: ['leisure=fitness_centre'], pet: ['shop=pet'], veterinário: ['amenity=veterinary'],
  farmácia: ['amenity=pharmacy'], farmacia: ['amenity=pharmacy'], imobiliária: ['office=estate_agent'], advocacia: ['office=lawyer'], advogado: ['office=lawyer'],
  loja: ['shop'], estética: ['shop=beauty'], eletricista: ['craft=electrician'], encanador: ['craft=plumber'], hotel: ['tourism=hotel']
};
function selectorsFor(niche: string) {
  const key = niche.toLocaleLowerCase('pt-BR').trim();
  const found = nicheRules[key];
  if (found) return found;
  if (/barber|barbear/.test(key)) return nicheRules.barbearia;
  if (/dent|odonto/.test(key)) return nicheRules.dentista;
  if (/mec[aâ]n|oficina/.test(key)) return nicheRules.mecânica;
  if (/pizza/.test(key)) return nicheRules.pizzaria;
  return ['shop', 'amenity', 'craft', 'office', 'healthcare', 'leisure', 'tourism'];
}
function val(tags: Record<string,string>, keys: string[]) { for (const k of keys) if (tags[k]) return tags[k]; return ''; }
function addressOf(t: Record<string,string>) {
  const street = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', ');
  return [street, t['addr:suburb'] || t['addr:neighbourhood'], t['addr:city'] || t['addr:town'] || t['addr:village'], t['addr:state']].filter(Boolean).join(' · ') || 'Endereço não informado no OpenStreetMap';
}
export async function GET(req: NextRequest) {
  const niche = req.nextUrl.searchParams.get('niche')?.trim();
  const city = req.nextUrl.searchParams.get('city')?.trim();
  if (!niche || !city) return NextResponse.json({ error: 'Informe o nicho e a cidade.' }, { status: 400 });
  try {
    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent(city)}`, { headers: { 'User-Agent': 'ProspectorSite/1.0 (local business discovery app)' }, next: { revalidate: 86400 } });
    if (!geoRes.ok) throw new Error('Falha ao consultar o serviço de localização.');
    const geo = await geoRes.json();
    if (!geo.length) return NextResponse.json({ error: 'Cidade não encontrada. Tente informar cidade e estado.' }, { status: 404 });
    const [south, north, west, east] = geo[0].boundingbox.map(Number);
    const selectors = selectorsFor(niche);
    const filters = selectors.map((s) => {
      const [k, v] = s.includes('=') ? s.split('=') : [s, ''];
      const tag = v ? `['${k}'='${v}']` : `['${k}']`;
      return `node${tag}(${south},${west},${north},${east});way${tag}(${south},${west},${north},${east});relation${tag}(${south},${west},${north},${east});`;
    }).join('\n');
    const query = `[out:json][timeout:25];(${filters});out center tags;`;
    let data: any = null;
    for (const endpoint of OVERPASS) {
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'ProspectorSite/1.0' }, body: `data=${encodeURIComponent(query)}`, signal: AbortSignal.timeout(30000), cache: 'no-store' });
        if (r.ok) { data = await r.json(); break; }
      } catch { /* tenta o próximo endpoint público */ }
    }
    if (!data) return NextResponse.json({ error: 'O OpenStreetMap está temporariamente indisponível. Tente novamente em instantes.' }, { status: 503 });
    const seen = new Set<string>();
    const leads = (data.elements || []).flatMap((el: any) => {
      const t = el.tags || {}; const name = t.name || t.brand;
      if (!name) return [];
      if (val(t, ['website','contact:website','url','contact:url'])) return [];
      const id = `${el.type}/${el.id}`; if (seen.has(id)) return []; seen.add(id);
      const lat = el.lat ?? el.center?.lat; const lon = el.lon ?? el.center?.lon;
      if (typeof lat !== 'number' || typeof lon !== 'number') return [];
      const phone = val(t, ['contact:phone','phone','contact:mobile','mobile']);
      const category = val(t, ['shop','amenity','craft','office','healthcare','leisure','tourism','cuisine']) || niche;
      return [{ id, name, address: addressOf(t), phone, website: '', category, lat, lon, osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}` }];
    }).slice(0, 100);
    return NextResponse.json({ city: geo[0].display_name, count: leads.length, leads, source: 'OpenStreetMap / Overpass API' });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro inesperado na busca.' }, { status: 500 }); }
}
