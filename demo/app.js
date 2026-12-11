import { services, validateRequest, formatRequest } from '../src/index.js';

const form = document.querySelector('#request');
const select = document.querySelector('#service');
const result = document.querySelector('#result');
const status = document.querySelector('#status');
const summary = document.querySelector('#summary');
let currentText = '';

for (const [value, label] of Object.entries(services)) select.add(new Option(label, value));
document.querySelector('#fields').disabled = false;

function clearResult() {
  result.hidden = true;
  currentText = '';
  summary.textContent = '';
  status.textContent = '';
}
form.addEventListener('input', clearResult);
form.addEventListener('change', clearResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  clearResult();
  const validation = validateRequest(Object.fromEntries(new FormData(form)));
  for (const key of ['name', 'email', 'company', 'service', 'message']) {
    const error = validation.errors[key];
    document.getElementById(`${key}-error`).textContent = error || '';
    document.getElementById(key).setAttribute('aria-invalid', String(Boolean(error)));
  }
  if (!validation.valid) {
    status.textContent = 'Controleer de gemarkeerde velden.';
    document.getElementById(Object.keys(validation.errors)[0]).focus();
    return;
  }
  currentText = formatRequest(validation.data);
  summary.textContent = currentText;
  result.hidden = false;
  status.textContent = 'Samenvatting klaar. Er is niets verzonden.';
  document.querySelector('#result-title').focus();
});

document.querySelector('#download').addEventListener('click', () => {
  if (!currentText) return;
  const url = URL.createObjectURL(new Blob([currentText], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'offerteaanvraag.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
