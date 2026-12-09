import test from "node:test";
import assert from "node:assert/strict";
import
{
    calculateExpression,
} from "../services/calculator.services.js";

test( "Addition", () =>
{
    assert.equal(
        calculateExpression( "10 + 20" ),
        30
    );
} );

test( "Subtraction", () =>
{
    assert.equal(
        calculateExpression( "50 - 10" ),
        40
    );
} );

test( "Multiplication", () =>
{
    assert.equal(
        calculateExpression( "10 * 5" ),
        50
    );
} );

test( "Division", () =>
{
    assert.equal(
        calculateExpression( "20 / 4" ),
        5
    );
} );

test( "Operator precedence", () =>
{
    assert.equal(
        calculateExpression( "10 + 5 * 2" ),
        20
    );
} );

test( "Parentheses", () =>
{
    assert.equal(
        calculateExpression( "(10 + 5) * 2" ),
        30
    );
} );

test( "Modulo", () =>
{
    assert.equal(
        calculateExpression( "10 % 3" ),
        1
    );
} );

test( "Exponent", () =>
{
    assert.equal(
        calculateExpression( "2 ^ 5" ),
        32
    );
} );


test( "Negative numbers", () =>
{
    assert.equal(
        calculateExpression( "-5 + 10" ),
        5
    );
} );

test( "Division by zero", () =>
{
    assert.throws(
        () => calculateExpression( "10 / 0" ),
        /Division by zero/
    );
} );

test( "Invalid characters", () =>
{
    assert.throws(
        () => calculateExpression( "10 + abc" )
    );
} );

test( "Missing parenthesis", () =>
{
    assert.throws(
        () => calculateExpression( "(10 + 5" )
    );
} );

test( "Exponent associativity", () =>
{
    assert.equal(
        calculateExpression( "2 ^ 3 ^ 2" ),
        512
    );
} );