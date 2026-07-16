# Insta-Reminder

A minimalist, high-fidelity browser notification scheduler built to automate posting schedules, daily alerts, and task tracking. Crafted with a premium dark interface using **React 19**, **Vite**, **TypeScript**, and **Tailwind CSS v4**.

---

## Core Features

- **Predefined Task Presets**: Bootstraps automatically with standard schedule profiles (`bs`, `dt and tas`, `gt and mms x3`, `mic`) on first load.
- **Native OS Notifications**: Leverages the HTML5 Web Notification API to send system-level alerts that display even when the browser is minimized.
- **Global Mute Mechanism**: Instant toggle to mute/unmute notification events without losing scheduled entries.
- **Live CRUD Control**: Seamless, inline editor to instantly add, modify, or void alerts on the fly.
- **Local Storage Synchronization**: Auto-serializes all configurations to `localStorage` for complete offline persistence across sessions.
- **Minimalist Typography**: Custom responsive dark theme featuring clean typography, styled time inputs, and smooth micro-interactions.

---

## Architecture & Design Decisions

### Web Notification API Lifecycle
The scheduler queries `Notification.permission` upon mounting. Alerts are only pushed when permission is explicitly granted by the user and the system is not muted.

> [!IMPORTANT]
> Modern web browsers restrict the Notification API to secure contexts (HTTPS) or localhost. For production deployments, ensure an SSL certificate is configured.

### Scheduler Precision
A lightweight checking loop runs every 10 seconds, comparing the user's local system time against the active schedules. When a match is found, the system registers the notification event and stamps the reminder with `lastNotifiedDate` to prevent redundant triggering within the same calendar minute.

---

## Getting Started

### Prerequisites

Ensure you have Node.js (v18+) and npm installed. Alternatively, you can use Bun since the lockfile is already prepared in the project.

### 1. Installation

Install the package dependencies:
```bash
npm install
```
*Or if using Bun:*
```bash
bun install
```

### 2. Local Development

Spin up the local Vite development server:
```bash
npm run dev
```
*Or if using Bun:*
```bash
bun run dev
```

Open `http://localhost:5173` in your browser.

### 3. Production Compilation

Compile the TypeScript assets and package the bundles:
```bash
npm run build
```
*Or if using Bun:*
```bash
bun run build
```
The output bundle will be written to the `dist/` directory, ready to be served by any static hosting provider.
