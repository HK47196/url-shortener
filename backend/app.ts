import 'dotenv/config';
import express from 'express';
import logger from 'morgan';
import apiRouter from './src/routes/api';
import redirectRouter from './src/routes/redirect';

const app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({extended: false}));

app.use('/api', apiRouter);
app.use('/', redirectRouter);

export default app;