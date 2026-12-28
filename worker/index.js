/**
 * zeropdf.org on Workers Static Assets. Everything is served from dist/; this Worker only
 * redirects the apex domain to www.zeropdf.org (the canonical host) and corrects the
 * caching of errors.
 */
const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'zeropdf.org') {
      url.hostname = 'www.zeropdf.org';
      return Response.redirect(url.toString(), 301);
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status < 400) return response;

    // public/_headers marks everything below /assets/ as immutable, even a 404. While a
    // deployment spreads, a new bundle can be missing for a moment, and browsers would
    // remember that for a year.
    const error = new Response(response.body, response);
    error.headers.set('Cache-Control', 'no-store');
    return error;
  },
};

export default worker;
