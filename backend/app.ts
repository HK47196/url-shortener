import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import logger from 'morgan';
import apiRouter from './src/routes/api';
import adminRouter from './src/routes/admin';
import redirectRouter from './src/routes/redirect';
import { apiLimiter, adminLimiter } from './src/middleware/rateLimit';

const app = express();

app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({extended: false}));

app.use('/api/shorten', apiLimiter);
app.use('/api/admin', adminLimiter);
app.use('/api', apiRouter);
app.use('/api/admin', adminRouter);
app.use('/', redirectRouter);

export default app;