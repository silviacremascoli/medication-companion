# Medication Companion

An accessible, privacy-first web application that helps people manage their daily medication: a clear daily schedule with missed-dose indication, one-tap intake confirmation, a personal medication plan, and an adherence overview (7 or 30 days, switchable) with an exportable summary for doctor visits. Light and dark mode
included.

Built with React and TypeScript, on top of my own open-source component library, [@silviacremascoli/core-ui](https://github.com/silviacremascoli/core-ui-library) (framework-agnostic components with React, Vue and Twig bindings and a [Storybook](https://storybook-components-library.netlify.app)). Every button, card, input, select, checkbox, fieldset and modal in this app is a core-ui component.

**Live demo:** https://your-medication-companion.netlify.app/

## Why this app

Medication adherence is one of the most consequential everyday problems in digital health: around half of patients with chronic conditions do not take their medication as prescribed, and the consequences range from avoidable relapses to hospitalisation. The people most affected, older adults and people managing several medications, are exactly the users who are least served by complex, account-based, ad-funded health apps.

### Persona

**Anna, 68**, takes three medications at fixed times of the day. She does not want notifications, accounts or gamification; she wants a screen she can glance at in the morning, confirm what she has taken, and show to her daughter or her pharmacist when asked, "Have you been taking it regularly?"

Design consequences drawn from this persona:

- Large text, high-contrast colours and large touch targets, since many users in this group have reduced vision or dexterity.
- No login and no cloud: data never leaves the device. Trust is the primary feature of any health application.
- A daily view that answers "what do I still have to take today?" at a single glance.
- A 7- or 30-day adherence overview (switchable in the view) framed as a reflection aid for conversations with care professionals, not as a score or a game — with a one-click export of a plain-text summary to bring to the next appointment.
- A missed-dose indicator: scheduled times that have passed without a confirmation are marked "Missed" in the daily view, so the screen always answers "what do I still have to take today?" honestly.

## Accessibility

Accessibility is a requirement, not a feature. The application targets WCAG 2.1 AA, and the underlying component library was built with the same standard:

- Semantic HTML throughout: buttons are buttons, dialogs are dialogs.
- A "Skip to main content" link as the first focusable element, and a visible `:focus-visible` ring on every interactive element inside the app.
- Full keyboard operability; the core-ui Modal closes with `Escape` and on outside click, and manages body scroll while open.
- Light and dark mode via a header toggle (persisted in `localStorage`, defaulting to the OS `prefers-color-scheme`), both built on the same theme tokens so contrast holds in either mode.
- Screen reader support: intake confirmations are announced through an `aria-live` region without stealing focus; the adherence bars expose their values through `role="progressbar"` and accessible labels; library inputs associate labels, error messages and hints via `aria-describedby`.
- Form groups use the library's `Fieldset` component, so the "Scheduled times" group in the medication form is a real `<fieldset>` whose `<legend>` is announced as the group name; each time row carries a unique accessible name ("Time 1", "Time 2", …) backed by a stable row id, so names stay attached to the correct row when times are added or removed.
- Touch and click targets meet the WCAG 2.2 minimum of 24 × 24 px on all interactive controls; standard buttons render around 40 px tall, and enlarging targets to the 44 × 44 px AAA guideline is a deliberate next iteration for the older-adult persona.
- Colour combinations checked for WCAG AA contrast; a taken intake reads "Taken", so colour is never the only carrier of information.
- `prefers-reduced-motion` is respected.

## Data privacy

There is no backend and no tracking. All data is stored in the browser's `localStorage` on the user's own device, and a "Clear all data" action removes it permanently. For a health application, this local-first design is a deliberate statement. The data model is documented against FHIR R4
(`Medication`, `MedicationRequest`, `MedicationStatement` — see
`src/types.ts`), so the local schema maps cleanly onto health-data standards if a backend is ever added.

## Architecture

```
src/
  app/           Application-level components (aria-live toast)
  lib/           Framework-free helpers, fully unit-tested: localStorage hook, date utilities, adherence calculations, missed-dose rule
  features/
    today/       The daily schedule with one-tap intake confirmation
    medications/ The personal medication plan (add, edit, remove)
    overview/    The adherence reflection view (7 or 30 days)
  App.tsx        Application shell, state management, navigation
```

Every interactive element is a core-ui component: Button (navigation, actions), Card (sections), Input and Label (form fields), Select (medication form), Fieldset (the scheduled-times group), Checkbox (intake confirmation), Modal (add/edit dialog). The component library is a direct GitHub dependency in `package.json`, so the app doubles as a real-world consumer of the library and its Storybook-documented components.

## Testing

The domain logic is unit-tested with [Vitest](https://vitest.dev) (`npm test`): the date utilities (ISO formatting, day ranges, weekday and day-part labels), the adherence calculations (per-day aggregation, rounding and the 100% cap), and the missed-dose rule, including its boundary case — a dose due in the current minute is still open, and is reported "Missed" only from the next minute on. The rules live as small pure functions in `src/lib/`, so the tested code is exactly the code the views run.

## Getting started

```bash
npm install             # installs core-ui-library from GitHub
npm run dev             # start the dev server
npm run build           # type-check and build for production
npm run preview         # preview the production build
npm test                # run the unit tests
npm run update:core-ui  # pull the latest core-ui-library from the main branch
```

## Roadmap

Possible next steps, in line with a user-centred process:

1. Usability evaluation with real users in the target group (older adults, informal caregivers), and iteration on the findings.
2. Localisation into German and Italian; the UI text is already isolated for this purpose.
3. Optional reminders (via device notifications) designed so that they remain strictly opt-in.
4. An appointment preparation view: a structured summary the user can bring to their next doctor's visit — partially shipped as the exportable summary on the Overview page.

## Relation to digital health research

This prototype was built as a job application project for the Digital Healthcare Solutions group at JOANNEUM RESEARCH. It addresses the same space as their applied projects: supporting people in their daily health routine, where small, well-designed interactions between clinical contacts have the largest cumulative effect. The daily self-management perspective complements their work on nursing and care processes (N!CA) and personal health data (EXPEHDIA).

## License

MIT — see [LICENSE](LICENSE).
