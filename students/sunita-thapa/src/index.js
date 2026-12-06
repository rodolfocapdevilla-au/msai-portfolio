// Cloudflare first serves the files in this folder (index.html, photo.jpg, resume.pdf).
// This code runs only when a request does not match one of those files.

// The class site's shared files, which my page links as ../../assets/...
const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = ["style.css", "feedback.js"];

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // On Cloudflare my page is at the top of the site, so ../../assets/style.css
    // reaches this code as /assets/style.css.
    const match = url.pathname.match(/^\/assets\/([^/]+)$/);
    if (match && SHARED_FILES.includes(match[1])) {
      const upstream = await fetch(CLASS_ASSETS + match[1]);
      return new Response(upstream.body, {
        status: upstream.status,
        headers: upstream.headers,
      });
    }

    // Everything else: not found (for now).
    return new Response("Not found", { status: 404 });
  },
};
