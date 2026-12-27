const scheduleUrl = 'quotes.csv?v=20261227_03';
const savedKey = 'daily-spark-saved-v2';
const quoteText = document.getElementById('quote-text');
const quoteCategory = document.getElementById('quote-category');
const saveButton = document.getElementById('save-quote');
const shareButton = document.getElementById('share-quote');
const savedList = document.getElementById('saved-list');
const savedToggle = document.getElementById('saved-toggle');
const status = document.getElementById('status');
const quoteDate = document.getElementById('quote-date');
const quotes = new Map();
let activeQuote = null;
let savedQuotes = new Set();
let displayedDay = '';
let statusTimer;

function dateKey(date) {
  return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n') {
      row.push(field.replace(/\r$/, ''));
      if (row.some(value => value.trim() !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error('The quote schedule contains an unfinished CSV field.');
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ''));
    if (row.some(value => value.trim() !== '')) rows.push(row);
  }
  return rows;
}

async function loadQuoteSchedule() {
  const response = await fetch(scheduleUrl);
  if (!response.ok) throw new Error(`Quote schedule request failed (${response.status}).`);

  const rows = parseCsv((await response.text()).replace(/^\uFEFF/, ''));
  const headers = rows.shift();
  const expectedHeaders = ['month', 'day', 'category', 'quote'];
  if (!headers || headers.some((header, index) => header.trim() !== expectedHeaders[index]) || headers.length !== expectedHeaders.length) {
    throw new Error('The quote schedule has unexpected columns.');
  }
  if (rows.length !== 366) throw new Error(`Expected 366 quote dates; found ${rows.length}.`);

  rows.forEach((row, index) => {
    if (row.length !== expectedHeaders.length) throw new Error(`Quote schedule row ${index + 2} has the wrong number of columns.`);
    const month = Number(row[0]);
    const day = Number(row[1]);
    const date = new Date(Date.UTC(2024, month - 1, day));
    const category = row[2].trim();
    const text = row[3].trim();
    const key = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    if (!Number.isInteger(month) || !Number.isInteger(day) ||
        date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day ||
        !category || !text || quotes.has(key)) {
      throw new Error(`Quote schedule row ${index + 2} is invalid or duplicates a date.`);
    }
    quotes.set(key, { id: key, month, day, category, text });
  });

  for (let offset = 0; offset < 366; offset += 1) {
    const date = new Date(Date.UTC(2024, 0, offset + 1));
    const key = `${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
    if (!quotes.has(key)) throw new Error(`The quote schedule is missing ${key}.`);
  }
}

function showStatus(message) {
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 3200);
}

function loadSaved() {
  try {
    const stored = JSON.parse(localStorage.getItem(savedKey) || '[]');
    if (!Array.isArray(stored)) throw new TypeError('Saved data is not a list.');
    return new Set(stored.filter(id => quotes.has(id)));
  } catch (error) {
    console.error('Could not load Daily Spark favorites:', error);
    showStatus('Saved thoughts could not be loaded in this browser.');
    return new Set();
  }
}

function persistSaved(nextSaved) {
  try {
    localStorage.setItem(savedKey, JSON.stringify([...nextSaved]));
    savedQuotes = nextSaved;
    renderSaved();
    return true;
  } catch (error) {
    console.error('Could not save Daily Spark favorites:', error);
    showStatus('Could not save your thoughts. Check your browser storage settings.');
    return false;
  }
}

function renderQuote() {
  quoteText.textContent = activeQuote.text;
  quoteCategory.textContent = activeQuote.category;
  saveButton.setAttribute('aria-pressed', String(savedQuotes.has(activeQuote.id)));
  saveButton.textContent = savedQuotes.has(activeQuote.id) ? '♥ Saved' : '♡ Save';
}

function renderSaved() {
  const saved = [...quotes.values()].filter(quote => savedQuotes.has(quote.id));
  document.getElementById('saved-title').textContent = `♡ Saved thoughts (${saved.length})`;
  savedList.replaceChildren();

  if (saved.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-saved';
    empty.textContent = 'Save a quote you want to keep close.';
    savedList.appendChild(empty);
    return;
  }

  saved.forEach(quote => {
    const card = document.createElement('article');
    card.className = 'saved-card';
    const text = document.createElement('p');
    text.textContent = quote.text;
    const remove = document.createElement('button');
    remove.className = 'remove-saved';
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove saved quote: ${quote.text}`);
    remove.addEventListener('click', () => {
      const nextSaved = new Set(savedQuotes);
      nextSaved.delete(quote.id);
      if (persistSaved(nextSaved) && activeQuote.id === quote.id) renderQuote();
    });
    card.append(text, remove);
    savedList.appendChild(card);
  });
}

function copyText(text) {
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand('copy');
  input.remove();
  return copied;
}

async function shareQuote() {
  const shareData = {
    title: 'Daily Spark by PlayMixGames',
    text: `“${activeQuote.text}” — Daily Spark by PlayMixGames`,
    url: window.location.href
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error.name !== 'AbortError') showStatus('Could not share this thought.');
    }
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
    } else if (!copyText(`${shareData.text} ${shareData.url}`)) {
      throw new Error('Clipboard copy was not available.');
    }
    showStatus('Thought copied — share it with someone.');
  } catch (error) {
    console.error('Could not share Daily Spark quote:', error);
    showStatus('Sharing is not available in this browser.');
  }
}

function updateForToday() {
  const now = new Date();
  const todayKey = dateKey(now);
  if (todayKey === displayedDay) return;

  const quote = quotes.get(todayKey);
  if (!quote) {
    showStatus('There is no scheduled quote for today. Please check the quote schedule.');
    return;
  }
  displayedDay = todayKey;
  activeQuote = quote;
  quoteDate.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  }).format(now);
  renderQuote();
}

saveButton.addEventListener('click', () => {
  if (!activeQuote) return;
  const nextSaved = new Set(savedQuotes);
  if (nextSaved.has(activeQuote.id)) nextSaved.delete(activeQuote.id);
  else nextSaved.add(activeQuote.id);
  if (persistSaved(nextSaved)) {
    renderQuote();
    showStatus(nextSaved.has(activeQuote.id) ? 'Saved for this date.' : 'Removed from saved thoughts.');
  }
});

shareButton.addEventListener('click', () => {
  if (activeQuote) shareQuote();
});

savedToggle.addEventListener('click', () => {
  const isOpen = savedToggle.getAttribute('aria-expanded') === 'true';
  savedToggle.setAttribute('aria-expanded', String(!isOpen));
  savedList.hidden = isOpen;
});

async function initialize() {
  saveButton.disabled = true;
  shareButton.disabled = true;
  try {
    await loadQuoteSchedule();
    savedQuotes = loadSaved();
    saveButton.disabled = false;
    shareButton.disabled = false;
    updateForToday();
    renderSaved();
    window.setInterval(updateForToday, 60000);
  } catch (error) {
    console.error('Could not load the Daily Spark quote schedule:', error);
    quoteText.textContent = 'Today’s thought is temporarily unavailable.';
    showStatus('The quote schedule could not be loaded. Please reload and try again.');
  }
}

initialize();
