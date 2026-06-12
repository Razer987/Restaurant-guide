// ============================================================
// app.js – Steuerung der Seite
// ============================================================
// Verbindet die HTML-Elemente von index.html mit den Funktionen aus
// auth.js, restaurants.js und ratings.js: Login/Registrierung,
// Restaurant-Liste, Restaurant hinzufügen sowie die Detailansicht mit
// Vergleich und eigener Bewertung.

import { supabase } from "./supabase.js";
import {
  registrieren,
  anmelden,
  abmelden,
  aktuelleSitzungHolen,
  profilHolen,
} from "./auth.js";
import {
  restaurantHinzufuegen,
  restaurantsLaden,
  bewertungenLaden,
  durchschnittBerechnen,
} from "./restaurants.js";
import {
  kriterienLaden,
  profileLaden,
  bewertungenFuerRestaurantLaden,
  bewertungSpeichern,
} from "./ratings.js";
import { durchschnitt } from "./util.js";

// ---------- HTML-Elemente ----------
const authSection = document.getElementById("auth-section");
const mainSection = document.getElementById("main-section");
const userInfo = document.getElementById("user-info");
const userDisplayName = document.getElementById("user-display-name");
const logoutButton = document.getElementById("logout-button");

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginError = document.getElementById("login-error");
const registerError = document.getElementById("register-error");

const restaurantListStatus = document.getElementById("restaurant-list-status");
const restaurantList = document.getElementById("restaurant-list");
const addRestaurantDetails = document.getElementById("add-restaurant-details");
const addRestaurantForm = document.getElementById("add-restaurant-form");
const addRestaurantError = document.getElementById("add-restaurant-error");

const detailSection = document.getElementById("detail-section");
const backButton = document.getElementById("back-button");
const detailRestaurantName = document.getElementById("detail-restaurant-name");
const detailStatus = document.getElementById("detail-status");
const comparisonTable = document.getElementById("comparison-table");
const comparisonHeaderRow = document.getElementById("comparison-header-row");
const comparisonBody = document.getElementById("comparison-body");
const ratingForm = document.getElementById("rating-form");
const ratingError = document.getElementById("rating-error");
const ratingSuccess = document.getElementById("rating-success");

// Die aktuell angemeldete Sitzung. Wird von uiAktualisieren() gepflegt
// und z. B. beim Hinzufügen eines Restaurants benötigt (für created_by).
let aktuelleSitzung = null;

// Das Restaurant, dessen Detailansicht gerade offen ist (oder null).
let aktuellesRestaurant = null;

// Liste der Bewertungs-Kriterien. Wird beim ersten Öffnen einer
// Detailansicht einmal geladen und danach wiederverwendet.
let kriterienCache = null;

// ---------- Hilfsfunktionen ----------

// Zeigt eine Fehlermeldung in einem <p>-Element an.
function fehlerAnzeigen(element, fehler) {
  element.textContent = fehler.message;
  element.hidden = false;
}

// Versteckt eine zuvor angezeigte Fehler- oder Erfolgsmeldung wieder.
function fehlerVerstecken(element) {
  element.hidden = true;
  element.textContent = "";
}

// Zeigt eine Erfolgsmeldung in einem <p>-Element an.
function erfolgAnzeigen(element, text) {
  element.textContent = text;
  element.hidden = false;
}

// Schaltet die Anzeige zwischen "angemeldet" und "nicht angemeldet" um.
async function uiAktualisieren(session) {
  aktuelleSitzung = session;

  if (session) {
    authSection.hidden = true;
    mainSection.hidden = false;
    userInfo.hidden = false;

    try {
      const profil = await profilHolen(session.user.id);
      userDisplayName.textContent = profil?.display_name ?? session.user.email;
    } catch (fehler) {
      console.error(fehler);
      userDisplayName.textContent = session.user.email;
    }

    await restaurantListeLaden();
  } else {
    authSection.hidden = false;
    mainSection.hidden = true;
    userInfo.hidden = true;
    userDisplayName.textContent = "";
    restaurantList.innerHTML = "";
    restaurantListStatus.textContent = "";
  }
}

// Erstellt ein <li>-Element für ein einzelnes Restaurant inkl.
// Durchschnittsnote.
function restaurantElementErstellen(restaurant, durchschnittswert) {
  const li = document.createElement("li");
  li.className = "restaurant-item";

  const info = document.createElement("div");
  info.className = "restaurant-info";

  const name = document.createElement("strong");
  name.textContent = restaurant.name;

  const details = document.createElement("div");
  details.className = "restaurant-details";
  const teile = [restaurant.art, restaurant.stadtteil].filter(Boolean);
  details.textContent = teile.join(" · ");

  info.append(name, details);

  const note = document.createElement("span");
  note.className = "restaurant-note";
  note.textContent =
    durchschnittswert === null ? "Noch keine Bewertung" : `⭐ ${durchschnittswert.toFixed(1)}`;

  li.append(info, note);
  li.addEventListener("click", () => detailAnzeigen(restaurant));
  return li;
}

// Lädt die Restaurant-Liste samt Durchschnittsnoten und zeigt sie an.
async function restaurantListeLaden() {
  restaurantListStatus.textContent = "Lade Restaurants…";
  restaurantList.innerHTML = "";

  try {
    const [restaurants, bewertungen] = await Promise.all([
      restaurantsLaden(),
      bewertungenLaden(),
    ]);

    if (restaurants.length === 0) {
      restaurantListStatus.textContent = "Noch keine Restaurants vorhanden.";
      return;
    }

    restaurantListStatus.textContent = "";
    for (const restaurant of restaurants) {
      const durchschnittswert = durchschnittBerechnen(bewertungen, restaurant.id);
      restaurantList.appendChild(restaurantElementErstellen(restaurant, durchschnittswert));
    }
  } catch (fehler) {
    restaurantListStatus.textContent = fehler.message;
  }
}

// Zeigt die Detailansicht eines Restaurants: Vergleichstabelle
// (beide Nutzer) + Formular für die eigene Bewertung.
async function detailAnzeigen(restaurant) {
  aktuellesRestaurant = restaurant;

  mainSection.hidden = true;
  detailSection.hidden = false;
  detailRestaurantName.textContent = restaurant.name;
  detailStatus.textContent = "Lade…";
  comparisonTable.hidden = true;
  comparisonHeaderRow.innerHTML = "";
  comparisonBody.innerHTML = "";
  ratingForm.innerHTML = "";
  fehlerVerstecken(ratingError);
  fehlerVerstecken(ratingSuccess);

  try {
    if (!kriterienCache) {
      kriterienCache = await kriterienLaden();
    }

    const [bewertungen, profile] = await Promise.all([
      bewertungenFuerRestaurantLaden(restaurant.id),
      profileLaden(),
    ]);

    detailStatus.textContent = "";
    vergleichsTabelleRendern(kriterienCache, bewertungen, profile);
    bewertungsformularRendern(kriterienCache, bewertungen);
  } catch (fehler) {
    detailStatus.textContent = fehler.message;
  }
}

// Baut die Vergleichstabelle: pro Kriterium die Noten aller Nutzer
// nebeneinander sowie den Durchschnitt.
function vergleichsTabelleRendern(kriterien, bewertungen, profile) {
  comparisonHeaderRow.innerHTML = "";
  comparisonBody.innerHTML = "";

  if (kriterien.length === 0) {
    comparisonTable.hidden = true;
    return;
  }

  comparisonTable.hidden = false;

  const kriteriumHeader = document.createElement("th");
  kriteriumHeader.textContent = "Kriterium";
  comparisonHeaderRow.appendChild(kriteriumHeader);

  for (const profil of profile) {
    const th = document.createElement("th");
    th.textContent = profil.display_name;
    comparisonHeaderRow.appendChild(th);
  }

  const durchschnittHeader = document.createElement("th");
  durchschnittHeader.textContent = "Ø";
  comparisonHeaderRow.appendChild(durchschnittHeader);

  for (const kriterium of kriterien) {
    const tr = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = kriterium.name;
    tr.appendChild(nameCell);

    const bewertungenFuerKriterium = bewertungen.filter(
      (b) => b.criterion_id === kriterium.id
    );

    for (const profil of profile) {
      const cell = document.createElement("td");
      const eigene = bewertungenFuerKriterium.find((b) => b.user_id === profil.id);
      cell.textContent = eigene ? String(eigene.score) : "–";
      tr.appendChild(cell);
    }

    const durchschnittCell = document.createElement("td");
    const mittelwert = durchschnitt(bewertungenFuerKriterium.map((b) => b.score));
    durchschnittCell.textContent = mittelwert === null ? "–" : mittelwert.toFixed(1);
    tr.appendChild(durchschnittCell);

    comparisonBody.appendChild(tr);
  }
}

// Baut das Formular für die eigene Bewertung: pro Kriterium eine
// Auswahl (1-5) und ein optionales Kommentarfeld, vorbelegt mit der
// bisherigen eigenen Bewertung (falls vorhanden).
function bewertungsformularRendern(kriterien, bewertungen) {
  ratingForm.innerHTML = "";

  const eigeneBewertungen = bewertungen.filter(
    (b) => b.user_id === aktuelleSitzung.user.id
  );

  for (const kriterium of kriterien) {
    const eigene = eigeneBewertungen.find((b) => b.criterion_id === kriterium.id);

    const row = document.createElement("div");
    row.className = "rating-row";
    row.dataset.criterionId = kriterium.id;

    const label = document.createElement("label");
    label.textContent = kriterium.name;

    const select = document.createElement("select");
    select.className = "rating-score";

    const leereOption = document.createElement("option");
    leereOption.value = "";
    leereOption.textContent = "– keine Bewertung –";
    select.appendChild(leereOption);

    for (let wert = 1; wert <= 5; wert++) {
      const option = document.createElement("option");
      option.value = String(wert);
      option.textContent = String(wert);
      select.appendChild(option);
    }

    select.value = eigene ? String(eigene.score) : "";

    const kommentar = document.createElement("input");
    kommentar.type = "text";
    kommentar.className = "rating-comment";
    kommentar.placeholder = "Kommentar (optional)";
    kommentar.value = eigene?.kommentar ?? "";

    row.append(label, select, kommentar);
    ratingForm.appendChild(row);
  }

  const submitButton = document.createElement("button");
  submitButton.type = "submit";
  submitButton.textContent = "Speichern";
  ratingForm.appendChild(submitButton);
}

// ---------- Tabs zwischen Anmelden und Registrieren ----------
tabLogin.addEventListener("click", () => {
  tabLogin.classList.add("active");
  tabRegister.classList.remove("active");
  loginForm.hidden = false;
  registerForm.hidden = true;
});

tabRegister.addEventListener("click", () => {
  tabRegister.classList.add("active");
  tabLogin.classList.remove("active");
  registerForm.hidden = false;
  loginForm.hidden = true;
});

// ---------- Anmelde-Formular ----------
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  fehlerVerstecken(loginError);

  const email = document.getElementById("login-email").value;
  const passwort = document.getElementById("login-password").value;

  try {
    await anmelden(email, passwort);
    loginForm.reset();
    await uiAktualisieren(await aktuelleSitzungHolen());
  } catch (fehler) {
    fehlerAnzeigen(loginError, fehler);
  }
});

// ---------- Registrierungs-Formular ----------
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  fehlerVerstecken(registerError);

  const anzeigename = document.getElementById("register-name").value;
  const email = document.getElementById("register-email").value;
  const passwort = document.getElementById("register-password").value;

  try {
    await registrieren(email, passwort, anzeigename);
    registerForm.reset();
    await uiAktualisieren(await aktuelleSitzungHolen());
  } catch (fehler) {
    fehlerAnzeigen(registerError, fehler);
  }
});

// ---------- Restaurant hinzufügen ----------
addRestaurantForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  fehlerVerstecken(addRestaurantError);

  const name = document.getElementById("restaurant-name").value.trim();
  const art = document.getElementById("restaurant-art").value.trim();
  const stadtteil = document.getElementById("restaurant-stadtteil").value.trim();
  const adresse = document.getElementById("restaurant-adresse").value.trim();

  if (!name) {
    fehlerAnzeigen(addRestaurantError, new Error("Bitte einen Namen eingeben."));
    return;
  }

  try {
    await restaurantHinzufuegen({
      name,
      art,
      stadtteil,
      adresse,
      userId: aktuelleSitzung.user.id,
    });
    addRestaurantForm.reset();
    addRestaurantDetails.open = false;
    await restaurantListeLaden();
  } catch (fehler) {
    fehlerAnzeigen(addRestaurantError, fehler);
  }
});

// ---------- Zurück zur Restaurant-Liste ----------
backButton.addEventListener("click", async () => {
  aktuellesRestaurant = null;
  detailSection.hidden = true;
  mainSection.hidden = false;
  await restaurantListeLaden();
});

// ---------- Eigene Bewertung speichern ----------
ratingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  fehlerVerstecken(ratingError);
  fehlerVerstecken(ratingSuccess);

  const zeilen = ratingForm.querySelectorAll(".rating-row");

  try {
    for (const zeile of zeilen) {
      const scoreWert = zeile.querySelector(".rating-score").value;

      if (!scoreWert) {
        continue; // Kriterium wurde nicht bewertet -> nichts speichern
      }

      const kommentarWert = zeile.querySelector(".rating-comment").value.trim();

      await bewertungSpeichern({
        userId: aktuelleSitzung.user.id,
        restaurantId: aktuellesRestaurant.id,
        criterionId: zeile.dataset.criterionId,
        score: Number(scoreWert),
        kommentar: kommentarWert,
      });
    }

    erfolgAnzeigen(ratingSuccess, "Bewertung gespeichert.");

    const bewertungen = await bewertungenFuerRestaurantLaden(aktuellesRestaurant.id);
    const profile = await profileLaden();
    vergleichsTabelleRendern(kriterienCache, bewertungen, profile);
  } catch (fehler) {
    fehlerAnzeigen(ratingError, fehler);
  }
});

// ---------- Abmelden ----------
logoutButton.addEventListener("click", async () => {
  try {
    await abmelden();
  } catch (fehler) {
    console.error(fehler);
  }
});

// ---------- Auf Änderungen am Anmelde-Status reagieren ----------
supabase.auth.onAuthStateChange((_event, session) => {
  uiAktualisieren(session);
});

// ---------- Beim ersten Laden der Seite prüfen, ob schon angemeldet ----------
const sitzung = await aktuelleSitzungHolen();
uiAktualisieren(sitzung);

// ---------- PWA: Service Worker registrieren ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((fehler) => {
      console.error("Service Worker konnte nicht registriert werden:", fehler);
    });
  });
}
