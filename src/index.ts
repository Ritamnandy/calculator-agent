
import "dotenv/config";

import { calculatorAgent } from "./agent/calculator.agent.js";
import { logger } from "./utils/logger.js";

async function main ( userInput: string )
{
    try
    {

        logger.info( {
            event: "agent_request_started",
            userInput,
        } );

        const response = await calculatorAgent.invoke(
            {
                messages: [
                    {
                        role: "user",
                        content: userInput,
                    },
                ],
            },
            {
                recursionLimit: 5,
            }
        );

        const lastMessage = response.messages.at( -1 );

        console.log( "\nUser:", userInput );

        console.log(
            "\nAgent:",
            typeof lastMessage?.content === "string"
                ? lastMessage.content
                : JSON.stringify( lastMessage?.content )
        );

        logger.info( {
            event: "agent_request_completed",
        } );

    } catch ( error )
    {
        logger.error( {
            event: "agent_request_failed",
            error,
        } );

        console.error(
            "sorry, I couldn't process that request."
        );
    }
}

main("What is (25 / 15)/5?");