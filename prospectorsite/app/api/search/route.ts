import { NextRequest, NextResponse } from 'next/server';

const PLACES_URL = 'https://places.googleapis.com/v1/places:searchText';
const MAX_RESULTS = 20;
const MAX_QUERY_LENGTH = 200;
const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.nationalPhoneNumber',
  'places.websiteUri',
  'places.rating',
  'places.userRatingCount',
  'places.location',
  'places.googleMapsUri',
  'places.primaryTypeDisplayName',
  'places.types',
].join(',');

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  location?: { latitude?: number; longitude?: number };
  googleMapsUri?: string;
  primaryTypeDisplayName?: { text?: string };
  types?: string[];
};

type PlacesResponse = {
  places?: GooglePlace[];
  error?: { status?: string };
};

function safeWebUrl(value: string | undefined) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(req: NextRequest) {
  const niche = req.nextUrl.searchParams.get('niche')?.trim();
  const city = req.nextUrl.searchParams.get('city')?.trim();
  if (!niche || !city) return errorResponse('Informe o nome ou nicho do estabelecimento e a cidade.', 400);
  if (niche.length > MAX_QUERY_LENGTH || city.length > MAX_QUERY_LENGTH) {
    return errorResponse(`O nome/nicho e a cidade devem ter no máximo ${MAX_QUERY_LENGTH} caracteres cada.`, 400);
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return errorResponse('A busca está indisponível: configure GOOGLE_PLACES_API_KEY no ambiente do servidor.', 503);
  }

  try {
    const response = await fetch(PLACES_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery: `${niche} em ${city}`,
        pageSize: MAX_RESULTS,
        languageCode: 'pt-BR',
        regionCode: 'BR',
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as PlacesResponse | null;
      const status = payload?.error?.status;
      if (response.status === 429 || status === 'RESOURCE_EXHAUSTED') {
        return errorResponse('O limite de consultas do Google Places foi atingido. Tente novamente mais tarde.', 429);
      }
      if (response.status >= 500) {
        return errorResponse('O Google Places está temporariamente indisponível. Tente novamente em instantes.', 503);
      }
      return errorResponse('Não foi possível autenticar ou processar a busca no Google Places. Verifique a configuração da API.', 502);
    }

    const data = (await response.json()) as PlacesResponse;
    const leads = (data.places || []).flatMap((place) => {
      const name = place.displayName?.text?.trim();
      if (!name || !place.id) return [];

      const latitude = place.location?.latitude;
      const longitude = place.location?.longitude;
      const types = place.types?.filter(Boolean) || [];
      return [{
        id: place.id,
        name,
        address: place.formattedAddress || '',
        phone: place.nationalPhoneNumber || '',
        website: safeWebUrl(place.websiteUri),
        rating: place.rating,
        userRatingCount: place.userRatingCount,
        lat: latitude,
        lon: longitude,
        category: place.primaryTypeDisplayName?.text || types[0]?.replaceAll('_', ' ') || 'Categoria não informada',
        googleMapsUrl: safeWebUrl(place.googleMapsUri),
      }];
    });

    return NextResponse.json(
      { city, count: leads.length, leads, source: 'Google Places API (New)', limit: MAX_RESULTS },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') {
      return errorResponse('A busca demorou mais que o esperado. Tente novamente.', 504);
    }
    return errorResponse('Não foi possível conectar ao Google Places. Tente novamente em instantes.', 503);
  }
}
