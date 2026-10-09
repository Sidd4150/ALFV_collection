This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Database migrations and verification

Use `npx prisma migrate deploy` to provision a fresh database or upgrade a database
that matches the committed migration history. The `20260929000000_complete_schema`
migration supplies previously missing tables and columns. If an existing database
was changed using `prisma db push`, compare its schema first and reconcile the
migration history; do not blindly apply or mark the migration as completed.

Run `npm test`, `npm run lint`, and `npx tsc --noEmit` before deployment.
The redirect guard follows the [Next.js navigation guidance](https://nextjs.org/docs/15/app/api-reference/functions/use-router).

Account deletion rolls back application-data deletion when Supabase returns an
error. The two services do not share a distributed transaction: if Supabase deletes
the identity but the database commit then fails, support must reconcile the remaining
application record using the server error log.
