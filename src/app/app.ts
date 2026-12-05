import express from 'express';
import { env } from '../lib/env';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import cors from 'cors';
import { auth } from '../lib/auth';
import prisma from '../lib/db';
import workoutRouter from '../modules/routes/workouts';
import exerciseRoute from '../modules/routes/exercise';
import profileRouter from '../modules/routes/profile';
import liftRouter from '../modules/routes/lifts';
import mealRouter from '../modules/routes/meals';
import waterRouter from '../modules/routes/water';
import notificationRouter from '../modules/routes/notifications';
import cronRouter from '../modules/routes/cron';
import docsRouter from '../docs/docs.routes';
import { deleteAccountPage, privacyPolicyPage } from '../legal/pages';
import { asyncHandler } from '../common/utils/asyncHandler';
import { errorHandler, notFoundHandler } from '../common/middleware/error.middleware';
export const createApplication = () => {
    const app = express();
    app.use(
        cors({
            origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
            credentials: true, // Allow credentials (cookies, authorization headers, etc.)
            // Lets browser clients read ETag for conditional requests (If-None-Match -> 304)
            exposedHeaders: ['ETag']
        })
    );
    // Better Auth must be mounted before express.json()
    app.all('/api/auth/*splat', toNodeHandler(auth));
    app.use(express.json());
    app.get(
        '/api/me',
        asyncHandler(async (req, res) => {
            const session = await auth.api.getSession({
                headers: fromNodeHeaders(req.headers)
            });
            return res.json(session);
        })
    );
    app.get('/health', (req, res) => {
        res.send(`Server Listening on PORT ${env.PORT}`);
    });
    // Runs one tiny query to check the database is reachable. A scheduler pinging it also keeps
    // a free Supabase project from being paused for inactivity
    app.get(
        '/health/db',
        asyncHandler(async (_req, res) => {
            await prisma.$queryRaw`SELECT 1`;
            res.json({ success: true, message: 'Database is up' });
        })
    );
    app.use('/api/v1/workout', workoutRouter);
    app.use('/api/v1/exercise', exerciseRoute);
    app.use('/api/v1/profile', profileRouter);
    app.use('/api/v1/lifts', liftRouter);
    app.use('/api/v1/meals', mealRouter);
    app.use('/api/v1/water', waterRouter);
    app.use('/api/v1/notifications', notificationRouter);
    app.use('/api/v1/cron', cronRouter);
    // Public pages linked from Google Play and the app
    app.get('/privacy', (_req, res) => {
        res.type('html').send(privacyPolicyPage);
    });
    app.get('/delete-account', (_req, res) => {
        res.type('html').send(deleteAccountPage);
    });
    // Scalar UI at /docs and the spec at /openapi.json — not exposed in production
    if (env.NODE_ENV !== 'production') {
        app.use(docsRouter);
    }

    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
};
