# Calculator Agent

A small TypeScript command-line demo that uses a Groq-hosted language model to interpret arithmetic requests and a local calculator tool to evaluate them. The agent prompt supports requests in English and Bengali; responses are configured to be in English.

## Features

- LangChain agent backed by `@langchain/groq`.
- Local arithmetic parser for `+`, `-`, `*`, `/`, `%`, `^`, parentheses, decimals, and unary signs.
- Operator precedence, right-associative exponentiation, Bengali digit normalization, and bounds on expression size and results.
- Structured logging with Pino and environment validation with Zod.

## Requirements

- Node.js compatible with the installed TypeScript and LangChain packages.
- Bun for the `dev` script, which currently starts the app with `bun --watch`.
- A Groq API key.

## Setup

```sh
npm install
cp .env.example .env
```

Set `GROQ_API_KEY` in `.env`. `GROQ_MODEL` is optional and defaults to `openai/gpt-oss-20b`.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GROQ_API_KEY` | Yes | — | API key used by the Groq chat model. |
| `GROQ_MODEL` | No | `openai/gpt-oss-20b` | Model identifier passed to `ChatGroq`. |
| `NODE_ENV` | No | `development` | Runtime mode; affects log verbosity. |

## Run

```sh
npm run dev
```

The current entry point invokes the agent with a hard-coded sample request (`What is (25 / 15)/5?`). It does not yet read a request from command-line arguments or standard input.

Available scripts:

```sh
npm run dev       # Bun watch mode
npm test          # Run calculator service tests
npm run typecheck # Type-check without emitting files
npm run build     # Compile TypeScript into dist/
```

The `start` script is present, but its configured path (`dist/src/index.js`) does not match the current TypeScript `rootDir`/`outDir` layout, which emits `dist/index.js`. Update the script to `node dist/index.js` before relying on `npm start`.

## Calculator behavior

The model translates a request into an arithmetic expression, then calls the local calculator tool. The parser accepts numeric expressions only; it does not evaluate arbitrary JavaScript. Division or modulo by zero, unsupported characters, oversized expressions, large exponents, and results outside the configured limit are rejected.

Example expression supported by the calculator service:

```text
(25 / 15) / 5
```

The request sent to the model is currently defined in `src/index.ts`; change that sample to try another request.

## Project layout

```text
calculator-agent/
├── src/
│   ├── agent/       # Agent prompt and tool orchestration
│   ├── configs/     # Environment parsing and runtime configuration
│   ├── model/       # Groq chat model setup
│   ├── services/    # Arithmetic tokenizer, parser, and evaluator
│   ├── test/        # Calculator service tests
│   ├── tools/       # LangChain tool adapter around the calculator service
│   ├── utils/       # Shared utilities such as logging
│   └── index.ts     # Application entry point
├── package.json
├── tsconfig.json
└── README.md
```

### Structure rationale and growth

The current separation keeps model integration (`model/`), agent behavior (`agent/`), deterministic calculation (`services/`), and the LangChain-facing adapter (`tools/`) independent. That makes the evaluator reusable and testable without an API call. Keep provider-specific setup out of the arithmetic service.

As the project grows, consider organizing tests beside their source or under `tests/unit/` and `tests/integration/`, and adding `src/cli/` for argument parsing. If multiple model providers become optional, group their adapters under `src/providers/`; keep shared agent logic provider-agnostic. Add `src/domain/` only if shared calculation types or business rules justify another layer.

## Tests

Run the existing calculator unit tests with:

```sh
npm test
```

They cover arithmetic operations, precedence, parentheses, negative values, exponent associativity, invalid characters, missing parentheses, and division by zero. The tests exercise the local calculator service and do not require a Groq API key.

## Contributing

Keep arithmetic evaluation deterministic and isolated from the language model. Add or update tests for parser behavior when changing supported syntax or validation. Run `npm test` and `npm run typecheck` before submitting a change.

## License

`package.json` declares ISC. Add a `LICENSE` file with the project’s chosen license text before distributing the repository.
