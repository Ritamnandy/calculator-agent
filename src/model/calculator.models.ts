

import { ChatGroq } from "@langchain/groq";
import { env } from "../configs/env.config.js";

export const groqModel = new ChatGroq( {
    apiKey: env.GROQ_API_KEY,
    model: env.GROQ_MODEL,
    temperature: 0,
    maxRetries: 2,
} );