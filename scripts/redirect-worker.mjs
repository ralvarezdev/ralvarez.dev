// Minimal redirect Worker for alias domains (e.g. ramonalvarez.com, www.ramonalvarez.com).
// Serves an HTTP 301 preserving path and query string so crawlers consolidate onto SITE_HOST.
export default {
  fetch(request, env) {
    const incoming = new URL(request.url);
    const target = new URL(incoming.pathname + incoming.search, env.REDIRECT_ORIGIN);
    return Response.redirect(target.toString(), 301);
  },
};
