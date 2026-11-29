import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async () => {
	const response = await fetch('https://status.tsoris.com/api/status-summary', { cache: 'no-store' });

	if (!response.ok) {
		console.error(`Status summary request failed (${response.status})`);
		return Response.json(
			{ error: 'Unable to retrieve status summary' },
			{ status: 502, headers: { 'Cache-Control': 'no-store' } },
		);
	}

	return Response.json(await response.json(), {
		headers: { 'Cache-Control': 'no-store' },
	});
};
