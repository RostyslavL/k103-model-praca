const { defineConfig } = require("cypress");
const fs = require("node:fs");
const path = require("node:path");

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

function listPngFiles(directory, relativeTo = directory) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      return listPngFiles(fullPath, relativeTo);
    }

    return entry.isFile() && entry.name.toLowerCase().endsWith(".png")
      ? [path.relative(relativeTo, fullPath).replaceAll(path.sep, "/")]
      : [];
  });
}

function getRunTimestamp() {
  const now = new Date();

  return now.toISOString().replace(/[:.]/g, "-");
}

function writeRunReport(results, config) {
  if (!results) {
    return;
  }

  const evidenceDir = path.join(__dirname, "dowody");
  const reportDir = path.join(evidenceDir, "raport");
  const screenshotDir = path.join(evidenceDir, "cypress", "screenshots");

  fs.mkdirSync(reportDir, { recursive: true });

  const hour = String(config?.env?.godzina || "nieokreslona");

  const slug = hour.replace(/[^0-9a-z-]+/gi, "-");
  const timestamp = getRunTimestamp();

  const tests = (results.runs || []).flatMap((run) =>
    (run.tests || []).map((test) => {
      const attempt = (test.attempts || []).at(-1) || {};

      const error =
        attempt.error?.message ||
        test.err?.message ||
        run.error?.message ||
        null;

      return {
        spec: run.spec?.relative || run.spec?.name || "",
        title: test.title || [],
        state: attempt.state || test.state || "unknown",
        duration: attempt.duration ?? test.duration ?? null,
        error,
        screenshots: (attempt.screenshots || test.screenshots || []).map(
          (s) => s.path || s.name || "",
        ),
      };
    }),
  );

  const runErrors = (results.runs || [])
    .filter((run) => run.error)
    .map((run) => ({
      spec: run.spec?.relative || run.spec?.name || "",
      message: run.error.message || String(run.error),
      stack: run.error.stack || null,
    }));

  const report = {
    generatedAt: new Date().toISOString(),
    runId: timestamp,
    baseUrl: config?.baseUrl || null,
    expectedHour: hour,
    stats: results.stats || null,
    runErrors,
    tests,
    screenshots: listPngFiles(screenshotDir, evidenceDir),
  };

  const jsonFilename = `cypress-${slug}-${timestamp}.json`;

  const htmlFilename = `cypress-${slug}-${timestamp}.html`;

  const jsonPath = path.join(reportDir, jsonFilename);

  const htmlPath = path.join(reportDir, htmlFilename);

  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), "utf8");

  const rows = tests
    .map((test) => {
      const title = test.title.join(" › ");
      const status = test.state.toUpperCase();

      const shots = test.screenshots.length
        ? `<ul>${test.screenshots
            .map((s) => `<li>${escapeHtml(s)}</li>`)
            .join("")}</ul>`
        : "—";

      return `
      <tr>
        <td>${escapeHtml(title)}</td>
        <td>${escapeHtml(status)}</td>
        <td>${escapeHtml(test.duration)} ms</td>
        <td>${shots}</td>
        <td>${escapeHtml(test.error || "")}</td>
      </tr>
    `;
    })
    .join("\n");

  const stats = report.stats || {};

  const screenshotList = report.screenshots.length
    ? `<ul>${report.screenshots
        .map((s) => `<li>${escapeHtml(s)}</li>`)
        .join("")}</ul>`
    : "<p>Brak zrzutów PNG w folderze dowodów.</p>";

  const errorsHtml = runErrors.length
    ? `
      <h2>Błędy uruchomienia</h2>
      ${runErrors
        .map(
          (error) => `
        <section>
          <p><b>${escapeHtml(error.spec)}</b></p>
          <pre>${escapeHtml(error.message)}</pre>
          <pre>${escapeHtml(error.stack || "")}</pre>
        </section>
      `,
        )
        .join("")}
    `
    : "<p>Nie zarejestrowano błędów uruchomienia specyfikacji.</p>";

  const html = `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Raport Cypress — ${escapeHtml(hour)}</title>
  <style>
    body {
      font: 16px/1.5 system-ui, sans-serif;
      max-width: 1100px;
      margin: 2rem auto;
      padding: 0 1rem;
      color: #17231d;
    }
    h1 { font-size: 1.8rem; }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th, td {
      border: 1px solid #cbd5cf;
      padding: .6rem;
      text-align: left;
      vertical-align: top;
    }
    th { background: #edf3ef; }
    .meta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .meta div {
      padding: .75rem 1rem;
      background: #f2f5f3;
      border-radius: 6px;
    }
    code, pre { overflow-wrap: anywhere; }
    pre {
      white-space: pre-wrap;
      background: #f5f5f5;
      padding: .75rem;
    }
  </style>
</head>
<body>
  <h1>Raport testów Cypress — Pracownia Model</h1>

  <p>
    <b>Oczekiwana godzina:</b>
    ${escapeHtml(hour)}
    |
    <b>Adres bazowy:</b>
    <code>${escapeHtml(report.baseUrl)}</code>
  </p>

  <div class="meta">
    <div>Testy: <b>${escapeHtml(stats.tests ?? tests.length)}</b></div>
    <div>Passed: <b>${escapeHtml(stats.passes ?? "—")}</b></div>
    <div>Failed: <b>${escapeHtml(stats.failures ?? "—")}</b></div>
    <div>Pending: <b>${escapeHtml(stats.pending ?? "—")}</b></div>
    <div>Czas: <b>${escapeHtml(stats.duration ?? "—")} ms</b></div>
  </div>

  <p>Wygenerowano: ${escapeHtml(report.generatedAt)}</p>
  <p>ID uruchomienia: ${escapeHtml(timestamp)}</p>

  <h2>Wyniki testów</h2>

  <table>
    <thead>
      <tr>
        <th>Test</th>
        <th>Status</th>
        <th>Czas</th>
        <th>Zrzuty</th>
        <th>Błąd</th>
      </tr>
    </thead>
    <tbody>
      ${rows || "<tr><td colspan='5'>Brak wyników testów.</td></tr>"}
    </tbody>
  </table>

  ${errorsHtml}

  <h2>Zrzuty ekranu</h2>
  ${screenshotList}

  <p>Raport JSON: <code>${escapeHtml(jsonFilename)}</code></p>
</body>
</html>`;

  fs.writeFileSync(htmlPath, html, "utf8");

  console.log("Raport JSON:", jsonPath);
  console.log("Raport HTML:", htmlPath);
}

module.exports = defineConfig({
  video: false,
  screenshotOnRunFailure: true,

  screenshotsFolder: "dowody/cypress/screenshots",
  videosFolder: "dowody/cypress/videos",

  e2e: {
    baseUrl: "https://rostyslavl.github.io/k103-model-praca/",
    supportFile: false,

    setupNodeEvents(on, config) {
      on("task", {
        saveNetworkEvidence(data) {
          const dir = path.join(__dirname, "dowody", "network");

          fs.mkdirSync(dir, { recursive: true });

          const hour = String(data.expectedHour || "nieokreslona").replace(
            /[^0-9a-z-]+/gi,
            "-",
          );

          const timestamp = getRunTimestamp();

          const filename = `css-request-${hour}-${timestamp}.json`;

          fs.writeFileSync(
            path.join(dir, filename),
            JSON.stringify(data, null, 2),
            "utf8",
          );

          return null;
        },
      });

      on("after:run", (results) => {
        writeRunReport(results, config);
      });

      return config;
    },
  },
});
