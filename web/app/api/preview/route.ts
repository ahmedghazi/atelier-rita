import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "../../sanity-api/sanity.client";
import { token } from "../../sanity-api/sanity.api";

// Active le mode brouillon uniquement si l'URL contient un secret valide généré par le Presentation tool du Studio
// (réservé aux utilisateurs connectés au back office) ; sinon 401.
const { GET: enableDraftMode } = defineEnableDraftMode({
  client: client.withConfig({ token }),
});

export async function GET(request: Request) {
  // Anti open redirect : la cible doit être un chemin interne ("/..."), jamais "//hote" ni "/\hote" ni une URL absolue
  const pathname = new URL(request.url).searchParams.get("sanity-preview-pathname");
  if (pathname !== null && !/^\/(?![/\\])/.test(pathname)) {
    return new Response("Invalid redirect", { status: 400 });
  }
  return enableDraftMode(request);
}
