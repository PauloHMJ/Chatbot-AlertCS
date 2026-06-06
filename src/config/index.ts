import { config } from 'dotenv';

config();

export const env = {
    PORT: Number(process.env.PORT) || 3333,
    HOST: process.env.HOST || '0.0.0.0',
    CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
    
    TOKEN_BOT: process.env.TOKEN_BOT!,

    // banco de dados
    DB_HOST: process.env.DB_HOST || 'localhost',
    DB_PORT: Number(process.env.DB_PORT) || 5432,
    DB_USER: process.env.DB_USER || 'alertcs',
    DB_PASSWORD: process.env.DB_PASSWORD || 'alertcs123',
    DB_NAME: process.env.DB_NAME || 'alertcs',
};
