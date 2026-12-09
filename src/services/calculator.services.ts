


type Token =
    | { type: "number"; value: number }
    | { type: "operator"; value: string }
    | { type: "leftParen" }
    | { type: "rightParen" };

const MAX_EXPRESSION_LENGTH = 200;
const MAX_TOKENS = 100;
const MAX_RESULT = 1e15;
const MAX_EXPONENT = 100;

function normalizeDigits ( input: string ): string
{
    const digits = "0123456789";

    return input.replace( /[0-9]/g, ( digit ) =>
        String( digits.indexOf( digit ) )
    );
}

function tokenize ( input: string ): Token[]
{
    const expression = normalizeDigits( input ).replace( /\s+/g, "" );

    if ( !expression || expression.length > MAX_EXPRESSION_LENGTH )
    {
        throw new Error( "Expression is empty or too long" );
    }

    const tokens: Token[] = [];
    let index = 0;

    while ( index < expression.length )
    {
        const char = expression[ index ];
        if (!char) {
            throw new Error( "Invalid character" );
        }

        if ( /[0-9.]/.test( char ) )
        {
            const match = expression.slice( index ).match(
                /^(?:\d+(?:\.\d*)?|\.\d+)/
            );

            if ( !match )
            {
                throw new Error( "Invalid number" );
            }

            const value = Number( match[ 0 ] );

            if ( !Number.isFinite( value ) )
            {
                throw new Error( "Invalid number" );
            }

            tokens.push( { type: "number", value } );
            index += match[ 0 ].length;
        } else if ( "+-*/%^".includes( char ) )
        {
            tokens.push( { type: "operator", value: char } );
            index++;
        } else if ( char === "(" )
        {
            tokens.push( { type: "leftParen" } );
            index++;
        } else if ( char === ")" )
        {
            tokens.push( { type: "rightParen" } );
            index++;
        } else
        {
            throw new Error( `Unsupported character: ${ char }` );
        }

        if ( tokens.length > MAX_TOKENS )
        {
            throw new Error( "Too many tokens" );
        }
    }

    return tokens;
}

class Parser
{
    private index = 0;

    constructor ( private readonly tokens: Token[] ) { }

    private peek (): Token | undefined
    {
        return this.tokens[ this.index ];
    }

    private consume (): Token
    {
        const token = this.peek();

        if ( !token )
        {
            throw new Error( "Unexpected end of expression" );
        }

        this.index++;
        return token;
    }

    parse (): number
    {
        const result = this.expression();

        if ( this.index !== this.tokens.length )
        {
            throw new Error( "Unexpected token" );
        }

        return this.check( result );
    }

    // Addition and subtraction
    private expression (): number
    {
        let left = this.term();

        while (
            this.peek()?.type === "operator" &&
            [ "+", "-" ].includes(
                ( this.peek() as Extract<Token, { type: "operator" }> ).value
            )
        )
        {
            const operator = ( this.consume() as Extract<Token, {
                type: "operator"
            }> ).value;

            const right = this.term();

            left = this.check(
                operator === "+" ? left + right : left - right
            );
        }

        return left;
    }

    // Multiplication, division and modulo
    private term (): number
    {
        let left = this.unary();

        while (
            this.peek()?.type === "operator" &&
            [ "*", "/", "%" ].includes(
                ( this.peek() as Extract<Token, { type: "operator" }> ).value
            )
        )
        {
            const operator = ( this.consume() as Extract<Token, {
                type: "operator"
            }> ).value;

            const right = this.unary();

            if ( ( operator === "/" || operator === "%" ) && right === 0 )
            {
                throw new Error( "Division by zero" );
            }

            switch ( operator )
            {
                case "*":
                    left = left * right;
                    break;
                case "/":
                    left = left / right;
                    break;
                case "%":
                    left = left % right;
                    break;
            }

            left = this.check( left );
        }

        return left;
    }

    // Unary + and -
    private unary (): number
    {
        const token = this.peek();

        if (
            token?.type === "operator" &&
            ( token.value === "+" || token.value === "-" )
        )
        {
            this.consume();

            const value = this.unary();

            return token.value === "-" ? -value : value;
        }

        return this.power();
    }

    // Exponentiation: right associative
    private power (): number
    {
        const left = this.primary();

        const token = this.peek();

        if ( token?.type === "operator" && token.value === "^" )
        {
            this.consume();

            const right = this.unary();

            if ( Math.abs( right ) > MAX_EXPONENT )
            {
                throw new Error( "Exponent is too large" );
            }

            return this.check( left ** right );
        }

        return left;
    }

    private primary (): number
    {
        const token = this.consume();

        if ( token.type === "number" )
        {
            return token.value;
        }

        if ( token.type === "leftParen" )
        {
            const result = this.expression();

            if ( this.peek()?.type !== "rightParen" )
            {
                throw new Error( "Missing closing parenthesis" );
            }

            this.consume();
            return result;
        }

        throw new Error( "Invalid expression" );
    }

    private check ( value: number ): number
    {
        if (
            !Number.isFinite( value ) ||
            Math.abs( value ) > MAX_RESULT
        )
        {
            throw new Error( "Result is outside the allowed range" );
        }

        return value;
    }
}

export function calculateExpression (
    expression: string
): number
{
    const tokens = tokenize( expression );
    return new Parser( tokens ).parse();
}
