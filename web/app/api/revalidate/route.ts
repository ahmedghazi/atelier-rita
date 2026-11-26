import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = {
  _type: string;
  slug?: { current?: string };
};

// Tags (cf. sanity-queries.tsx) à invalider selon le type de document modifié.
// Les projets sont aussi déréférencés par la home et la page projets.
const TAGS_BY_TYPE: Record<string, string[]> = {
  settings: ["settings"],
  home: ["home"],
  project: ["project", "all-project", "home", "projects"],
  projects: ["projects"],
  atelier: ["atelier"],
};

export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      req,
      process.env.SANITY_REVALIDATE_SECRET,
    );

    if (!isValidSignature) {
      return new NextResponse("Invalid signature", { status: 401 });
    }
    if (!body?._type) {
      return new NextResponse("Bad request", { status: 400 });
    }

    const tags = TAGS_BY_TYPE[body._type] ?? [body._type];
    tags.forEach((tag) => revalidateTag(tag, "max"));

    return NextResponse.json({ revalidated: true, tags, now: Date.now() });
  } catch (err) {
    console.error(err);
    return new NextResponse((err as Error).message, { status: 500 });
  }
}
