import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRequest, formatRequest } from '../src/index.js';

const valid = { name: 'Noor', email: 'noor@example.com', company: '', service: 'website', message: 'Ik wil een nieuwe website voor mijn bedrijf.' };

test('normalizes surrounding spaces and discards unknown data', () => {
  const result = validateRequest({ ...valid, name: '  Noor  ', admin: true });
  assert.equal(result.valid, true);
  assert.equal(result.data.name, 'Noor');
  assert.equal('admin' in result.data, false);
});
test('missing and wrong-type inputs return errors without crashing', () => {
  for (const input of [undefined, null, false, 42, [], {}, { name: {}, email: [] }]) {
    assert.equal(validateRequest(input).valid, false);
  }
});
test('rejects unknown services, including inherited property names', () => {
  for (const service of ['unknown', '__proto__', 'constructor', 'toString']) {
    assert.ok(validateRequest({ ...valid, service }).errors.service);
  }
});
test('rejects malformed or multiline email addresses', () => {
  for (const email of ['noor', 'a@@b.nl', 'a b@example.nl', 'a@example.nl\nBcc: other@example.nl']) {
    assert.ok(validateRequest({ ...valid, email }).errors.email);
  }
});
test('enforces name, company and message boundaries', () => {
  for (const [field, max] of Object.entries({ name: 100, company: 150, message: 4000 })) {
    assert.equal(validateRequest({ ...valid, [field]: 'x'.repeat(max) }).valid, true);
    assert.ok(validateRequest({ ...valid, [field]: 'x'.repeat(max + 1) }).errors[field]);
  }
  assert.ok(validateRequest({ ...valid, message: 'x'.repeat(19) }).errors.message);
  assert.equal(validateRequest({ ...valid, message: 'x'.repeat(20) }).valid, true);
});
test('enforces email length limit', () => {
  assert.equal(validateRequest({ ...valid, email: 'a'.repeat(249) + '@b.nl' }).valid, true);
  assert.ok(validateRequest({ ...valid, email: 'a'.repeat(250) + '@b.nl' }).errors.email);
});
test('exports predictable text with multiline message preserved', () => {
  const output = formatRequest({ ...valid, message: 'Een nieuwe website graag.\nMet een contactpagina.' });
  assert.match(output, /Dienst: Website/);
  assert.match(output, /Bedrijf: Niet ingevuld/);
  assert.match(output, /graag\.\nMet een contactpagina\./);
});
test('flattens line breaks in identity fields', () => {
  const output = formatRequest({ ...valid, name: 'Noor\nAndere regel', company: 'Bedrijf\r\nNaam' });
  assert.match(output, /Naam: Noor Andere regel\n/);
  assert.match(output, /Bedrijf: Bedrijf Naam\n/);
});
test('formatting refuses invalid data', () => {
  assert.throws(() => formatRequest({}), TypeError);
});
