# Security Policy / Politica di Sicurezza

## Supported Versions / Versioni Supportate

| Version | Supported |
| :--- | :--- |
| `1.x` (`main`) | :white_check_mark: Yes / Sì |
| `< 1.0` | :x: No |

## Security Architecture (English)

**Helios 3D** is designed as a 100% static, client-side, offline-first Progressive Web App:
- **Zero Secrets:** No API keys, tokens, or backend credentials are used or embedded in the client bundle.
- **Zero Telemetry:** No analytics, tracking scripts, or third-party data exfiltration exist in the application.
- **Safe Rendering:** All UI content is rendered through React's built-in escaping with zero `dangerouslySetInnerHTML` calls.
- **Dependency Hygiene:** Automated weekly dependency monitoring is configured via GitHub Dependabot (`.github/dependabot.yml`).

### Reporting a Vulnerability

If you discover a security vulnerability, **please do not open a public GitHub issue**.
Instead, report it privately using **GitHub Private Vulnerability Reporting** under the **Security → Advisories** tab of this repository.

Please include:
1. A clear description of the vulnerability and affected files.
2. Steps to reproduce or a minimal proof of concept.
3. Potential impact and any suggested remediation.

We aim to acknowledge reports within **72 hours** and provide a resolution timeline shortly thereafter.

---

## Architettura di Sicurezza (Italiano)

**Helios 3D** è progettata come Progressive Web App 100% statica, client-side e offline-first:
- **Zero Segreti:** nessuna chiave API, token o credenziale backend è presente nel codice client.
- **Zero Telemetria:** l'app non invia dati di tracciamento né include script di profilazione.
- **Rendering Sicuro:** tutta l'interfaccia è resa tramite React senza iniezioni HTML non sanitizzate.
- **Aggiornamento Dipendenze:** il monitoraggio settimanale delle dipendenze è automatizzato tramite GitHub Dependabot.

### Segnalare una Vulnerabilità

In caso di vulnerabilità di sicurezza, **non aprire una Issue pubblica**.
Utilizza la funzione privata **GitHub Private Vulnerability Reporting** nella scheda **Security → Advisories** del repository, descrivendo l'impatto e i passaggi per riprodurre il problema.
