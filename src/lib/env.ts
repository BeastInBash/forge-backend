import 'dotenv/config';
import z from 'zod';

const envSchema = z.object({
    // Lowercased so "Production" and "production" both work
    NODE_ENV: z.preprocess(
        (value) => (typeof value === 'string' ? value.toLowerCase() : value),
        z.enum(['development', 'production', 'test']).default('development')
    ),
    PORT: z.coerce.number().default(3000),
    // Supabase transaction pooler (port 6543): what the running server connects through
    DATABASE_URL: z.string(),
    // Supabase session pooler or direct connection (port 5432); only the Prisma CLI uses it
    // (prisma.config.ts), because migrations can't run through the transaction pooler
    DIRECT_URL: z.string().optional(),
    // PEM of Supabase's root CA (Dashboard > Database > SSL Configuration). pg verifies the
    // server certificate, and Supabase's is not signed by a CA Node trusts, so without this the
    // connection fails with "self-signed certificate in certificate chain". Literal "\n" allowed.
    DATABASE_SSL_CA: z.string().optional(),
    BETTER_AUTH_SECRET: z.string(),
    BETTER_AUTH_URL: z.string(),
    // Comma-separated list of allowed frontend origins
    CORS_ORIGIN: z.string().default('http://localhost:3000'),
    // Comma-separated emails of users who may add exercises to the catalog
    ADMIN_EMAILS: z.string().default('mohammadsaif0847@gmail.com'),
    // Optional until Google sign-in is enabled in src/lib/auth.ts
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    // cloudinary://<api_key>:<api_secret>@<cloud_name>; optional until image uploads are used
    CLOUDINARY_URL: z
        .string()
        .regex(
            /^cloudinary:\/\/[^:]+:[^@]+@.+$/,
            'Expected cloudinary://<api_key>:<api_secret>@<cloud_name>'
        )
        .optional(),
    // Which AI provider src/lib/ai.ts calls; each one needs its own key below
    AI_PROVIDER: z.enum(['gemini', 'openai']).default('gemini'),
    // Pinned model ID; empty uses the provider's default in src/lib/ai.ts. Changing it changes
    // the numbers users see, so change it deliberately.
    AI_MODEL: z.string().optional(),
    // Optional so the server boots without them; AI routes return 503 until the active one is set
    GEMINI_API_KEY: z.string().optional(),
    OPENAI_API_KEY: z.string().optional(),
    // Embedding model ID; empty uses the provider's default in src/lib/ai.ts. Changing it makes
    // stored embeddings incomparable, so only change it together with clearing them.
    EMBEDDING_MODEL: z.string().optional(),
    // How similar (cosine, 0–1) a new food must be to a cached one, with the exact same amount,
    // to reuse its estimate without asking the AI. 1 turns similar matching off.
    SIMILAR_ENTRY_MIN_SIMILARITY: z.coerce.number().min(0).max(1).default(0.95),
    // Per-user AI calls allowed in a rolling hour and day (meal analyse + meal log share them)
    AI_LIMIT_PER_HOUR: z.coerce.number().int().positive().default(20),
    AI_LIMIT_PER_DAY: z.coerce.number().int().positive().default(60),
    // Optional so the server boots without it; password-reset emails fail with 503 until it is set
    RESEND_API_KEY: z.string().optional(),
    // Sender for auth emails. Resend's shared address only delivers to the Resend account's own
    // email, so production needs an address on a domain verified in Resend.
    EMAIL_FROM: z.string().default('Forge <onboarding@resend.dev>'),
    // Only needed when "Enhanced Push Security" is on in the Expo project's settings
    EXPO_ACCESS_TOKEN: z.string().optional(),
    // Bearer token the scheduler sends to /api/v1/cron/*; those routes return 503 until it is set
    CRON_SECRET: z.string().min(16).optional()
});

function createEnv(env: NodeJS.ProcessEnv) {
    const safeParsed = envSchema.safeParse(env);
    if (!safeParsed.success) throw new Error(safeParsed.error.message);
    return safeParsed.data;
}

export const env = createEnv(process.env);
