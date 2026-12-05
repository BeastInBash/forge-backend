import { PrismaPg } from '@prisma/adapter-pg';
import type { PoolConfig } from 'pg';
import { PrismaClient } from '../generated/prisma/client';
import { env } from './env';

// 1. Properly declare the global variable type
declare global {
    var prisma: PrismaClient | undefined;
}

/**
 * Connection settings for Supabase. With DATABASE_SSL_CA set, the server certificate is verified
 * against Supabase's root CA. The SSL parameters are taken out of the URL in that case, because
 * pg lets the URL's `sslmode` replace the `ssl` object and the CA would be dropped.
 */
function poolConfig(): PoolConfig {
    if (!env.DATABASE_SSL_CA) return { connectionString: env.DATABASE_URL };

    const url = new URL(env.DATABASE_URL);
    for (const param of ['sslmode', 'sslrootcert', 'sslcert', 'sslkey', 'uselibpqcompat']) {
        url.searchParams.delete(param);
    }
    return {
        connectionString: url.toString(),
        ssl: { ca: env.DATABASE_SSL_CA.replace(/\\n/g, '\n') }
    };
}

// 2. Reuse the global instance if it exists, otherwise create a new one
export const prisma =
    globalThis.prisma ??
    new PrismaClient({
        adapter: new PrismaPg(poolConfig())
    });

// 3. Save it to the global object in development to persist across HMR hot-reloads
if (env.NODE_ENV !== 'production') {
    globalThis.prisma = prisma;
}

export default prisma;
