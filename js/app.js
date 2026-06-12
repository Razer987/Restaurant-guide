// ============================================================
// app.js – Steuerung der Seite (Login-Bereich)
// ============================================================
// Verbindet die HTML-Elemente von index.html mit den Funktionen
// aus auth.js. Weitere Seiten-Bereiche (Restaurant-Liste usw.)
// kommen in späteren Bau-Schritten dazu.

import { supabase } from "./supabase.js";
import {
  registrieren,
  anmelden,
  abmelden,
  aktuelleSitzungHolen,
  profilHolen,
} from "./auth.js";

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

// ---------- Hilfsfunktionen ----------

// Zeigt eine Fehlermeldung in einem <p>-Element an.
function fehlerAnzeigen(element, fehler) {
  element.textContent = fehler.message;
  element.hidden = false;
}

// Versteckt eine zuvor angezeigte Fehlermeldung wieder.
function fehlerVerstecken(element) {
  element.hidden = true;
  element.textContent = "";
}

// Schaltet die Anzeige zwischen "angemeldet" und "nicht angemeldet" um.
async function uiAktualisieren(session) {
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
  } else {
    authSection.hidden = false;
    mainSection.hidden = true;
    userInfo.hidden = true;
    userDisplayName.textContent = "";
  }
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
