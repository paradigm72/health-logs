// Display names (`label` below) are placeholders, overwritten at load time
// from each spreadsheet's own title — see loadPersonLabels(). Conditions
// are still static and public (this repo has no private-hosting path on a
// free GitHub account). Paul's medication names are also obscured now
// (see the Medication group below) -- Eve's are not yet, if that's worth
// doing later too.
//
// Field `header` arrays describe the literal sheet header path, e.g.
// ['Headache', 'AM'] for a grouped column, or ['Other Notes'] for an
// ungrouped one. These get joined into the exact same "Group|Sub" key
// the Apps Script backend computes from the sheet's own header rows —
// see apps-script/Code.gs. If you edit a header in the sheet, update it
// here too (and confirm against the real sheet before relying on this).
// Field types:
//   text / textarea — free text
//   number           — free numeric entry, `min`/`max`/`step` optional; `presets`
//                       adds quick-set buttons that fill in the number field
//   buttons          — single-select row of tap targets from `options`;
//                       `colorScale: true` colors numeric options green->red
const PEOPLE = {
  me: {
    label: 'Me',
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
      // Names deliberately generic (#1-#4), not the real drug names --
      // the sheet's own column headers under "Medication" must read
      // "#1".."#4" too (exact-text match), so nothing more specific than
      // a number ever appears in this public file. Dose presets are the
      // only cue for which is which.
      { title: 'Medication', fields: [
        { id: 'med1', header: ['Medication', '#1'], type: 'number', presets: [150], label: '#1 (dose)' },
        { id: 'med2', header: ['Medication', '#2'], type: 'number', presets: [12.5, 25, 37.5, 50], label: '#2 (dose)' },
        { id: 'med3', header: ['Medication', '#3'], type: 'number', presets: [0, 7.5, 15], label: '#3 (dose)' },
        { id: 'med4', header: ['Medication', '#4'], type: 'number', presets: [60], label: '#4 (dose)' },
      ] },
      { title: 'Migraine Severity', fields: [
        { id: 'migraineOvernight', header: ['Migraine Severity', 'Overnight'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'Overnight' },
        { id: 'migraineAM', header: ['Migraine Severity', 'AM'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'AM' },
        { id: 'migrainePM', header: ['Migraine Severity', 'PM'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'PM' },
      ] },
      // Each time slot allows multiple meds taken then (e.g. Immitrex +
      // Tylenol), stored as a comma-joined list in that one sheet cell.
      { title: 'Medication (rescue)', fields: [
        { id: 'rescueOvernight', header: ['Medication', 'Overnight'], type: 'buttons', options: ['Immitrex', 'Tylenol', 'Ibuprofen'], multiSelect: true, label: 'Overnight' },
        { id: 'rescueAM', header: ['Medication', 'AM'], type: 'buttons', options: ['Immitrex', 'Tylenol', 'Ibuprofen'], multiSelect: true, label: 'AM' },
        { id: 'rescuePM', header: ['Medication', 'PM'], type: 'buttons', options: ['Immitrex', 'Tylenol', 'Ibuprofen'], multiSelect: true, label: 'PM' },
      ] },
      { title: 'Feet Stress/Pain', fields: [
        { id: 'feetActivity', header: ['Feet Stress/Pain', 'Activity'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Activity' },
        { id: 'feetL', header: ['Feet Stress/Pain', 'L'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'L' },
        { id: 'feetR', header: ['Feet Stress/Pain', 'R'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'R' },
      ] },
    ],
  },
  daughter: {
    label: 'Daughter',
    groups: [
      { title: null, fields: [
        { id: 'schoolResults', header: ['School Results'], type: 'buttons', options: ['Attended', 'Partial', 'Missed', 'N/A'], label: 'School Results' },
        { id: 'otherTrials', header: ['Other Trials'], type: 'text', label: 'Other Trials' },
        { id: 'anxietySpikeReason', header: ['Anxiety Spike Reason'], type: 'textarea', label: 'Anxiety Spike Reason' },
        { id: 'anxiety', header: ['Anxiety'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, label: 'Anxiety' },
        { id: 'moodHappiness', header: ['Mood/ Happiness'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], colorScale: true, colorScaleReverse: true, label: 'Mood/Happiness' },
        { id: 'priorSleep', header: ['Prior Sleep'], type: 'number', min: 1, max: 100, step: 1, label: 'Prior Sleep' },
        // NOT YET a real column in the sheet -- add "Starting Body Battery"
        // and "Ending Body Battery" as headers there (either header row,
        // same as Despair Level etc.) or entries here will be silently
        // dropped on save (Code.gs skips unknown header keys).
        { id: 'bodyBatteryStart', header: ['Starting Body Battery'], type: 'number', min: 0, max: 100, step: 1, label: 'Starting Body Battery' },
        { id: 'bodyBatteryEnd', header: ['Ending Body Battery'], type: 'number', min: 0, max: 100, step: 1, label: 'Ending Body Battery' },
      ] },
      { title: 'Medication', fields: [
        { id: 'caffeine', header: ['Medication', 'Caffeine'], type: 'number', label: 'Caffeine (dose)' },
        { id: 'bupropion', header: ['Medication', 'Bupropion'], type: 'number', presets: [150], label: 'Bupropion (dose)' },
        { id: 'fluoxetine', header: ['Medication', 'Fluoxetine'], type: 'number', presets: [30], label: 'Fluoxetine (dose)' },
        { id: 'metformin', header: ['Medication', 'Metformin'], type: 'number', presets: [1000], label: 'Metformin (dose)' },
      ] },
      { title: 'Headache', fields: [
        { id: 'headacheAM', header: ['Headache', 'AM'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'AM' },
        { id: 'headacheMidday', header: ['Headache', 'Midday'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Midday' },
        { id: 'headacheLate', header: ['Headache', 'Late'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Late' },
      ] },
      { title: 'Stomachache', fields: [
        { id: 'stomachAM', header: ['Stomachache', 'AM'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'AM' },
        { id: 'stomachMidday', header: ['Stomachache', 'Midday'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Midday' },
        { id: 'stomachLate', header: ['Stomachache', 'Late'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Late' },
      ] },
      { title: 'Uterine', fields: [
        { id: 'uterineL', header: ['Uterine', 'L'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'L' },
        { id: 'uterineR', header: ['Uterine', 'R'], type: 'buttons', options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'R' },
      ] },
      { title: null, fields: [
        { id: 'otherNotes', header: ['Other Notes'], type: 'textarea', label: 'Other Notes' },
      ] },
    ],
  },
};

const TOKEN_KEY = 'healthLogToken';
const PERSON_KEY = 'healthLogLastPerson';
const PERSON_LABELS_CACHE_KEY = 'healthLogPersonLabels';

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
  loadingBar: document.getElementById('loadingBar'),
};

let currentPerson = localStorage.getItem(PERSON_KEY) || 'me';

function headerKey(headerArr) {
  return headerArr.map((s) => s.trim()).join('|');
}

// Blocks every tap/keystroke while a request is in flight, so a load that
// resolves after the user has already started typing can never clobber
// what they entered -- simpler and more robust than trying to detect
// "has this field been touched since the load started".
function setFormInteractive(enabled) {
  els.formContainer.querySelectorAll('input, textarea, button').forEach((el) => {
    el.disabled = !enabled;
  });
  els.saveBtn.disabled = !enabled;
  els.dateInput.disabled = !enabled;
  els.personTabs.querySelectorAll('button').forEach((b) => {
    b.disabled = !enabled;
  });
}

// Counter, not a flag, so overlapping requests (e.g. person labels loading
// alongside today's entry) don't have one finishing early and hiding the
// bar/re-enabling the form out from under another still in flight.
let activeRequests = 0;
function beginLoading() {
  activeRequests++;
  els.loadingBar.hidden = false;
  setFormInteractive(false);
}
function endLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  if (activeRequests === 0) {
    els.loadingBar.hidden = true;
    setFormInteractive(true);
  }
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

function applyPersonLabels(labels) {
  for (const key in labels) {
    if (PEOPLE[key]) PEOPLE[key].label = labels[key];
  }
  renderPersonTabs();
}

// Real names live only in each spreadsheet's own title, fetched here
// instead of being hardcoded in this public file. Cached for an instant
// first render, then refreshed from the backend in the background.
async function loadPersonLabels() {
  const cached = localStorage.getItem(PERSON_LABELS_CACHE_KEY);
  if (cached) {
    try {
      applyPersonLabels(JSON.parse(cached));
    } catch {
      // ignore malformed cache
    }
  }

  const token = getToken();
  if (!token) return;
  beginLoading();
  try {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set('action', 'people');
    url.searchParams.set('token', token);
    const res = await fetch(url.toString());
    const result = await res.json();
    if (!res.ok || result.error || !result.people) return; // keep cached/default labels
    localStorage.setItem(PERSON_LABELS_CACHE_KEY, JSON.stringify(result.people));
    applyPersonLabels(result.people);
  } catch {
    // Non-fatal — cached or generic labels are still usable.
  } finally {
    endLoading();
  }
}

const GROUP_TINT_COUNT = 8;

function renderForm(personKey) {
  const person = PEOPLE[personKey];
  els.formContainer.innerHTML = '';
  person.groups.forEach((group, index) => {
    const wrapper = document.createElement(group.title ? 'details' : 'div');
    wrapper.className = `group group-tint-${index % GROUP_TINT_COUNT}`;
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
  });
  bbSparkUpdate = renderBodyBatterySparkline();
}

// Set by renderBodyBatterySparkline() whenever the Body Battery fields
// exist in the current form (Eve's only); null otherwise. resetForm/
// populateForm call this after programmatically changing those inputs'
// values, since that doesn't fire an 'input' event on its own.
let bbSparkUpdate = null;

// A tiny two-point line between the day's starting and ending Body
// Battery, colored by whether it rose or fell. Not a generic field type --
// just a small widget inserted after the two number inputs it reads from.
function renderBodyBatterySparkline() {
  const startInput = document.getElementById('field-bodyBatteryStart');
  const endInput = document.getElementById('field-bodyBatteryEnd');
  if (!startInput || !endInput) return null;

  const wrapper = document.createElement('div');
  wrapper.className = 'field body-battery-spark';
  wrapper.innerHTML = `
    <span class="field-label">Trend</span>
    <svg viewBox="0 0 60 24" width="60" height="24" aria-hidden="true">
      <line class="bb-line" x1="4" y1="12" x2="56" y2="12" stroke-width="2.5" stroke-linecap="round" fill="none" />
      <circle class="bb-dot-start" cx="4" cy="12" r="2.5" />
      <circle class="bb-dot-end" cx="56" cy="12" r="2.5" />
    </svg>
  `;
  endInput.closest('.field').after(wrapper);

  const line = wrapper.querySelector('.bb-line');
  const startDot = wrapper.querySelector('.bb-dot-start');
  const endDot = wrapper.querySelector('.bb-dot-end');
  const yFor = (v) => 22 - (Math.max(0, Math.min(100, v)) / 100) * 20; // 0-100 -> y 22..2

  const update = () => {
    const s = parseFloat(startInput.value);
    const e = parseFloat(endInput.value);
    if (isNaN(s) || isNaN(e)) {
      line.setAttribute('y1', 12);
      line.setAttribute('y2', 12);
      startDot.setAttribute('cy', 12);
      endDot.setAttribute('cy', 12);
      line.style.stroke = startDot.style.fill = endDot.style.fill = 'var(--muted)';
      return;
    }
    const y1 = yFor(s);
    const y2 = yFor(e);
    line.setAttribute('y1', y1.toFixed(1));
    line.setAttribute('y2', y2.toFixed(1));
    startDot.setAttribute('cy', y1.toFixed(1));
    endDot.setAttribute('cy', y2.toFixed(1));
    const color = e > s ? 'var(--success)' : e < s ? 'var(--error)' : 'var(--muted)';
    line.style.stroke = startDot.style.fill = endDot.style.fill = color;
  };

  startInput.addEventListener('input', update);
  endInput.addEventListener('input', update);
  update();
  return update;
}

// Green -> red for at-a-glance scanning: green at `min`/red at `max` by
// default (severity scores, where higher is worse), or reversed (green at
// `max`/red at `min`) for scores where higher is better, e.g. mood. Kept
// pale (low saturation, high lightness) so it reads as a faded tint, not a
// bold traffic light.
function scaleColor(value, min, max, reverse) {
  let t = max > min ? (value - min) / (max - min) : 0;
  if (reverse) t = 1 - t;
  const hue = 120 - 120 * t;
  return `hsl(${hue}, 45%, 78%)`;
}

// A row of single-select tap targets sharing one value, kept in `valueEl`
// (the field's hidden input for `buttons` fields, or its number input when
// used as presets). Re-tapping the active option clears it.
// `multiSelect` stores selections as a comma-joined string in `valueEl`
// (still one sheet cell, e.g. "Tylenol, Ibuprofen") instead of clearing
// every other button when one is tapped.
function buildQuickButtons(fieldId, options, colorScale, valueEl, colorScaleReverse, multiSelect) {
  const group = document.createElement('div');
  group.className = 'quick-buttons';
  group.dataset.fieldId = fieldId;
  const numeric = options.every((o) => !isNaN(Number(o)));
  const min = numeric ? Math.min(...options.map(Number)) : 0;
  const max = numeric ? Math.max(...options.map(Number)) : 0;
  const buttons = [];
  options.forEach((optionValue) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-btn';
    btn.textContent = String(optionValue);
    btn.dataset.value = String(optionValue);
    if (colorScale && numeric) {
      btn.style.setProperty('--btn-color', scaleColor(Number(optionValue), min, max, colorScaleReverse));
      btn.classList.add('color-scale');
    }
    btn.addEventListener('click', () => {
      if (multiSelect) {
        btn.classList.toggle('active');
        valueEl.value = buttons.filter((b) => b.classList.contains('active')).map((b) => b.dataset.value).join(', ');
      } else {
        const turningOff = btn.classList.contains('active');
        valueEl.value = turningOff ? '' : String(optionValue);
        buttons.forEach((b) => b.classList.remove('active'));
        if (!turningOff) btn.classList.add('active');
      }
    });
    group.appendChild(btn);
    buttons.push(btn);
  });
  return group;
}

// Works for both single- and multi-select fields: a plain value like "8"
// splits into one token same as a comma-joined multi-select value would.
function syncQuickButtonsActive(fieldId, value) {
  const group = document.querySelector(`.quick-buttons[data-field-id="${fieldId}"]`);
  if (!group) return;
  const selected = String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  group.querySelectorAll('.quick-btn').forEach((b) => {
    b.classList.toggle('active', selected.includes(b.dataset.value));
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
    row.appendChild(buildQuickButtons(field.id, field.options, field.colorScale, hidden, field.colorScaleReverse, field.multiSelect));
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
  } else {
    input = document.createElement('input');
    input.type = 'text';
  }
  input.id = `field-${field.id}`;
  input.dataset.fieldId = field.id;
  row.appendChild(input);

  if (field.type === 'number' && field.presets?.length) {
    row.appendChild(buildQuickButtons(`${field.id}-presets`, field.presets, false, input));
    // Keep the preset row in sync with manual typing too, not just clicks —
    // populateForm/resetForm handle the loaded/cleared cases separately
    // since programmatic value changes don't fire 'input'.
    input.addEventListener('input', () => {
      syncQuickButtonsActive(`${field.id}-presets`, input.value);
    });
  }

  return row;
}

function isNumericField(field) {
  if (field.type === 'number') return true;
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
      if (field.type === 'number' && field.presets?.length) syncQuickButtonsActive(`${field.id}-presets`, '');
    }
  }
  bbSparkUpdate?.();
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
      if (field.type === 'number' && field.presets?.length) syncQuickButtonsActive(`${field.id}-presets`, raw);
    }
  }
  bbSparkUpdate?.();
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
  beginLoading();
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
  } finally {
    endLoading();
  }
}

async function saveEntry() {
  const token = getToken();
  if (!token) {
    showTokenPanel();
    return;
  }
  setStatus('Saving…');
  beginLoading();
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
    endLoading();
  }
}

function saveToken() {
  const value = els.tokenInput.value.trim();
  if (!value) return;
  localStorage.setItem(TOKEN_KEY, value);
  els.tokenInput.value = '';
  hideTokenPanel();
  loadPersonLabels();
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
    loadPersonLabels();
    loadEntry();
  } else {
    showTokenPanel();
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      // Don't wait on the browser's own (often lazy, especially for an
      // iOS home-screen app that's rarely fully reloaded) update schedule
      // -- actively check every time the app is opened or foregrounded.
      reg.update();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update();
      });
    }).catch(() => {});

    // skipWaiting()+clients.claim() in sw.js mean a found update takes
    // over almost immediately, but the page already loaded is still
    // running the old JS/DOM until it reloads. Do that once automatically
    // instead of leaving the user to notice nothing changed and force-quit.
    let reloadedForUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadedForUpdate) return;
      reloadedForUpdate = true;
      window.location.reload();
    });
  }
}

init();
