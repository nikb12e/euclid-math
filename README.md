# Euclid

Practise factoring and elementary number theory the way a textbook proves a proposition: read the rule, watch it work, then drill it in a loop until it is automatic.

Euclid covers nine "propositions" from first-year upper secondary maths:

| Book I · Factoring | Book II · Numbers |
| --- | --- |
| I. Difference of squares | V. Division theorem ($a = q \cdot b + r$) |
| II. Sum and difference of cubes | VI. Divisibility rules |
| III. Vieta's rule (trinomials) | VII. Primes and prime factorisation |
| IV. Mixed factoring | VIII. gcd and lcm |
| | IX. Number bases |

## How it works

- **Theory first.** Every chapter opens with the rule, an interactive demonstration (the difference of squares literally rearranges into a rectangle), when to use it, the method, worked examples you can step through, and common traps.
- **Step by step.** On levels 1 to 3 a task is solved the way you write it in a notebook: say which rule you use, write the bases (or the two numbers for Vieta), write the next line, then the result. Each step is checked on its own and you can ask to see it. Higher levels ask for the answer only, and you can switch at any time.
- **Notebook for your working.** Under every task (and in the test) you write your working line by line. Every line with an equals sign is checked: arithmetic like `251 - 247 = 4`, rewrites like `x^3-27 = (x-3)(x^2+3x+9)`, bases like `3434_5 = 3*125+4*25+3*5+4`. A mistake is shown on the line where it happens.
- **Test readiness.** A checklist of every task type in the practice test. An item turns green after 3 correct answers in a row without help at the required level.
- **Practice loop.** Five levels per chapter, drawn as regular polygons: triangle, square, pentagon, hexagon, circle. Three correct answers without a hint move you up, two mistakes move you down, and tasks you got wrong come back a little later. Higher levels mix in the other rules.
- **Real checking.** Answers are parsed into polynomials and compared with the original expression, so any correct, fully factored form is accepted, in any order. The checker tells you when a factor can still be factored or a common factor is missing.
- **Practice test.** Six tasks with fresh numbers each time, a timer, partial points and a list of your weak chapters.
- **Native keyboard.** Inputs use the phone's own keyboard, with a small symbol bar for brackets, powers and signs.
- **English and Slovenian.** English by default, Slovenian in settings.
- **AI tutor (optional).** Add your own API key for OpenRouter, Anthropic or OpenAI in settings to get "Why?" explanations, a chat about the current task and a review of your test. The key is stored only in your browser and sent only to the provider you pick. Without a key everything else works.

Progress is saved in your browser (localStorage). There is no account, no server and no tracking.

## Design

Calm and plain on purpose: numbered chapters, levels 1 to 5 with what is left to the next one, one clear Check button. The colours come from Oliver Byrne's 1847 edition of Euclid's *Elements*: blue for $a$, red for $b$, yellow for highlights.

## Run it

```bash
node build.mjs
open dist/index.html   # or serve dist/ with any static host
```

No dependencies. The source is plain JavaScript in `src/`:

| File | What it does |
| --- | --- |
| `core.js` | Expression parser, polynomials, factorisation checker, number theory, pretty printing |
| `gen.js` | Chapters, theory and task generators for levels 1 to 5 |
| `guide.js` | Turns a task into checkable steps (rule, bases, next line, result) |
| `app.js` | Interface: home, theory, practice loop, test, settings |
| `ai.js` | AI tutor with your own key |
| `styles.css` | The Byrne design system |

## Licence

MIT
