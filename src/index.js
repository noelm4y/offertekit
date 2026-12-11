/** Shared browser/server validation. No storage, network calls or dependencies. */
export const services = Object.freeze({
  website: 'Website', webshop: 'Webshop', onderhoud: 'Onderhoud', anders: 'Anders'
});

const limits = Object.freeze({ name: 100, email: 254, company: 150, message: 4000 });
const clean = value => typeof value === 'string' ? value.trim() : '';

/** Returns { valid, data, errors }. Unknown fields are discarded. */
export function validateRequest(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const data = Object.fromEntries(Object.keys(limits).map(key => [key, clean(source[key])]));
  data.service = clean(source.service);
  const errors = {};
  for (const [key, max] of Object.entries(limits)) {
    if (data[key].length > max) errors[key] = `Gebruik maximaal ${max} tekens.`;
  }
  if (!data.name) errors.name = 'Vul je naam in.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(data.email)) errors.email = 'Vul een geldig e-mailadres in.';
  if (!Object.hasOwn(services, data.service)) errors.service = 'Kies een dienst.';
  if (data.message.length < 20) errors.message = 'Beschrijf je vraag in minimaal 20 tekens.';
  return { valid: Object.keys(errors).length === 0, data, errors };
}

/** Export validated data as plain text, never HTML or an email header. */
export function formatRequest(input) {
  const result = validateRequest(input);
  if (!result.valid) throw new TypeError('Ongeldige offerteaanvraag.');
  const { name, email, company, service, message } = result.data;
  const oneLine = value => value.replace(/[\r\n\u2028\u2029]+/gu, ' ');
  return [
    'OFFERTEAANVRAAG', '',
    `Naam: ${oneLine(name)}`, `E-mail: ${email}`,
    `Bedrijf: ${oneLine(company) || 'Niet ingevuld'}`,
    `Dienst: ${services[service]}`, '', 'Vraag:', message
  ].join('\n');
}
