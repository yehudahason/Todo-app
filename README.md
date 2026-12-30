# Frontend Mentor – Todo app

This is my solution to the [Todo app challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/todo-app-Su1_KokOW). The project is a responsive, accessible todo application built with React and TypeScript, with a focus on clean component architecture and keyboard-friendly interactions.

## Overview

### The challenge

Users can:

- Add, complete, reactivate, and delete todo items.
- Filter tasks by All, Active, or Completed.
- See how many active tasks remain and clear completed tasks.
- Reorder tasks using drag-and-drop or accessible move buttons.
- Switch between light and dark themes.
- Retain their tasks and task order after refreshing the page using localStorage.
- Use the application on mobile and desktop screens.

### Screenshot

![Screenshot of the Todo app](./screenshot.png)

### Links

- [Live demo](https://yehudahason.github.io/Todo-app/)
- [Source code](https://github.com/yehudahason/Todo-app)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/todo-app-Su1_KokOW)

## My process

### Built with

- React 19 and TypeScript
- Vite
- CSS Grid, Flexbox, custom properties, and responsive media queries
- Native HTML drag-and-drop API
- Browser localStorage API
- Vitest, React Testing Library, and jsdom
- Playwright and axe-core
- ESLint
- GitHub Pages

### What I learned

- **React component architecture:** Breaking a large todo component into focused form, row, and filter components makes the application easier to maintain and test.
- **React state management:** Using controlled inputs, state updates, and derived values for task filtering and remaining-task counts without storing redundant state.
- **TypeScript:** Defining reusable task and filter types, typing component props, and validating data loaded from storage.
- **Pure functions and immutable updates:** Separating task creation, completion, removal, filtering, and reordering from presentation makes the business logic independently testable.
- **Local storage:** Persisting tasks and their order between sessions, handling invalid saved data, and keeping the application usable when storage is unavailable.
- **Drag-and-drop:** Reordering tasks by stable IDs instead of relying on filtered array indexes and providing move buttons as an alternative to dragging.
- **Responsive CSS:** Combining Grid and Flexbox to keep task spacing consistent across screen sizes and when reorder controls are shown or hidden.
- **Theme and contrast testing:** Using CSS custom properties for theme-specific colors, checking text and focus contrast, and preventing temporary contrast failures during theme changes.
- **Accessibility:** Using semantic HTML, accessible names, ARIA states, live announcements, and focus management to support keyboard and screen-reader users.
- **Automated testing:** Combining unit tests, React component tests, real-browser interaction tests, and axe accessibility checks to catch regressions before deployment.
- **GitHub Pages deployment:** Configuring Vite's base path and asset URLs for hosting the application under a repository subdirectory.

### Accessibility

- Keyboard-operable forms, theme switch, task controls, and filters.
- Accessible checkbox states and task-specific delete and reorder labels.
- Screen-reader announcements for task changes and reordering.
- Visible focus indicators and focus restoration when tasks disappear.
- Move up and Move down buttons as a keyboard and single-pointer alternative to drag-and-drop.
- Improved contrast in both themes, forced-colors support, and reduced-motion support.
- Automated axe checks covering WCAG A/AA rules in both themes. Automated tests complement, but do not replace, manual accessibility testing.

### Project structure

```text
src/
├── components/
│   ├── Footer.tsx
│   ├── TodoFilters.tsx
│   ├── TodoForm.tsx
│   ├── TodoRow.tsx
│   └── TodoSection.tsx
├── todos/
│   ├── model.ts
│   └── model.test.ts
├── types/
│   └── types.ts
├── utils/
│   └── assetPath.ts
├── App.tsx
├── App.test.tsx
├── main.tsx
├── setupTests.ts
├── style.css
└── style.test.ts
tests/
└── browser/
    └── todo.browser.mjs
```

## Running locally

Use Node.js 22.13+ or a newer supported LTS version.

```bash
git clone https://github.com/yehudahason/Todo-app.git
cd Todo-app
npm ci
npm run dev
```

### Testing and build

```bash
# Run unit and component tests
npm run test:run

# Install Chromium for browser tests (first time only)
npx playwright install chromium

# Run production-build browser and accessibility tests
npm run test:browser

# Check code quality
npm run lint

# Create the production build
npm run build
```

The tests cover task operations, filtering, persistence, focus management, keyboard navigation, drag-and-drop, move controls, responsive layouts, color contrast, and high-contrast mode.

### Deployment

Once GitHub Pages is configured to publish from the `gh-pages` branch:

```bash
npm run deploy
```

## Author

Coded by **Yehuda Hason**.

- GitHub – [@yehudahason](https://github.com/yehudahason)
- Frontend Mentor – [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)
