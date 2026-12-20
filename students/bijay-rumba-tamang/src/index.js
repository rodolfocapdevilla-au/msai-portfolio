// This Worker runs when a request does not match a public file in this folder.
// No keys belong in this file: the class repository is public.

const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";

// My page asks for ../../assets/..., which becomes /assets/... on this site.
// Only these two shared class files are fetched. Nothing else is passed along.
const SHARED_FILES = {
  "/assets/style.css": "style.css",
  "/assets/feedback.js": "feedback.js",
};

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const isRead = request.method === "GET" || request.method === "HEAD";

    if (isRead && Object.hasOwn(SHARED_FILES, pathname)) {
      return fetch(CLASS_ASSETS + SHARED_FILES[pathname], { method: request.method });
    }

    return new Response("Not found", { status: 404 });
  },
};
