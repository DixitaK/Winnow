const API = process.env.API_BASE_URL || 'http://localhost:4000';

export async function GET(request) {
  const query = new URL(request.url).searchParams.toString();
  const response = await fetch(`${API}/recommend?${query}`, { cache: 'no-store' });
  return Response.json(await response.json(), { status: response.status });
}
