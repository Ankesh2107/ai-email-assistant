# AI Email Assistant

Paste an email. It gets sorted into **support**, **sales** or **general**, and a reply is drafted for you to edit.

**[Try it live](https://ankesh2107.github.io/ai-email-assistant/)**

One dependency-free core (`src/core.js`) runs in four places: the browser, an Express API, a command-line tool and a Cloudflare Worker.

## What is interesting here

- **It always answers.** If the AI service is down, slow, out of quota or returns something malformed, the same core falls back to weighted rules and a standard reply, and the page says so.
- **Structured output.** The model must return JSON that matches a strict schema. Nothing is scraped out of free text.
- **The email is treated as data.** It is wrapped and the model is told not to follow instructions inside it. The worker only accepts an email, so it can't be used as an open proxy to the model.
- **Rules match whole phrases.** "Plan" inside "explanation" doesn't count as a sales lead.

```mermaid
flowchart LR
  B[Browser] --> W[Cloudflare Worker]
  C[CLI] --> K
  S[Express API] --> K
  W --> K[src/core.js]
  K -->|key set| G[Groq, JSON schema]
  G -->|valid answer| R[Category + reply]
  G -.->|error, timeout, bad shape| T[Rules + template]
  K -->|no key| T --> R
```

## Run it

Needs Node 22.9 or newer.

```bash
npm install
cp .env.example .env     # add a free key from console.groq.com, or skip it to use the rules
npm start                # http://localhost:3000
npm run cli -- "Hi, I can't log in since this morning"
npm test
```

## API

`POST /process`

```json
{ "message": "Could you send a quote for 40 seats?" }
```
```json
{ "category": "SALES", "reply": "Hi there, ...", "source": "ai" }
```

`source` is `ai` or `template`. Input must be 10 to 5000 characters, otherwise you get a 400 with a readable `error`.

## Deploy the worker

```bash
npx wrangler login
npx wrangler secret put GROQ_API_KEY
npx wrangler deploy
```

## License

MIT
