// import "server-only";
import {
  createClient,
  SanityClient,
  type ClientConfig,
  type QueryParams,
} from "@sanity/client";
import { projectId, dataset, apiVersion, token, studioUrl } from "./sanity.api";
// import { draftMode } from "next/headers";

const config: ClientConfig = {
  projectId,
  dataset,
  apiVersion,
  // set CDN to live API in development mode
  useCdn: process.env.NODE_ENV === "development" ? true : true,
  // Le token donne accès aux brouillons : sans cette ligne, la perspective "raw" pourrait les exposer sur le site public
  perspective: "published",
  token,
};

export const sanityConfig = {
  projectId: projectId,
  dataset: dataset,
};

export const client = createClient(config);

export function getClient(preview?: { token?: string }): SanityClient {
  // import { draftMode } from "next/headers";
  if (preview) {
    if (!preview.token) {
      throw new Error("You must provide a token to preview drafts");
    }
    return client.withConfig({
      token: preview.token,
      useCdn: false,
      ignoreBrowserTokenWarning: true,
      perspective: "drafts",
      stega: {
        enabled: true,
        studioUrl: studioUrl,
      },
    });
  }
  return client;
}

export async function sanityFetch<QueryResponse>({
  query,
  qParams = {},
  tags,
}: {
  query: string;
  qParams?: QueryParams;
  tags: string[];
}): Promise<QueryResponse> {
  // Pas de CDN Sanity : le cache Next suffit, et le CDN pourrait renvoyer une version périmée juste après le webhook de revalidation
  return client.withConfig({ useCdn: false }).fetch<QueryResponse>(query, qParams, {
    cache: process.env.NODE_ENV === "development" ? "no-store" : "force-cache",
    next: { tags },
  });
}
