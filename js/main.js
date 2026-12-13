// Page flow: login screen -> Google popup -> read sheet -> show 3D scene.
import { CONFIG } from './config.js';
import { signIn, fetchSheetRows, signOut } from './google.js';
import { rowsToPeople } from './data.js';
import { createScene } from './scene.js?v=2';

const $ = (id) => document.getElementById(id);
const buttons = document.querySelectorAll('#menu button[data-layout]');
let view = null;
let token = null;

function showLayout(name) {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.layout === name)));
  view.transform(name);
}

$('sign-in').addEventListener('click', async () => {
  $('error').textContent = '';
  if (CONFIG.CLIENT_ID.startsWith('PASTE') || CONFIG.SHEET_ID.startsWith('PASTE')) {
    $('error').textContent = 'Add your Client ID and Sheet ID in js/config.js first.';
    return;
  }
  $('sign-in').disabled = true;
  try {
    token = await signIn(CONFIG.CLIENT_ID);
    const people = rowsToPeople(await fetchSheetRows(token, CONFIG.SHEET_ID, CONFIG.RANGE));
    if (!people.length) throw new Error('The sheet has no data rows.');
    $('login').hidden = true;
    $('app').hidden = false;
    view = createScene($('container'), people);
    showLayout('table');
  } catch (error) {
    $('error').textContent = error.message;
  } finally {
    $('sign-in').disabled = false;
  }
});

buttons.forEach((button) => button.addEventListener('click', () => showLayout(button.dataset.layout)));

$('sign-out').addEventListener('click', () => {
  signOut(token);
  token = null;
  view.destroy();
  view = null;
  $('app').hidden = true;
  $('login').hidden = false;
});
