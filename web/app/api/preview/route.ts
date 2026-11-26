import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "../../sanity-api/sanity.client";
import { token } from "../../sanity-api/sanity.api";

// Active le mode brouillon uniquement si l'URL contient un secret valide généré par le Presentation tool du Studio
// (réservé aux utilisateurs connectés au back office) ; sinon 401.
export const { GET } = defineEnableDraftMode({
  client: client.withConfig({ token }),
});
