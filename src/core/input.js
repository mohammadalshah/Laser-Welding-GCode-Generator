// Input parsing, validation, presets and file saving.

// Accepts "," or "." as decimal separator.
export function tryParseFlexibleDouble(input) {
  if (input == null || String(input).trim() === "") return { ok: false, value: 0 };
  const s = String(input).trim().replace(/,/g, ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return { ok: false, value: 0 };
  const value = Number(s);
  return Number.isSafeInteger(Math.round(value * 1000)) ? { ok: true, value } : { ok: false };
}

// value.ToString("0.###")
export function format3(v) {
  return String(Math.round(v * 1000) / 1000);
}

// Zero allowed only when allowZero; negatives only when allowNeg (angles).
// The value is rounded to 3 decimals so the G-code uses exactly what the field shows.
export function tryReadInput(text, allowZero, allowNeg) {
  const r = tryParseFlexibleDouble(text);
  if (!r.ok) return { ok: false };
  const formatted = format3(r.value), value = Number(formatted);
  if (!allowNeg && ((!allowZero && value <= 0) || (allowZero && value < 0))) return { ok: false };
  return { ok: true, value, formatted };
}

// On leaving a field: empty is fine; otherwise a number (non-negative unless allowNeg), normalized.
export function validateOnLeave(text, allowNeg) {
  if (text == null || String(text).trim() === "") return { ok: true, text: "" };
  const { ok, value } = tryParseFlexibleDouble(text);
  if (!ok || (!allowNeg && value < 0)) return { ok: false };
  return { ok: true, text: format3(value) };
}

// ---------- Presets ----------

const presetKey = kind => `gcodegen.v2.presets.${kind}`;

export function loadPresets(kind) {
  try {
    const list = JSON.parse(localStorage.getItem(presetKey(kind)) || "[]");
    return Array.isArray(list) ? list.filter(p => p && typeof p.name === "string" && p.values && p.values.f) : [];
  } catch (e) { return []; }
}

export function savePresets(kind, list) {
  try { localStorage.setItem(presetKey(kind), JSON.stringify(list)); } catch (e) { /* storage unavailable */ }
}

// ---------- Saving ----------

// Native save dialog where available (.tap / .txt), download otherwise.
export async function saveGeneratedText(textContent, suggestedName) {
  if (!textContent || !textContent.trim()) return { ok: false, reason: "empty" };
  const blob = new Blob([textContent], { type: "text/plain" });
  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        startIn: "desktop",
        types: [
          { description: "tap files", accept: { "text/plain": [".tap"] } },
          { description: "txt files", accept: { "text/plain": [".txt"] } },
        ],
      });
      const w = await handle.createWritable();
      await w.write(blob);
      await w.close();
      return { ok: true, name: handle.name };
    } catch (e) {
      if (e && e.name === "AbortError") return { ok: false, reason: "cancelled" };
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return { ok: true, name: suggestedName };
}
