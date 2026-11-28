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
    ├── budget/
    │   ├── api/
    │   └── components/
    ├── category/
    │   ├── api/
    │   └── components/
    ├── transaction/
    │   ├── api/
    │   └── components/
    └── user/
        ├── api/
        ├── components/
├── hooks
├── lib
└── types
```

`app`

This directory contains pages such as dashboard pages, not-found pages, error pages, and etc.

`assets`
This directory used for storing .svg, .png, or related icon or image.

`components`

- ShadcnUI components
- You can create custom components, layout, animation component in this directory.
- Don't create page in this directory.

`config`

Only contains app configuration such as env, paths, etc.

`features`

These are features directory. Where feature api and it is component live together. API may call inside components.  

For example:

```md
`features/components`: feature components such as show list, add a new item, show table, and etc.
`features/api`: call the api data from backend. Create separate file for each api request.
```

You can also create request format in this directory.


`hooks`

Your custom hooks 

`types`

- Base API response
- Contains Responses format type from Backend.
- Other custom types where you can call everywhere.

## Design System

- Follow `DESIGN.md` for all frontend UI implementations.
- Reuse existing design tokens, typography, and spacing.
- Follow existing shared component patterns.
- Do not introduce inconsistent visual styles.


## Safety

- Do not create test until I need that
- Never expose secrets or credentials.
- Do not modify environment files unnecessarily.
- Do not commit or push changes unless requested.
