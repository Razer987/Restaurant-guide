// ============================================================
// restaurants.js – Restaurants laden und Durchschnittsnoten
// berechnen
// ============================================================

import { supabase } from "./supabase.js";

// Lädt alle Restaurants, alphabetisch sortiert.
export async function restaurantsLaden() {
  const { data, error } = await supabase
    .from("restaurants")
    .select("id, name, stadtteil, adresse, art")
    .order("name");

  if (error) {
    throw new Error(`Restaurants konnten nicht geladen werden: ${error.message}`);
  }

  return data;
}

// Lädt alle Bewertungen (nur Restaurant-Zuordnung + Note), um daraus
// pro Restaurant den Durchschnitt zu berechnen.
export async function bewertungenLaden() {
  const { data, error } = await supabase
    .from("ratings")
    .select("restaurant_id, score");

  if (error) {
    throw new Error(`Bewertungen konnten nicht geladen werden: ${error.message}`);
  }

  return data;
}

// Berechnet die Durchschnittsnote für ein Restaurant aus einer Liste
// von Bewertungen. Gibt null zurück, wenn es noch keine Bewertung gibt.
export function durchschnittBerechnen(bewertungen, restaurantId) {
  const passende = bewertungen.filter((b) => b.restaurant_id === restaurantId);

  if (passende.length === 0) {
    return null;
  }

  const summe = passende.reduce((acc, b) => acc + b.score, 0);
  return summe / passende.length;
}
