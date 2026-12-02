# AGENTS.md


## Project Overview

Buku Uang is a personal finance management.

## Tech Stack

- Typescript
- React
- Tailwindcss
- ShadcnUI
- pnpm

## Project Structure

```md
src
├── app
│   └── pages
│       ├── auth
│       └── dashboard
│           ├── account
│           ├── analytic
│           ├── budget
│           ├── category
│           ├── setting
│           ├── transactions
│           └── user
├── assets
├── components
│   ├── layout
│   ├── seo
│   └── ui
├── config
├── features
    ├── account/
    │   ├── api/
    │   └── components/
    ├── analytics/
    │   ├── api/
    │   └── components/
    ├── auth/
    │   ├── api/
    │   └── components/
    └── <feature>/
        ├── api/
        ├── components/
    ...
├── hooks
├── lib
└── types
```

#### `app/`

This directory contains pages such as dashboard pages, not-found pages, error pages, and etc.

#### `assets/`
This directory used for storing .svg, .png, or related icon or image.

#### `components/`
- You can create custom components, layout, animation component in this directory.
- Don't create page in this directory.

#### `components/ui`
This directory for ShadcnUI components.

#### `config/`

Only contains app configuration such as env, paths, etc.

#### `features/`

These are features directory. Where feature api and it is component live together. API may call inside components.  

For example:

#### `features/<feature>/components`
feature components such as show list, add a new item, show table, and etc

#### `features/<feature>/api`

- call the APIs data from Backend. Create separate file for each API request.
- create response from api in src/types/response.ts

#### `hooks/`

Your custom hooks.

#### `types/`

- Base API response
- Create response here.

## Design System

- Follow `DESIGN.md` for all Frontend UI implementations.
- Reuse existing design tokens, typography, and spacing.
- Follow existing shared component patterns.
- Do not introduce inconsistent visual styles.

## Safety

- Do not run test until I need that.
- Do not create test until I need that
- Never expose secrets or credentials.
- Do not modify environment files unnecessarily.
- Do not commit or push changes unless requested.
