# OfferteKit

**Een helder begin voor elke offerteaanvraag.**

A small, dependency-free quote-request toolkit for Dutch small-business websites. Copy the demo, adapt the services, and reuse the same validation in your browser and server.

**Status: early v0.1.0.** This is a new project, with no established adoption or production track record. The initial implementation was built with AI assistance. Feedback and real-world testing are welcome.

[Try the live demo](https://noelm4y.github.io/offertekit/demo/)

## What's included

- A responsive Dutch form demo with visible labels, inline errors, keyboard focus handling and a live status message.
- Framework-independent validation with normalized output, field limits and an explicit service allowlist.
- A readable plain-text request summary and `.txt` download.
- No runtime dependencies, tracking, cookies, external fonts or automatic persistence.
- Node's built-in tests; no install step required.

This is a **quote-request starter**, not a quotation pricing engine or mail delivery service. The demo does not send anything. It has not undergone a formal accessibility audit.

## Run locally

Requirements: Node.js 22+ for tests; Python 3 for the optional demo server.

```sh
git clone https://github.com/noelm4y/offertekit.git
cd offertekit
npm test
npm run demo
```

Open **http://localhost:8080/demo/**. Any static HTTP server can serve the repository root instead. Do not open the HTML through `file://`; the demo imports JavaScript modules.

## Reuse the validation

Copy `src/index.js` into your project (retain the MIT license notice). There is no npm release yet.

```js
import { validateRequest, formatRequest } from './src/index.js';

const result = validateRequest({
  name: 'Noor',
  email: 'noor@example.com',
  company: 'Voorbeeldbedrijf',
  service: 'website',
  message: 'Ik zoek een website met een duidelijke contactpagina.'
});

if (result.valid) {
  console.log(formatRequest(result.data));
} else {
  console.log(result.errors); // field name -> Dutch error message
}
```

`validateRequest(input)` returns `{ valid, data, errors }`. Unknown fields are discarded, strings are trimmed, and non-string values become empty strings. `formatRequest(input)` validates again and throws `TypeError` for invalid input. It returns plain text, not sanitized HTML. Email validation checks basic syntax only, not ownership or deliverability.

| Field | Required | Rule |
| --- | --- | --- |
| `name` | Yes | 1–100 characters after trimming |
| `email` | Yes | Basic email syntax; maximum 254 characters |
| `company` | No | Maximum 150 characters |
| `service` | Yes | `website`, `webshop`, `onderhoud`, or `anders` |
| `message` | Yes | 20–4,000 characters after trimming |

Lengths use JavaScript string length (UTF-16 code units).

## Customize

1. Change the `services` object in `src/index.js`. The demo's options are generated from it.
2. Edit the Dutch text in `demo/index.html`.
3. Change the CSS variables in `demo/style.css` for your brand.
4. For a live submission form, replace the local-summary behavior in `demo/app.js` with your own backend integration.

## Before accepting real submissions

Run the shared validator **again on the server**; browser validation can be bypassed. Set request-body limits and rate limits on your endpoint. Use a fixed recipient and sender address with your mail provider, rather than interpolating form fields into mail headers. Render user content as text, or escape it for the output context. Show a success state only after the backend confirms acceptance, and provide retryable failure feedback.

Decide what data you need, who can access it and when it is deleted. Explain that behavior to visitors. Add CSRF protection when cookie-authenticated requests are involved. There is no backend, spam filtering, storage, attachment handling or compliance certification bundled here.

## Demo privacy

The demo makes no form-data network requests and uses no local storage. Entries exist in the current page; browsers may independently autofill or restore fields. A download happens only when the visitor clicks the download button. Downloaded files remain on their device. Editing a field invalidates the previous summary so it cannot be downloaded accidentally.

## Project layout

```text
src/index.js           Shared validator and text formatter
demo/index.html        Dutch demo form
demo/app.js            Form behavior and explicit download
demo/style.css         Responsive visual design
test/request.test.js   Validation and export tests
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Useful next steps include keyboard/screen-reader testing, an English translation, and a documented backend integration example. Please discuss large changes before starting.

## License

[MIT](LICENSE). Free to use, modify and distribute, including in commercial websites, subject to the license notice.
