import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import configViewEngine from './config/configViewEngine.js';
import wingoRoutes from './routes/wingoRoutes.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

configViewEngine(app);
app.use('/', wingoRoutes);

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.APP_URL || `http://localhost:${PORT}`;

app.listen(PORT, () => {
    console.log(`Server running at:        ${BASE_URL}`);
    console.log(`Wingo Total Join API:     ${BASE_URL}/api/wingo/total-join`);
    console.log(`Wingo Stats API:          ${BASE_URL}/api/wingo/stats`);
    console.log(`Admin 10s Preview API:    ${BASE_URL}/api/wingo/admin/preview-result`);
    console.log(`Admin Set Result API:     ${BASE_URL}/api/wingo/admin/set-result`);
});
