
import { tool } from "@langchain/core/tools";

import { z } from "zod";
import { logger } from "../utils/logger.js";
import { calculateExpression } from "../services/calculator.services.js";

export const calculateTool = tool(
    async ( { expression } ) =>
    {
        try
        {
            const result = calculateExpression( expression );
            logger.info( {
                event: "calculator_success",
                expression,
            } );

            return JSON.stringify( {
                success: true,
                expression,
                result,
            } );
        } catch ( error )
        {
            const message =
                error instanceof Error
                    ? error.message
                    : "Unknown calculation error";

            logger.warn( {
                event: "calculator_error",
                error: message,
            } );

            return JSON.stringify( {
                success: false,
                error: message,
            } );
        }
    },
    {
        name: "calculator",
        description: `
      Performs accurate arithmetic calculations.

      Use this tool whenever the user requests
      a mathematical calculation.

      The expression must contain only:
      numbers, +, -, *, /, %, ^ and parentheses.

      Never calculate mentally.
      Always use this tool for arithmetic.
      Preserve the user's intended order of operations.
      Use parentheses when required.
    `,
        schema: z.object( {
            expression: z
                .string()
                .min( 1 )
                .max( 200 )
                .describe(
                    "A valid arithmetic expression such as (25 + 15) * 5"
                ),
        } ),
    }
)
