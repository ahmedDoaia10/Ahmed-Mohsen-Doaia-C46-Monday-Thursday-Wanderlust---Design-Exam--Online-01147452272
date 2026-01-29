



const dropdown = document.getElementById("country-list");
const optionsBox = document.getElementById("options");
const input = document.getElementById("country-input");
const selectedFlag = document.getElementById("selected-flag");
const searchInput = document.getElementById("search-country");
const citySelect = document.getElementById("global-city");
const destinationBox = document.getElementById("selected-destination");
const countryNameEl = document.getElementById("selected-country-name");
const cityNameEl = document.getElementById("selected-city-name");
const countryFlagEl = document.getElementById("selected-country-flag");
let selectedCountryCode = null;
let selectedCountryName = null;
let selectedCountryFlag = null;
let selectedTimezone = null;
let selectedCity = null;

let timeInterval;

function updateLocalTime() {
  const el = document.getElementById("current-datetime");
  const now = new Date();

  el.textContent = now.toLocaleString("en-US", {
    timeZone: "Africa/Cairo",
    weekday: "short",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  });

  // 👈 دي "وبعد التحديث"
  el.style.visibility = "visible";
}

function StartLocalTime() {
  updateLocalTime();                 // أول ما الصفحة تفتح
  setInterval(updateLocalTime, 60000); // كل دقيقة
}

StartLocalTime();

function startCountryClock(timezone) {
  if (timeInterval) clearInterval(timeInterval);

  const timeEl = document.getElementById("country-local-time");
  const zoneEl = document.querySelector(".local-time-zone");

  zoneEl.textContent = timezone; // UTC+02:00

  timeInterval = setInterval(() => {
    const now = new Date();

    const match = timezone.match(/UTC([+-]\d{2}):?(\d{2})?/);
    if (!match) return;

    const hoursOffset = parseInt(match[1]);
    const minutesOffset = parseInt(match[2] || 0);

    const utc = now.getTime() + now.getTimezoneOffset() * 60000;

    const countryTime = new Date(
      utc + hoursOffset * 3600000 + minutesOffset * 60000
    );

    timeEl.textContent = countryTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  }, 1000);
}

let allCountries = [];

async function loadCountries() {
  const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
  allCountries = await res.json();
  renderOptions(allCountries);
}

function renderOptions(countries) {
  optionsBox.innerHTML = "";

  countries.forEach((country) => {
    const codeLower = country.countryCode.toLowerCase();
    const codeUpper = country.countryCode;

    const option = document.createElement("div");
    option.className = "option";
    option.innerHTML = `
      <img src="https://flagcdn.com/w40/${codeLower}.png">
      <span>${country.name}</span>
    `;

    option.onclick = () => {
      input.value = country.name;

      const flagUrl = `https://flagcdn.com/w80/${codeLower}.png`;

      selectedCountryCode = country.countryCode;
      selectedCountryName = country.name;
      selectedCountryFlag = flagUrl;

      selectedFlag.src = flagUrl;
      selectedFlag.classList.remove("hidden");
      dropdown.classList.add("hidden");

      loadCityByCountry(selectedCountryCode, selectedCountryName, flagUrl);
    };

    optionsBox.appendChild(option);
  });
}

searchInput.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase();
  const filtered = allCountries.filter((c) =>
    c.name.toLowerCase().includes(value),
  );
  renderOptions(filtered);
});

document.querySelector(".select-input").onclick = () => {
  dropdown.classList.toggle("hidden");
  searchInput.focus();
};

document.addEventListener("click", (e) => {
  if (!e.target.closest(".custom-select")) {
    dropdown.classList.add("hidden");
  }
});

loadCountries();

async function loadCityByCountry(code, countryName, flagUrl) {
  const citySelect = document.getElementById("global-city");

  citySelect.innerHTML = `<option>Loading...</option>`;

  try {
    const res = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    const data = await res.json();

    const capital = data[0]?.capital?.[0];
    const timezone = data[0]?.timezones?.[0];

    selectedCity = capital;
    selectedTimezone = timezone;

    if (timezone) {
      startCountryClock(timezone);
    }

    citySelect.innerHTML = `<option value="">Select City</option>`;

    if (!capital) return;

    const option = document.createElement("option");
    option.value = capital;
    option.textContent = capital;
    option.selected = true;
    citySelect.appendChild(option);

    showDestination(countryName, capital, flagUrl);
  } catch (err) {
    citySelect.innerHTML = `<option>Error loading city</option>`;
  }
}

function showDestination(country, city, flag) {
  const box = document.getElementById("selected-destination");

  document.getElementById("selected-country-name").textContent = country;
  document.getElementById("selected-city-name").textContent = `• ${city}`;
  document.getElementById("selected-country-flag").src = flag;

  box.classList.add("active");
}

citySelect.addEventListener("change", () => {
  const city = citySelect.value;
  const country = input.value;

  if (!country || !city) return;

  countryNameEl.textContent = country;
  cityNameEl.textContent = `• ${city}`;
  countryFlagEl.src = selectedFlag.src;

  destinationBox.classList.add("active");
});

document
  .getElementById("global-search-btn")
  .addEventListener("click", async () => {
    const section = document.getElementById("dashboard-country-info-section");

    if (!selectedCountryCode) {
      section.classList.remove("active"); // 👈 خليه placeholder
      p("Please select a country first", "error");
      return;
    }

    try {
      const res = await fetch(
        `https://restcountries.com/v3.1/alpha/${selectedCountryCode}`
      );
      const data = (await res.json())[0];

      fillCountryInfo(data);

      section.classList.add("active"); // 👈 نظهر المحتوى
    } catch (err) {
      section.classList.remove("active");
      p("Failed to load country info", "error");
    }
  });

function fillCountryInfo(data) {
  document.querySelector(".dashboard-country-flag").src = data.flags.svg;

  document.querySelector(".dashboard-country-title h3").textContent =
    data.name.common;

  document.querySelector(".official-name").textContent = data.name.official;

  document.querySelector(".region").innerHTML = `
    <i class="fa-solid fa-location-dot"></i>
    ${data.region} • ${data.subregion || ""}
  `;

  document.querySelector(".dashboard-country-detail .value").textContent =
    data.capital?.[0] || "-";

  const details = document.querySelectorAll(".dashboard-country-detail .value");

  details[1].textContent = data.population.toLocaleString();
  details[2].textContent = `${data.area.toLocaleString()} km²`;
  details[3].textContent = data.region;
  details[4].textContent =
    data.idd?.root + (data.idd?.suffixes?.[0] || "") || "-";
  details[5].textContent = data.car.side;
  details[6].textContent = data.startOfWeek;

  const currencyBox = document.querySelector(
    ".dashboard-country-extra .extra-tags",
  );
  currencyBox.innerHTML = "";

  Object.values(data.currencies || {}).forEach((c) => {
    currencyBox.innerHTML += `<span class="extra-tag">${c.name} (${c.symbol})</span>`;
  });

  const langBox = document.querySelectorAll(
    ".dashboard-country-extra .extra-tags",
  )[1];

  langBox.innerHTML = "";
  Object.values(data.languages || {}).forEach((l) => {
    langBox.innerHTML += `<span class="extra-tag">${l}</span>`;
  });

  const borderBox = document.querySelectorAll(
    ".dashboard-country-extra .extra-tags",
  )[2];

  borderBox.innerHTML = "";
  (data.borders || []).forEach((b) => {
    borderBox.innerHTML += `<span class="extra-tag border-tag">${b}</span>`;
  });

  document.querySelector(".btn-map-link").href = data.maps.googleMaps;
}

function p(e, t = "info") {
  const n = document.getElementById("toast-container");
  if (!n) return;
  const a = {
      success: "fa-check-circle",
      error: "fa-exclamation-circle",
      info: "fa-info-circle",
    },
    o = document.createElement("div");
  ((o.className = `toast ${t}`),
    (o.innerHTML = `
    <i class="fa-solid ${a[t] || a.info}"></i>
    <span>${e}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `),
    n.appendChild(o),
    setTimeout(() => {
      ((o.style.animation = "slideIn 0.3s ease reverse"),
        setTimeout(() => o.remove(), 300));
    }, 4e3));
}


document.addEventListener("DOMContentLoaded", () => {
  document
    .getElementById("dashboard-country-info-section")
    .classList.remove("active");
});


