import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import entriesRouter from './routes/entries.routes.js';
import { logger } from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const clientPath = path.resolve(directory, '../../client');
const app = express();

app.use(express.json());
app.use(logger);
app.use(express.static(clientPath));
app.use('/api/entries', entriesRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
