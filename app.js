// Field `header` arrays describe the literal sheet header path, e.g.
// ['Headache', 'AM'] for a grouped column, or ['Other Notes'] for an
// ungrouped one. These get joined into the exact same "Group|Sub" key
// the Apps Script backend computes from the sheet's own header rows —
// see apps-script/Code.gs. If you edit a header in the sheet, update it
// here too (and confirm against the real sheet before relying on this).
// Field types:
//   text / textarea — free text
//   select           — dropdown from `options`
//   scale            — dropdown 1..`max` (default 5), for severity/intensity scores
//   number           — free numeric entry, `min`/`max`/`step` optional; `presets`
//                       adds quick-set buttons that fill in the number field
//   buttons          — single-select row of tap targets from `options`;
//                       `colorScale: true` colors numeric options green->red
const PEOPLE = {
  me: {
    label: 'Paul',
    groups: [
      { title: null, fields: [
        { id: 'stressTriggers', header: ['Stress Triggers'], type: 'textarea', label: 'Stress Triggers' },
        { id: 'despairLevel', header: ['Despair Level'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'Despair Level' },
        { id: 'sleepScore', header: ['Sleep Score'], type: 'number', min: 1, max: 100, step: 1, label: 'Sleep Score' },
      ] },
      { title: 'Triggers', fields: [
        { id: 'triggerCaffeine', header: ['Triggers', 'Caffeine'], type: 'number', min: 0, max: 600, step: 1, label: 'Caffeine' },
        { id: 'triggerAlcohol', header: ['Triggers', 'Alcohol'], type: 'buttons', options: [1, 2, 3, 4, 5], label: 'Alcohol' },
        { id: 'triggerDehydration', header: ['Triggers', 'Dehydration'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Dehydration' },
        { id: 'triggerOther', header: ['Triggers', 'Other'], type: 'text', label: 'Other' },
      ] },
      { title: 'Medication', fields: [
        { id: 'medBupropion', header: ['Medication', 'Bupropion'], type: 'number', presets: [150], label: 'Bupropion (dose)' },
        { id: 'medMirtazapine', header: ['Medication', 'Mirtazapine'], type: 'number', presets: [0, 7.5, 15], label: 'Mirtazapine (dose)' },
        { id: 'medPropranolol', header: ['Medication', 'Propranolol'], type: 'number', presets: [60], label: 'Propranolol (dose)' },
      ] },
      // Display label only — the `header` group ('Migraine Time') still has to
      // match the real sheet's row-1 text. Tell me if you rename that column
      // group in the sheet itself, so this can be kept in sync.
      { title: 'Migraine Severity', fields: [
        { id: 'migraineOvernight', header: ['Migraine Time', 'Overnight'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'Overnight' },
        { id: 'migraineAM', header: ['Migraine Time', 'AM'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'AM' },
        { id: 'migrainePM', header: ['Migraine Time', 'PM'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'PM' },
      ] },
      // Assumption: each time slot picks which rescue med was taken then
      // (not a separate dose amount) — flag if you meant one combined
      // Imitrex/Tylenol/Ibuprofen picker for the whole day instead.
      { title: 'Medication (rescue)', fields: [
        { id: 'rescueOvernight', header: ['Medication', 'Overnight'], type: 'buttons', options: ['Imitrex', 'Tylenol', 'Ibuprofen'], label: 'Overnight' },
        { id: 'rescueAM', header: ['Medication', 'AM'], type: 'buttons', options: ['Imitrex', 'Tylenol', 'Ibuprofen'], label: 'AM' },
        { id: 'rescuePM', header: ['Medication', 'PM'], type: 'buttons', options: ['Imitrex', 'Tylenol', 'Ibuprofen'], label: 'PM' },
      ] },
      { title: 'Feet Stress/Pain', fields: [
        { id: 'feetActivity', header: ['Feet Stress/Pain', 'Activity'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Activity' },
        { id: 'feetL', header: ['Feet Stress/Pain', 'L'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'L' },
        { id: 'feetR', header: ['Feet Stress/Pain', 'R'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'R' },
      ] },
    ],
  },
  daughter: {
    label: 'Eve',
    groups: [
      { title: null, fields: [
        { id: 'schoolResults', header: ['School Results'], type: 'select', options: ['Attended', 'Partial', 'Missed', 'N/A'], label: 'School Results' },
        { id: 'otherTrials', header: ['Other Trials'], type: 'text', label: 'Other Trials' },
        { id: 'anxietySpikeReason', header: ['Anxiety Spike Reason'], type: 'textarea', label: 'Anxiety Spike Reason' },
        { id: 'anxiety', header: ['Anxiety'], type: 'scale', max: 5, label: 'Anxiety' },
        { id: 'moodHappiness', header: ['Mood/Happiness'], type: 'scale', max: 5, label: 'Mood/Happiness' },
        { id: 'priorSleep', header: ['Prior Sleep'], type: 'number', min: 0, max: 24, step: 0.5, label: 'Prior Sleep (hours)' },
      ] },
      { title: 'Medication', fields: [
        { id: 'caffeine', header: ['Medication', 'Caffeine'], type: 'number', label: 'Caffeine (dose)' },
        { id: 'bupropion', header: ['Medication', 'Bupropion'], type: 'number', label: 'Bupropion (dose)' },
        { id: 'fluoxetine', header: ['Medication', 'Fluoxetine'], type: 'number', label: 'Fluoxetine (dose)' },
        { id: 'metformin', header: ['Medication', 'Metformin'], type: 'number', label: 'Metformin (dose)' },
      ] },
      { title: 'Headache', fields: [
        { id: 'headacheAM', header: ['Headache', 'AM'], type: 'scale', max: 10, label: 'AM' },
        { id: 'headacheMidday', header: ['Headache', 'Midday'], type: 'scale', max: 10, label: 'Midday' },
        { id: 'headacheLate', header: ['Headache', 'Late'], type: 'scale', max: 10, label: 'Late' },
      ] },
      { title: 'Stomachache', fields: [
        { id: 'stomachAM', header: ['Stomachache', 'AM'], type: 'scale', max: 10, label: 'AM' },
        { id: 'stomachMidday', header: ['Stomachache', 'Midday'], type: 'scale', max: 10, label: 'Midday' },
        { id: 'stomachLate', header: ['Stomachache', 'Late'], type: 'scale', max: 10, label: 'Late' },
      ] },
      { title: 'Uterine', fields: [
        { id: 'uterineL', header: ['Uterine', 'L'], type: 'scale', max: 10, label: 'L' },
        { id: 'uterineR', header: ['Uterine', 'R'], type: 'scale', max: 10, label: 'R' },
      ] },
      { title: null, fields: [
        { id: 'otherNotes', header: ['Other Notes'], type: 'textarea', label: 'Other Notes' },
      ] },
    ],
  },
};

const TOKEN_KEY = 'healthLogToken';
const PERSON_KEY = 'healthLogLastPerson';

const els = {
  personTabs: document.getElementById('personTabs'),
  dateInput: document.getElementById('dateInput'),
  formContainer: document.getElementById('formContainer'),
  status: document.getElementById('status'),
  saveBtn: document.getElementById('saveBtn'),
  tokenPanel: document.getElementById('tokenPanel'),
  tokenInput: document.getElementById('tokenInput'),
  tokenSaveBtn: document.getElementById('tokenSaveBtn'),
  dayOfWeek: document.getElementById('dayOfWeek'),
};

let currentPerson = localStorage.getItem(PERSON_KEY) || 'me';

function headerKey(headerArr) {
  return headerArr.map((s) => s.trim()).join('|');
}

function getToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? token.trim() : '';
}

function hasToken() {
  return !!getToken();
}

function showTokenPanel() {
  els.tokenPanel.hidden = false;
}

function hideTokenPanel() {
  els.tokenPanel.hidden = true;
}

function todayStr() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Parsed as local time (not UTC) so the weekday shown always matches the
// calendar date selected, regardless of the device's timezone offset.
function localDateFromStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function updateDayOfWeek() {
  const d = localDateFromStr(els.dateInput.value);
  els.dayOfWeek.textContent = d.toLocaleDateString(undefined, { weekday: 'long' });
}

function renderPersonTabs() {
  els.personTabs.innerHTML = '';
  for (const key of Object.keys(PEOPLE)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = PEOPLE[key].label;
    btn.className = 'tab' + (key === currentPerson ? ' active' : '');
    btn.addEventListener('click', () => {
      if (currentPerson === key) return;
      currentPerson = key;
      localStorage.setItem(PERSON_KEY, key);
      renderPersonTabs();
      renderForm(currentPerson);
      loadEntry();
    });
    els.personTabs.appendChild(btn);
  }
}

function renderForm(personKey) {
  const person = PEOPLE[personKey];
  els.formContainer.innerHTML = '';
  for (const group of person.groups) {
    const wrapper = document.createElement(group.title ? 'details' : 'div');
    wrapper.className = 'group';
    if (group.title) {
      wrapper.open = true;
      const summary = document.createElement('summary');
      summary.textContent = group.title;
      wrapper.appendChild(summary);
    }
    const grid = document.createElement('div');
    grid.className = 'field-grid';
    for (const field of group.fields) {
      grid.appendChild(renderField(field));
    }
    wrapper.appendChild(grid);
    els.formContainer.appendChild(wrapper);
  }
}

// Green (min) -> red (max) for at-a-glance severity scanning.
function scaleColor(value, min, max) {
  const t = max > min ? (value - min) / (max - min) : 0;
  const hue = 120 - 120 * t;
  return `hsl(${hue}, 65%, 42%)`;
}

// A row of single-select tap targets sharing one value, kept in `valueEl`
// (the field's hidden input for `buttons` fields, or its number input when
// used as presets). Re-tapping the active option clears it.
function buildQuickButtons(fieldId, options, colorScale, valueEl) {
  const group = document.createElement('div');
  group.className = 'quick-buttons';
  group.dataset.fieldId = fieldId;
  const numeric = options.every((o) => !isNaN(Number(o)));
  const min = numeric ? Math.min(...options.map(Number)) : 0;
  const max = numeric ? Math.max(...options.map(Number)) : 0;
  options.forEach((optionValue) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-btn';
    btn.textContent = String(optionValue);
    btn.dataset.value = String(optionValue);
    if (colorScale && numeric) {
      btn.style.setProperty('--btn-color', scaleColor(Number(optionValue), min, max));
      btn.classList.add('color-scale');
    }
    btn.addEventListener('click', () => {
      const turningOff = btn.classList.contains('active');
      valueEl.value = turningOff ? '' : String(optionValue);
      group.querySelectorAll('.quick-btn').forEach((b) => b.classList.remove('active'));
      if (!turningOff) btn.classList.add('active');
    });
    group.appendChild(btn);
  });
  return group;
}

function syncQuickButtonsActive(fieldId, value) {
  const group = document.querySelector(`.quick-buttons[data-field-id="${fieldId}"]`);
  if (!group) return;
  const strValue = String(value ?? '');
  group.querySelectorAll('.quick-btn').forEach((b) => {
    b.classList.toggle('active', strValue !== '' && b.dataset.value === strValue);
  });
}

function renderField(field) {
  const row = document.createElement('label');
  row.className = `field field-${field.type}`;
  row.dataset.fieldId = field.id;

  const labelText = document.createElement('span');
  labelText.className = 'field-label';
  labelText.textContent = field.label;
  row.appendChild(labelText);

  if (field.type === 'buttons') {
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.id = `field-${field.id}`;
    hidden.dataset.fieldId = field.id;
    row.appendChild(hidden);
    row.appendChild(buildQuickButtons(field.id, field.options, field.colorScale, hidden));
    return row;
  }

  let input;
  if (field.type === 'textarea') {
    input = document.createElement('textarea');
    input.rows = 2;
  } else if (field.type === 'number') {
    input = document.createElement('input');
    input.type = 'number';
    input.step = String(field.step ?? 1);
    input.min = String(field.min ?? 0);
    if (field.max !== undefined) input.max = String(field.max);
  } else if (field.type === 'scale') {
    input = document.createElement('select');
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = '—';
    input.appendChild(blank);
    for (let i = 1; i <= (field.max ?? 5); i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = String(i);
      input.appendChild(opt);
    }
  } else if (field.type === 'select') {
    input = document.createElement('select');
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = '—';
    input.appendChild(blank);
    for (const optionValue of field.options) {
      const opt = document.createElement('option');
      opt.value = optionValue;
      opt.textContent = optionValue;
      input.appendChild(opt);
    }
  } else {
    input = document.createElement('input');
    input.type = 'text';
  }
  input.id = `field-${field.id}`;
  input.dataset.fieldId = field.id;
  row.appendChild(input);

  if (field.type === 'number' && field.presets?.length) {
    row.appendChild(buildQuickButtons(`${field.id}-presets`, field.presets, false, input));
  }

  return row;
}

function isNumericField(field) {
  if (field.type === 'number' || field.type === 'scale') return true;
  if (field.type === 'buttons') return field.options.every((o) => !isNaN(Number(o)));
  return false;
}

function resetForm(personKey) {
  const person = PEOPLE[personKey];
  for (const group of person.groups) {
    for (const field of group.fields) {
      const input = document.getElementById(`field-${field.id}`);
      if (input) input.value = '';
      if (field.type === 'buttons') syncQuickButtonsActive(field.id, '');
    }
  }
}

function populateForm(personKey, data) {
  resetForm(personKey);
  const person = PEOPLE[personKey];
  for (const group of person.groups) {
    for (const field of group.fields) {
      const input = document.getElementById(`field-${field.id}`);
      if (!input) continue;
      const raw = data[headerKey(field.header)];
      if (raw === undefined || raw === null || raw === '') continue;
      input.value = raw;
      if (field.type === 'buttons') syncQuickButtonsActive(field.id, raw);
    }
  }
}

function collectFormData(personKey) {
  const person = PEOPLE[personKey];
  const data = {};
  for (const group of person.groups) {
    for (const field of group.fields) {
      const input = document.getElementById(`field-${field.id}`);
      if (!input) continue;
      const key = headerKey(field.header);
      const raw = input.value;
      data[key] = isNumericField(field) && raw !== '' ? Number(raw) : raw;
    }
  }
  return data;
}

function setStatus(text, isError) {
  els.status.textContent = text;
  els.status.classList.toggle('error', !!isError);
}

async function loadEntry() {
  const token = getToken();
  if (!token) {
    showTokenPanel();
    return;
  }
  setStatus('Loading…');
  try {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set('person', currentPerson);
    url.searchParams.set('date', els.dateInput.value);
    url.searchParams.set('token', token);
    const res = await fetch(url.toString());
    const result = await res.json();
    if (!res.ok || result.error) throw new Error(result.error || `HTTP ${res.status}`);
    if (result.found) {
      populateForm(currentPerson, result.data);
      setStatus(`Loaded existing entry for ${els.dateInput.value}.`);
    } else {
      resetForm(currentPerson);
      setStatus(`No entry yet for ${els.dateInput.value} — ready to fill in.`);
    }
  } catch (err) {
    setStatus(`Couldn't load: ${err.message}`, true);
  }
}

async function saveEntry() {
  const token = getToken();
  if (!token) {
    showTokenPanel();
    return;
  }
  els.saveBtn.disabled = true;
  setStatus('Saving…');
  try {
    const payload = {
      person: currentPerson,
      date: els.dateInput.value,
      token,
      data: collectFormData(currentPerson),
    };
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok || result.error) throw new Error(result.error || `HTTP ${res.status}`);
    setStatus(`Saved (${result.action}) for ${els.dateInput.value}.`);
  } catch (err) {
    setStatus(`Couldn't save: ${err.message}`, true);
  } finally {
    els.saveBtn.disabled = false;
  }
}

function saveToken() {
  const value = els.tokenInput.value.trim();
  if (!value) return;
  localStorage.setItem(TOKEN_KEY, value);
  els.tokenInput.value = '';
  hideTokenPanel();
  loadEntry();
}

function init() {
  els.dateInput.value = todayStr();
  updateDayOfWeek();
  renderPersonTabs();
  renderForm(currentPerson);

  els.dateInput.addEventListener('change', () => {
    updateDayOfWeek();
    loadEntry();
  });
  els.saveBtn.addEventListener('click', saveEntry);
  els.tokenSaveBtn.addEventListener('click', saveToken);
  els.tokenInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveToken();
  });

  if (hasToken()) {
    loadEntry();
  } else {
    showTokenPanel();
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
