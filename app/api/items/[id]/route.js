const API = process.env.API_BASE_URL || 'http://localhost:4000';

export async function PATCH(request, { params }) {
  const { id } = await params;
  const response = await fetch(`${API}/items/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(await request.json()),
  });
  return Response.json(await response.json(), { status: response.status });
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const response = await fetch(`${API}/items/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return Response.json(await response.json(), { status: response.status });
}
