# Contributing to Helios 3D / Contribuire a Helios 3D

Thank you for your interest in improving **Helios 3D**! Both English and Italian contributions are welcome.

---

## English Guidelines

### Development Workflow
1. **Fork** the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Install dependencies** using Node.js 22 LTS (`nvm use`):
   ```bash
   npm install
   ```
3. **Follow project standards:**
   - Write all source code, identifiers, and concise inline comments in **English**.
   - Keep **100% bilingual parity (`it` and `en`)** in `src/data/i18n.ts`, `src/data/solarSystemData.ts`, `src/data/atlasData.ts`, and `src/data/quizData.ts`.
   - Cite authoritative sources (**NASA**, **JPL**, **ESA**, **IAU**) for any scientific or mission data updates.
   - Never introduce `TODO`/`FIXME` placeholders, explicit TypeScript `any` types, or `backdrop-blur` over the WebGL canvas.
   - Add or update unit tests in `src/utils/*.test.ts` for any logic, astronomy, or camera change.
4. **Run the full verification gate** before opening a Pull Request:
   ```bash
   npm run check
   ```
   This runs `npm run lint` (`tsc --noEmit`), `npm test`, and `npm run build`.

---

## Linee Guida in Italiano

### Flusso di Sviluppo
1. Esegui il **fork** del repository e crea un branch dedicato da `main`:
   ```bash
   git checkout -b feat/nome-funzionalita
   ```
2. **Installa le dipendenze** con Node.js 22 LTS (`nvm use`):
   ```bash
   npm install
   ```
3. **Rispetta gli standard del progetto:**
   - Scrivi codice, identificatori e commenti tecnici concisi in **inglese**.
   - Mantieni la **parità bilingue al 100% (`it` e `en`)** nei cataloghi e nelle traduzioni.
   - Verifica sempre i dati scientifici su fonti ufficiali (**NASA**, **JPL**, **ESA**, **IAU**).
   - Non lasciare segnaposto `TODO`/`FIXME` né tipi `any` espliciti in TypeScript.
   - Aggiungi o aggiorna i test automatici in `src/utils/*.test.ts`.
4. **Verifica tutto prima di aprire la Pull Request:**
   ```bash
   npm run check
   ```
