const API = process.env.API_BASE_URL || 'http://localhost:4000';

export async function GET() {
  const response = await fetch(`${API}/goals`, { cache: 'no-store' });
  return Response.json(await response.json(), { status: response.status });
}

export async function POST(request) {
  const response = await fetch(`${API}/goals`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(await request.json()),
  });
  return Response.json(await response.json(), { status: response.status });
}
