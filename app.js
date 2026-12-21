"use strict";

/* Конвертер валют (PWA): курсы с open.er-api.com, пересчёт через USD. */

const API_URL = "https://open.er-api.com/v6/latest/USD";
const FETCH_TIMEOUT_MS = 10000;
const MIN_BLOCKS = 3;
const MAX_BLOCKS = 10;
const DEFAULT_VISIBLE = 10;
const DEFAULT_CODES = ["USD", "EUR", "ILS", "RUB", "GBP", "UAH", "PLN", "CHF", "JPY", "CNY"];
const START_AMOUNT = 1;
const DECIMALS = 2;
const NAME_SEPARATOR = " — ";
// Цифры и пробелы, затем необязательный разделитель (точка или запятая) и дробная часть.
const INPUT_RE = /^[\d ]*[.,]?\d*$/;

/* Названия валют на русском. Если кода здесь нет, в списке показывается только код. */
const CURRENCY_NAMES = {
  "AED": "Дирхам ОАЭ",
  "AFN": "Афгани",
  "ALL": "Албанский лек",
  "AMD": "Армянский драм",
  "ANG": "Антильский гульден",
  "AOA": "Ангольская кванза",
  "ARS": "Аргентинское песо",
  "AUD": "Австралийский доллар",
  "AWG": "Арубанский флорин",
  "AZN": "Азербайджанский манат",
  "BAM": "Боснийская марка",
  "BBD": "Барбадосский доллар",
  "BDT": "Бангладешская така",
  "BGN": "Болгарский лев",
  "BHD": "Бахрейнский динар",
  "BIF": "Бурундийский франк",
  "BMD": "Бермудский доллар",
  "BND": "Брунейский доллар",
  "BOB": "Боливиано",
  "BRL": "Бразильский реал",
  "BSD": "Багамский доллар",
  "BTN": "Бутанский нгултрум",
  "BWP": "Ботсванская пула",
  "BYN": "Белорусский рубль",
  "BZD": "Белизский доллар",
  "CAD": "Канадский доллар",
  "CDF": "Конголезский франк",
  "CHF": "Швейцарский франк",
  "CLP": "Чилийское песо",
  "CNY": "Китайский юань",
  "COP": "Колумбийское песо",
  "CRC": "Коста-риканский колон",
  "CUP": "Кубинское песо",
  "CVE": "Эскудо Кабо-Верде",
  "CZK": "Чешская крона",
  "DJF": "Франк Джибути",
  "DKK": "Датская крона",
  "DOP": "Доминиканское песо",
  "DZD": "Алжирский динар",
  "EGP": "Египетский фунт",
  "ERN": "Эритрейская накфа",
  "ETB": "Эфиопский быр",
  "EUR": "Евро",
  "FJD": "Доллар Фиджи",
  "FKP": "Фолклендский фунт",
  "FOK": "Фарерская крона",
  "GBP": "Британский фунт",
  "GEL": "Грузинский лари",
  "GGP": "Фунт Гернси",
  "GHS": "Ганский седи",
  "GIP": "Гибралтарский фунт",
  "GMD": "Гамбийский даласи",
  "GNF": "Гвинейский франк",
  "GTQ": "Гватемальский кетсаль",
  "GYD": "Гайанский доллар",
  "HKD": "Гонконгский доллар",
  "HNL": "Гондурасская лемпира",
  "HRK": "Хорватская куна",
  "HTG": "Гаитянский гурд",
  "HUF": "Венгерский форинт",
  "IDR": "Индонезийская рупия",
  "ILS": "Израильский шекель",
  "IMP": "Фунт острова Мэн",
  "INR": "Индийская рупия",
  "IQD": "Иракский динар",
  "IRR": "Иранский риал",
  "ISK": "Исландская крона",
  "JEP": "Фунт Джерси",
  "JMD": "Ямайский доллар",
  "JOD": "Иорданский динар",
  "JPY": "Японская иена",
  "KES": "Кенийский шиллинг",
  "KGS": "Киргизский сом",
  "KHR": "Камбоджийский риель",
  "KID": "Доллар Кирибати",
  "KMF": "Коморский франк",
  "KRW": "Южнокорейская вона",
  "KWD": "Кувейтский динар",
  "KYD": "Доллар Каймановых о-вов",
  "KZT": "Казахстанский тенге",
  "LAK": "Лаосский кип",
  "LBP": "Ливанский фунт",
  "LKR": "Шри-ланкийская рупия",
  "LRD": "Либерийский доллар",
  "LSL": "Лесотский лоти",
  "LYD": "Ливийский динар",
  "MAD": "Марокканский дирхам",
  "MDL": "Молдавский лей",
  "MGA": "Малагасийский ариари",
  "MKD": "Македонский денар",
  "MMK": "Мьянманский кьят",
  "MNT": "Монгольский тугрик",
  "MOP": "Патака Макао",
  "MRU": "Мавританская угия",
  "MUR": "Маврикийская рупия",
  "MVR": "Мальдивская руфия",
  "MWK": "Малавийская квача",
  "MXN": "Мексиканское песо",
  "MYR": "Малайзийский ринггит",
  "MZN": "Мозамбикский метикал",
  "NAD": "Намибийский доллар",
  "NGN": "Нигерийская найра",
  "NIO": "Никарагуанская кордоба",
  "NOK": "Норвежская крона",
  "NPR": "Непальская рупия",
  "NZD": "Новозеландский доллар",
  "OMR": "Оманский риал",
  "PAB": "Панамский бальбоа",
  "PEN": "Перуанский соль",
  "PGK": "Кина Папуа-Новой Гвинеи",
  "PHP": "Филиппинское песо",
  "PKR": "Пакистанская рупия",
  "PLN": "Польский злотый",
  "PYG": "Парагвайский гуарани",
  "QAR": "Катарский риал",
  "RON": "Румынский лей",
  "RSD": "Сербский динар",
  "RUB": "Российский рубль",
  "RWF": "Франк Руанды",
  "SAR": "Саудовский риял",
  "SBD": "Доллар Соломоновых о-вов",
  "SCR": "Сейшельская рупия",
  "SDG": "Суданский фунт",
  "SEK": "Шведская крона",
  "SGD": "Сингапурский доллар",
  "SHP": "Фунт Св. Елены",
  "SLE": "Леоне Сьерра-Леоне",
  "SLL": "Леоне Сьерра-Леоне (старый)",
  "SOS": "Сомалийский шиллинг",
  "SRD": "Суринамский доллар",
  "SSP": "Южносуданский фунт",
  "STN": "Добра Сан-Томе и Принсипи",
  "SYP": "Сирийский фунт",
  "SZL": "Свазилендский лилангени",
  "THB": "Тайский бат",
  "TJS": "Таджикский сомони",
  "TMT": "Туркменский манат",
  "TND": "Тунисский динар",
  "TOP": "Тонганская паанга",
  "TRY": "Турецкая лира",
  "TTD": "Доллар Тринидада и Тобаго",
  "TVD": "Доллар Тувалу",
  "TWD": "Новый тайваньский доллар",
  "TZS": "Танзанийский шиллинг",
  "UAH": "Украинская гривна",
  "UGX": "Угандийский шиллинг",
  "USD": "Доллар США",
  "UYU": "Уругвайское песо",
  "UZS": "Узбекский сум",
  "VES": "Венесуэльский боливар",
  "VND": "Вьетнамский донг",
  "VUV": "Вануатский вату",
  "WST": "Самоанская тала",
  "XAF": "Франк КФА (BEAC)",
  "XCD": "Восточно-карибский доллар",
  "XDR": "СДР (МВФ)",
  "XOF": "Франк КФА (BCEAO)",
  "XPF": "Франк КФП",
  "YER": "Йеменский риал",
  "ZAR": "Южноафриканский рэнд",
  "ZMW": "Замбийская квача",
  "ZWL": "Зимбабвийский доллар"
};

/* ---------- чистые функции ---------- */

function displayName(code) {
  const name = CURRENCY_NAMES[code];
  return name ? name + NAME_SEPARATOR + code : code;
}

function currencyName(code) {
  return CURRENCY_NAMES[code] || code;
}

/* Подходит ли «Название — КОД» под набранный текст: по началу кода или по началу
   любого слова (или фразы со слова) в названии. Регистр не важен. */
function itemMatches(item, query) {
  query = query.toLowerCase();
  if (item.slice(-3).toLowerCase().startsWith(query)) return true;
  if (!item.includes(NAME_SEPARATOR)) return false;
  const name = item.slice(0, -(NAME_SEPARATOR.length + 3)).toLowerCase();
  const starts = [0];
  for (let i = 0; i < name.length; i++) if (name[i] === " ") starts.push(i + 1);
  return starts.some((s) => name.slice(s).startsWith(query));
}

/* Коды, отсортированные по названию (для списка). */
function sortedCodes(rates) {
  return Object.keys(rates).sort((a, b) =>
    displayName(a).toLowerCase().localeCompare(displayName(b).toLowerCase(), "ru")
  );
}

/* Текст -> число. Пробелы игнорируются, принимаются запятая и точка. Пусто или "." -> null. */
function parseAmount(text) {
  text = text.replace(/ /g, "").replace(",", ".");
  if (text === "" || text === ".") return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/* Число -> текст: 2 знака после точки, пробел как разделитель тысяч. */
function formatAmount(value) {
  const [integer, fraction] = value.toFixed(DECIMALS).split(".");
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "." + fraction;
}

/* Дата и время обновления курсов по времени устройства. */
function formatUpdated(unix) {
  if (!unix) return "Курсы обновлены: нет данных";
  const d = new Date(unix * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return (
    "Курсы обновлены: " +
    `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
  );
}

function convert(rates, amount, from, to) {
  return (amount / rates[from]) * rates[to];
}

function clampVisible(n) {
  n = Number(n);
  if (!Number.isInteger(n)) return DEFAULT_VISIBLE;
  return Math.min(MAX_BLOCKS, Math.max(MIN_BLOCKS, n));
}

function pickFree(used, index, rates, codes) {
  const preferred = [DEFAULT_CODES[index], ...DEFAULT_CODES];
  for (const c of preferred) if (c && rates[c] && !used.has(c)) return c;
  return codes.find((c) => !used.has(c));
}

/* Среди видимых блоков валюты не повторяются; отсутствующих в курсах валют быть не может. */
function normalizeSelection(selected, visible, rates, codes) {
  const result = selected.slice(0, MAX_BLOCKS);
  const used = new Set();
  for (let i = 0; i < MAX_BLOCKS; i++) {
    let code = result[i];
    const duplicate = i < visible && used.has(code);
    if (!rates[code] || duplicate) {
      code = pickFree(used, i, rates, codes);
      result[i] = code;
    }
    if (i < visible) used.add(code);
  }
  return result;
}

/* ---------- хранилище ---------- */

const store = {
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* хранилище недоступно: работаем без сохранения */
    }
  },
};

async function fetchRates() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(API_URL, { signal: controller.signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (data.result !== "success" || !data.rates || typeof data.rates !== "object") {
      throw new Error("Неожиданный ответ API");
    }
    const rates = {};
    for (const [code, rate] of Object.entries(data.rates)) if (rate) rates[code] = Number(rate);
    return { rates, updated: data.time_last_update_unix || null };
  } finally {
    clearTimeout(timer);
  }
}

function loadCache() {
  const data = store.get("rates_cache");
  if (data && data.rates && Object.keys(data.rates).length) return data;
  return null;
}

/* ---------- интерфейс ---------- */

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const state = {
    rates: null,
    updated: null,
    codes: [],
    selected: [],
    visible: DEFAULT_VISIBLE,
    source: 0,
    sourceAmount: START_AMOUNT,
    lastValid: new Array(MAX_BLOCKS).fill(""),
  };
  const rows = [];

  function saveSettings() {
    store.set("settings", { currencies: state.selected, visible: state.visible });
  }

  function showMessage(text) {
    $("messageText").textContent = text;
    $("message").showModal();
  }

  function setAmount(index, text) {
    rows[index].input.value = text;
    state.lastValid[index] = text;
  }

  function refreshLabels(index) {
    const code = state.selected[index];
    rows[index].code.textContent = code;
    rows[index].name.textContent = currencyName(code);
  }

  function recalculate() {
    if (state.sourceAmount === null) return;
    const from = state.selected[state.source];
    for (let i = 0; i < state.visible; i++) {
      if (i === state.source) continue;
      setAmount(i, formatAmount(convert(state.rates, state.sourceAmount, from, state.selected[i])));
    }
  }

  function applyVisibility() {
    rows.forEach((row, i) => {
      row.el.hidden = i >= state.visible;
    });
    $("visibleValue").textContent = String(state.visible);
    $("visibleMinus").disabled = state.visible <= MIN_BLOCKS;
    $("visiblePlus").disabled = state.visible >= MAX_BLOCKS;
  }

  function setVisible(n) {
    state.visible = clampVisible(n);
    if (state.source >= state.visible) {
      state.source = 0;
      state.sourceAmount = parseAmount(state.lastValid[0] || "");
    }
    state.selected = normalizeSelection(state.selected, state.visible, state.rates, state.codes);
    for (let i = 0; i < MAX_BLOCKS; i++) refreshLabels(i);
    applyVisibility();
    saveSettings();
    recalculate();
  }

  function onInput(index) {
    const input = rows[index].input;
    if (!INPUT_RE.test(input.value)) {
      input.value = state.lastValid[index];
      return;
    }
    state.lastValid[index] = input.value;
    state.source = index;
    state.sourceAmount = parseAmount(input.value);
    // Если поле пустое, остальные блоки остаются как есть.
    recalculate();
  }

  function chooseCurrency(index, code) {
    state.selected[index] = code;
    saveSettings();
    refreshLabels(index);
    if (state.sourceAmount === null) return;
    if (index === state.source) {
      recalculate();
    } else {
      const value = convert(state.rates, state.sourceAmount, state.selected[state.source], code);
      setAmount(index, formatAmount(value));
    }
  }

  function openPicker(index) {
    const taken = new Set();
    for (let i = 0; i < state.visible; i++) if (i !== index) taken.add(state.selected[i]);
    const available = state.codes.filter((c) => !taken.has(c));
    const list = $("pickerList");
    const search = $("pickerSearch");

    function render(query) {
      query = query.trim();
      list.textContent = "";
      for (const code of available) {
        const text = displayName(code);
        if (query && !itemMatches(text, query)) continue;
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = text;
        if (code === state.selected[index]) button.classList.add("current");
        button.addEventListener("click", () => {
          $("picker").close();
          chooseCurrency(index, code);
        });
        li.appendChild(button);
        list.appendChild(li);
      }
      if (!list.children.length) {
        const li = document.createElement("li");
        li.className = "empty";
        li.textContent = "Ничего не найдено";
        list.appendChild(li);
      }
    }

    search.value = "";
    search.oninput = () => render(search.value);
    render("");
    $("picker").showModal();
    const current = list.querySelector(".current");
    if (current) current.scrollIntoView({ block: "center" });
    search.focus();
  }

  function buildBlocks() {
    const container = $("blocks");
    container.textContent = "";
    rows.length = 0;
    for (let i = 0; i < MAX_BLOCKS; i++) {
      const el = document.createElement("div");
      el.className = "row";
      const code = document.createElement("button");
      code.type = "button";
      code.className = "code-btn";
      code.setAttribute("aria-label", "Выбрать валюту");
      code.addEventListener("click", () => openPicker(i));
      const field = document.createElement("div");
      field.className = "field";
      const name = document.createElement("div");
      name.className = "name";
      const input = document.createElement("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.addEventListener("input", () => onInput(i));
      field.append(name, input);
      el.append(code, field);
      container.appendChild(el);
      rows.push({ el, code, name, input });
    }
  }

  function applyRates(data) {
    state.rates = data.rates;
    state.updated = data.updated;
    state.codes = sortedCodes(data.rates);
    state.selected = normalizeSelection(state.selected, state.visible, state.rates, state.codes);
    for (let i = 0; i < MAX_BLOCKS; i++) refreshLabels(i);
    $("updated").textContent = formatUpdated(state.updated);
    saveSettings();
    recalculate();
  }

  function initApp(data) {
    const saved = store.get("settings") || {};
    state.visible = clampVisible(saved.visible === undefined ? DEFAULT_VISIBLE : saved.visible);
    const savedCodes = Array.isArray(saved.currencies) ? saved.currencies : [];
    state.selected = Array.from({ length: MAX_BLOCKS }, (_, i) =>
      typeof savedCodes[i] === "string" ? savedCodes[i] : DEFAULT_CODES[i]
    );
    buildBlocks();
    state.rates = data.rates;
    state.codes = sortedCodes(data.rates);
    applyRates(data);
    applyVisibility();
    state.source = 0;
    state.sourceAmount = START_AMOUNT;
    setAmount(0, formatAmount(START_AMOUNT));
    recalculate();
    $("status").hidden = true;
    $("blocks").hidden = false;
    $("footer").hidden = false;
  }

  async function refresh() {
    const button = $("refreshBtn");
    button.disabled = true;
    try {
      const data = await fetchRates();
      store.set("rates_cache", data);
      applyRates(data);
    } catch (e) {
      showMessage(
        "Не удалось обновить курсы. Используются прежние курсы.\n" +
          "Проверьте подключение к интернету. Бесплатный источник курсов обновляется " +
          "раз в сутки и ограничивает частоту запросов."
      );
    } finally {
      button.disabled = false;
    }
  }

  async function start() {
    const status = $("status");
    status.hidden = false;
    status.textContent = "Загрузка курсов…";
    $("retryBtn").hidden = true;
    let data = null;
    try {
      data = await fetchRates();
      store.set("rates_cache", data);
    } catch (e) {
      data = loadCache();
    }
    if (!data) {
      status.textContent =
        "Не удалось загрузить курсы валют, и сохранённых курсов нет. " +
        "Проверьте подключение к интернету.";
      $("retryBtn").hidden = false;
      return;
    }
    initApp(data);
  }

  function closeOnBackdrop(dialog) {
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("refreshBtn").addEventListener("click", refresh);
    $("retryBtn").addEventListener("click", start);
    $("settingsBtn").addEventListener("click", () => {
      if (state.rates) $("settings").showModal();
    });
    $("visibleMinus").addEventListener("click", () => setVisible(state.visible - 1));
    $("visiblePlus").addEventListener("click", () => setVisible(state.visible + 1));
    $("settingsDone").addEventListener("click", () => $("settings").close());
    $("pickerCancel").addEventListener("click", () => $("picker").close());
    $("messageOk").addEventListener("click", () => $("message").close());
    ["picker", "settings", "message"].forEach((id) => closeOnBackdrop($(id)));
    start();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
}

if (typeof module !== "undefined") {
  module.exports = {
    displayName, itemMatches, sortedCodes, parseAmount, formatAmount, formatUpdated,
    convert, clampVisible, normalizeSelection, INPUT_RE, CURRENCY_NAMES, DEFAULT_CODES,
  };
}
