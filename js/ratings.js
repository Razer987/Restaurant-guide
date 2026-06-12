// ============================================================
// ratings.js – Kriterien, Bewertungen laden und speichern
// ============================================================

import { supabase } from "./supabase.js";

// Lädt alle Bewertungs-Kriterien, sortiert wie in der DB hinterlegt
// (sort_order).
export async function kriterienLaden() {
  const { data, error } = await supabase
    .from("criteria")
    .select("id, name, sort_order")
    .order("sort_order");

  if (error) {
    throw new Error(`Kriterien konnten nicht geladen werden: ${error.message}`);
  }

  return data;
}

// Lädt alle Profile (id + Anzeigename), um Bewertungen später einem
// Nutzer zuordnen zu können.
export async function profileLaden() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name");

  if (error) {
    throw new Error(`Profile konnten nicht geladen werden: ${error.message}`);
  }

  return data;
}

// Lädt alle Bewertungen (von allen Nutzern) für ein bestimmtes
// Restaurant.
export async function bewertungenFuerRestaurantLaden(restaurantId) {
  const { data, error } = await supabase
    .from("ratings")
    .select("user_id, criterion_id, score, kommentar")
    .eq("restaurant_id", restaurantId);

  if (error) {
    throw new Error(`Bewertungen konnten nicht geladen werden: ${error.message}`);
  }

  return data;
}

// Legt die eigene Bewertung für ein Kriterium an oder aktualisiert sie
// (falls für diese Kombination aus Nutzer/Restaurant/Kriterium schon
// eine Bewertung existiert). Die Unique-Regel in der Datenbank stellt
// sicher, dass es pro Kombination nur einen Eintrag gibt.
export async function bewertungSpeichern({ userId, restaurantId, criterionId, score, kommentar }) {
  const { error } = await supabase.from("ratings").upsert(
    {
      user_id: userId,
      restaurant_id: restaurantId,
      criterion_id: criterionId,
      score,
      kommentar: kommentar || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,restaurant_id,criterion_id" }
  );

  if (error) {
    throw new Error(`Bewertung konnte nicht gespeichert werden: ${error.message}`);
  }
}
