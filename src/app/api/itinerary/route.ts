import { streamObject, type JSONValue, type LanguageModel } from "ai";
import { google } from "@ai-sdk/google";
import { catalogForPrompt } from "@/data/attractions";
import { buildPrompt, itinerarySchema, plannerInputSchema } from "@/lib/itinerary";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n";

/** Long itineraries take a while to stream. */
export const maxDuration = 300;

type ResolvedModel = {
  model: LanguageModel;
  label: string;
  providerOptions?: Record<string, Record<string, JSONValue>>;
};

/**
 * Pick whichever provider has credentials, preferring Google because its free
 * tier needs no card. Returns null when nothing is configured, so the route can
 * explain what to do instead of failing obscurely.
 */
function resolveModel(): ResolvedModel | null {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    // Note: the 2.5 family is closed to keys created after mid-2026 — it still
    // shows up in the models list but returns 404 on generate. Stay on 3.x.
    const id = process.env.GOOGLE_MODEL ?? "gemini-3.5-flash";
    return {
      model: google(id),
      label: `Google ${id}`,
      providerOptions: {
        google: {
          // Gemini 3.x reasons before emitting anything, which measured at
          // 5–18s of dead air before the first byte — often more than the
          // writing itself. The prompt already spells out the day-count and
          // geography rules, so it has little left to work out. Override with
          // GOOGLE_THINKING=low|medium|high if plans come out sloppy.
          thinkingConfig: {
            thinkingLevel: process.env.GOOGLE_THINKING ?? "minimal",
          },
        },
      },
    };
  }

  if (process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN) {
    const id = process.env.ITINERARY_MODEL ?? "anthropic/claude-sonnet-5";
    return { model: id, label: `AI Gateway ${id}` };
  }

  return null;
}

const SYSTEM = `You are a Dubai-based travel planner who has lived in the city for fifteen years.

You write itineraries the way a local friend would: specific, honest about what is overrated, aware
of the heat, and organised so nobody wastes an hour in traffic. You know that Deira and the Marina
are 45 minutes apart, that the Red Line closes late but not all night, that outdoor attractions are
unusable at midday from May to September, and that Global Village and Miracle Garden shut for the
summer.

Never invent attractions, prices or opening seasons. When you are unsure of a price, give a
sensible range and keep it conservative. Prefer real, named restaurants over generic advice.
Keep prose tight — no marketing language, no exclamation marks, no "vibrant tapestry".`;

function textResponse(message: string, status: number) {
  return new Response(message, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

/**
 * Turn a provider failure into something a person can act on. The SDK wraps
 * provider errors, so statusCode and the upstream JSON body usually sit on a
 * nested `cause` rather than the error we're handed.
 */
function explainUpstreamError(
  error: unknown,
  providerLabel: string,
  dict: Dictionary,
): string {
  type ErrLike = {
    statusCode?: number;
    responseBody?: string;
    message?: string;
    cause?: unknown;
  };

  let statusCode: number | undefined;
  let responseBody: string | undefined;
  let message: string | undefined;

  let node = error as ErrLike | undefined;
  for (let depth = 0; node && typeof node === "object" && depth < 6; depth++) {
    statusCode ??= node.statusCode;
    responseBody ??= node.responseBody;
    message ??= node.message;
    node = node.cause as ErrLike | undefined;
  }

  let upstream = "";
  if (responseBody) {
    try {
      const parsed = JSON.parse(responseBody);
      upstream = parsed?.error?.message ?? parsed?.message ?? "";
    } catch {
      upstream = responseBody.slice(0, 400);
    }
  }

  const detail = upstream ? `\n\n${upstream}` : "";

  switch (statusCode) {
    case 400:
      return `${dict.apiErrors.generic} (${providerLabel})${detail}`;
    case 401:
    case 403:
      return `${dict.apiErrors.credentials}${detail}`;
    case 429:
      return `${dict.apiErrors.rateLimited}${detail}`;
    case 404:
      return `${dict.apiErrors.modelUnavailable}${detail}`;
    case 503:
      return `${dict.apiErrors.overloaded}${detail}`;
    default:
      return upstream || message || dict.apiErrors.generic;
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return textResponse(getDictionary("en").apiErrors.badBody, 400);
  }

  // Read the locale before validation so even error messages come back translated.
  const rawLocale = (body as { locale?: unknown })?.locale;
  const locale: Locale = isLocale(typeof rawLocale === "string" ? rawLocale : undefined)
    ? (rawLocale as Locale)
    : "en";
  const dict = getDictionary(locale);

  const parsed = plannerInputSchema.safeParse(body);
  if (!parsed.success) {
    return textResponse(
      `${dict.apiErrors.badDetails} ${parsed.error.issues.map((i) => i.message).join("; ")}`,
      400,
    );
  }

  const provider = resolveModel();
  if (!provider) {
    return textResponse(dict.apiErrors.notConnected, 503);
  }

  let streamError: unknown;

  const result = streamObject({
    model: provider.model,
    schema: itinerarySchema,
    system: SYSTEM,
    prompt: buildPrompt(parsed.data, catalogForPrompt()),
    temperature: 0.7,
    providerOptions: provider.providerOptions,
    onError({ error }) {
      streamError = error;
      console.error("[itinerary] stream error", error);
    },
  });

  // Pull the first chunk before committing to a 200. The SDK closes the stream
  // quietly when the upstream call fails, so returning it directly would send
  // an empty 200 and leave the browser waiting on a plan that never arrives.
  const reader = result.textStream.getReader();
  let first: ReadableStreamReadResult<string>;
  try {
    first = await reader.read();
  } catch (error) {
    streamError ??= error;
    first = { done: true, value: undefined };
  }

  if (first.done) {
    reader.cancel().catch(() => {});
    return textResponse(explainUpstreamError(streamError, provider.label, dict), 502);
  }

  const stream = new ReadableStream<string>({
    start(controller) {
      controller.enqueue(first.value!);
    },
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) controller.close();
        else controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },
    cancel(reason) {
      reader.cancel(reason).catch(() => {});
    },
  });

  return new Response(stream.pipeThrough(new TextEncoderStream()), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
