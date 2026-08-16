// Field `header` arrays describe the literal sheet header path, e.g.
// ['Headache', 'AM'] for a grouped column, or ['Other Notes'] for an
// ungrouped one. These get joined into the exact same "Group|Sub" key
// the Apps Script backend computes from the sheet's own header rows —
// see apps-script/Code.gs. If you edit a header in the sheet, update it
// here too (and confirm against the real sheet before relying on this).
const PEOPLE = {
  me: {
    label: 'Me',
    groups: [
      { title: null, fields: [
        { id: 'stressTriggers', header: ['Stress Triggers'], type: 'textarea', label: 'Stress Triggers' },
        { id: 'despairLevel', header: ['Despair Level'], type: 'scale', label: 'Despair Level' },
        { id: 'sleepScore', header: ['Sleep Score'], type: 'scale', label: 'Sleep Score' },
      ] },
      { title: 'Triggers', fields: [
        { id: 'triggerCaffeine', header: ['Triggers', 'Caffeine'], type: 'bool', label: 'Caffeine' },
        { id: 'triggerAlcohol', header: ['Triggers', 'Alcohol'], type: 'bool', label: 'Alcohol' },
        { id: 'triggerDehydration', header: ['Triggers', 'Dehydration'], type: 'bool', label: 'Dehydration' },
        { id: 'triggerOther', header: ['Triggers', 'Other'], type: 'text', label: 'Other' },
      ] },
      { title: 'Medication', fields: [
        { id: 'medBupropion', header: ['Medication', 'Bupropion'], type: 'bool', label: 'Bupropion' },
        { id: 'medMirtazapine', header: ['Medication', 'Mirtazapine'], type: 'bool', label: 'Mirtazapine' },
        { id: 'medPropranolol', header: ['Medication', 'Propranolol'], type: 'bool', label: 'Propranolol' },
      ] },
      { title: 'Migraine Time', fields: [
        { id: 'migraineOvernight', header: ['Migraine Time', 'Overnight'], type: 'bool', label: 'Overnight' },
        { id: 'migraineAM', header: ['Migraine Time', 'AM'], type: 'bool', label: 'AM' },
        { id: 'migrainePM', header: ['Migraine Time', 'PM'], type: 'bool', label: 'PM' },
      ] },
      { title: 'Medication (rescue)', fields: [
        { id: 'rescueOvernight', header: ['Medication', 'Overnight'], type: 'bool', label: 'Overnight' },
        { id: 'rescueAM', header: ['Medication', 'AM'], type: 'bool', label: 'AM' },
        { id: 'rescuePM', header: ['Medication', 'PM'], type: 'bool', label: 'PM' },
      ] },
      { title: 'Feet Stress/Pain', fields: [
        { id: 'feetActivity', header: ['Feet Stress/Pain', 'Activity'], type: 'text', label: 'Activity' },
        { id: 'feetL', header: ['Feet Stress/Pain', 'L'], type: 'bool', label: 'L' },
        { id: 'feetR', header: ['Feet Stress/Pain', 'R'], type: 'bool', label: 'R' },
      ] },
    ],
  },
  daughter: {
    label: 'Daughter',
    groups: [
      { title: null, fields: [
        { id: 'schoolResults', header: ['School Results'], type: 'text', label: 'School Results' },
        { id: 'otherTrials', header: ['Other Trials'], type: 'text', label: 'Other Trials' },
        { id: 'anxietySpikeReason', header: ['Anxiety Spike Reason'], type: 'textarea', label: 'Anxiety Spike Reason' },
        { id: 'anxiety', header: ['Anxiety'], type: 'scale', label: 'Anxiety' },
        { id: 'moodHappiness', header: ['Mood/Happiness'], type: 'scale', label: 'Mood/Happiness' },
        { id: 'priorSleep', header: ['Prior Sleep'], type: 'number', label: 'Prior Sleep (hours)' },
      ] },
      { title: 'Medication', fields: [
        { id: 'caffeine', header: ['Medication', 'Caffeine'], type: 'bool', label: 'Caffeine' },
        { id: 'bupropion', header: ['Medication', 'Bupropion'], type: 'bool', label: 'Bupropion' },
        { id: 'fluoxetine', header: ['Medication', 'Fluoxetine'], type: 'bool', label: 'Fluoxetine' },
        { id: 'metformin', header: ['Medication', 'Metformin'], type: 'bool', label: 'Metformin' },
      ] },
      { title: 'Headache', fields: [
        { id: 'headacheAM', header: ['Headache', 'AM'], type: 'bool', label: 'AM' },
        { id: 'headacheMidday', header: ['Headache', 'Midday'], type: 'bool', label: 'Midday' },
        { id: 'headacheLate', header: ['Headache', 'Late'], type: 'bool', label: 'Late' },
      ] },
      { title: 'Stomachache', fields: [
        { id: 'stomachAM', header: ['Stomachache', 'AM'], type: 'bool', label: 'AM' },
        { id: 'stomachMidday', header: ['Stomachache', 'Midday'], type: 'bool', label: 'Midday' },
        { id: 'stomachLate', header: ['Stomachache', 'Late'], type: 'bool', label: 'Late' },
      ] },
      { title: 'Uterine', fields: [
        { id: 'uterineL', header: ['Uterine', 'L'], type: 'bool', label: 'L' },
        { id: 'uterineR', header: ['Uterine', 'R'], type: 'bool', label: 'R' },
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

function renderField(field) {
  const row = document.createElement('label');
  row.className = `field field-${field.type}`;
  row.dataset.fieldId = field.id;

  const labelText = document.createElement('span');
  labelText.className = 'field-label';
  labelText.textContent = field.label;
  row.appendChild(labelText);

  let input;
  if (field.type === 'bool') {
    input = document.createElement('input');
    input.type = 'checkbox';
    row.classList.add('toggle');
  } else if (field.type === 'textarea') {
    input = document.createElement('textarea');
    input.rows = 2;
  } else if (field.type === 'number') {
    input = document.createElement('input');
    input.type = 'number';
    input.step = '0.5';
    input.min = '0';
    input.max = '24';
  } else if (field.type === 'scale') {
    input = document.createElement('select');
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = '—';
    input.appendChild(blank);
    for (let i = 1; i <= 5; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = String(i);
      input.appendChild(opt);
    }
  } else {
    input = document.createElement('input');
    input.type = 'text';
  }
  input.id = `field-${field.id}`;
  input.dataset.fieldId = field.id;
  row.appendChild(input);
  return row;
}

function resetForm(personKey) {
  const person = PEOPLE[personKey];
  for (const group of person.groups) {
    for (const field of group.fields) {
      const input = document.getElementById(`field-${field.id}`);
      if (!input) continue;
      if (field.type === 'bool') input.checked = false;
      else input.value = '';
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
      if (field.type === 'bool') {
        input.checked = raw === true || raw === 'TRUE' || raw === 'true';
      } else {
        input.value = raw;
      }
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
      data[key] = field.type === 'bool' ? input.checked : input.value;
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
  renderPersonTabs();
  renderForm(currentPerson);

  els.dateInput.addEventListener('change', loadEntry);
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
