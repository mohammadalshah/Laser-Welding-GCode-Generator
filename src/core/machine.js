// The generators own laser switching. Keep the beam off through positioning.
export const DEFAULT_MACHINE = {
  header: "%\nM5\nG21\nG90\nG92 X0 Y0\nG0 X0 Y0",
  footer: "M5\nM30\n%",
  programMode: "never",
  programNumber: "O0001",
  dwellFormat: "s",
  interpolation: "linear",
  arcDirection: "ccw",
  rapidFeed: 3000,
  maxLines: 10000,
};

const KEY = "gcodegen.v2.machine";

export function loadMachine() {
  const profile = { ...DEFAULT_MACHINE };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    for (const key of Object.keys(profile)) {
      if (typeof saved?.[key] === typeof profile[key]) profile[key] = saved[key];
    }
  } catch { /* Use defaults when storage is unavailable. */ }
  if (profile.interpolation !== "arc") profile.interpolation = "linear";
  if (profile.arcDirection !== "cw") profile.arcDirection = "ccw";
  if (profile.programMode !== "always") profile.programMode = "never";
  if (!["s", "s-dot", "s-decimal", "ms"].includes(profile.dwellFormat)) profile.dwellFormat = DEFAULT_MACHINE.dwellFormat;
  // Migrate only the former stock header. Custom activation commands require review.
  if (profile.header.replace(/\r/g, "").trim() === "%\nG21\nG90\nG92 X0 Y0\nG0 X0 Y0\nM3") {
    profile.header = DEFAULT_MACHINE.header;
  }
  return profile;
}

export function saveMachine(m) {
  try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* storage unavailable */ }
}

export function machineIssue(m) {
  if (m.programMode === "always" && !/^O\d+$/i.test(m.programNumber.trim())) return "invalidProgram";
  if (!(Number.isFinite(m.rapidFeed) && m.rapidFeed > 0 && Number.isSafeInteger(m.maxLines) && m.maxLines > 0)) return "invalidLimits";
  // Ignore common comments, then check compact commands such as N10M03S100.
  const blocks = [m.header, m.footer].join("\n").replace(/\([^()\n]*\)|;[^\n]*/g, "").replace(/[ \t]/g, "");
  if (/M0*[34](?!\d)/i.test(blocks)) return "laserInProfile";
  return null;
}

export function headerBlock(m) {
  const lines = m.header.split(/\r?\n/).filter(line => line.trim());
  let at = lines[0]?.trim() === "%" ? 1 : 0;
  if (m.programMode === "always") lines.splice(at++, 0, m.programNumber.trim());
  if (!/^M0*5$/i.test(lines[at]?.trim())) lines.splice(at, 0, "M5");
  return lines.join("\r\n") + "\r\n";
}

export function footerBlock(m) {
  const lines = m.footer.split(/\r?\n/).filter(line => line.trim());
  if (!/^M0*5$/i.test(lines[0]?.trim())) lines.unshift("M5");
  return lines.join("\r\n");
}

export function lineCount(text) {
  return (text.match(/\n/g) || []).length + (text.endsWith("\n") ? 0 : 1);
}
