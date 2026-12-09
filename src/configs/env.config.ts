import "dotenv/config";


import { z } from "zod";

const envSchema = z.object( {
    GROQ_API_KEY: z.string().min( 1 ),
    GROQ_MODEL: z.string().min( 1 ).default(
        "openai/gpt-oss-20b"
    ),
    NODE_ENV: z.string().default( "development" ),
} );

export const env = envSchema.parse( process.env );