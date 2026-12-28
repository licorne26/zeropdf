/**
 * zeropdf.org on Workers Static Assets. This Worker runs before page requests only to send
 * the apex domain to www.zeropdf.org (the canonical host) with a 301; everything else is
 * served from dist/.
 */
const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'zeropdf.org') {
      url.hostname = 'www.zeropdf.org';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};

export default worker;
