# Muzamil Alfatih: portfolio

A personal portfolio in Arabic and English, with a private dashboard that manages its content.

- **Site:** projects with a details page each, about, skills, CV download, contact form, dark and light themes. Arabic is at `/`, English at `/en`.
- **Dashboard (`/admin`):** projects and their order, images, about, skills, CV and visitor messages. One account, no sign up.

Built with Next.js, TypeScript, Tailwind CSS, Prisma, MySQL, next-intl and Better Auth.

## Run it locally

Needs Node.js 22 or newer and a MySQL or MariaDB database.

```bash
cp .env.example .env   # then fill in the values
npm install
npx prisma migrate deploy
npm run dev
```

On the first start the server adds the starting content and the dashboard account. `npm run typecheck` and `npm run lint` check the code.

## How it works

- **Uploads are stored in the database**, because every deployment on the host starts from a new folder. `/files/[id]` serves them.
- **The dashboard account follows `ADMIN_EMAIL` and `ADMIN_PASSWORD`.** Change the password there and restart; old sessions are closed.
- **`npm run build` applies database migrations first**, so the database must be reachable while building.
- **Email notice for new messages is optional.** Set `SMTP_HOST`, `SMTP_USER` and `SMTP_PASSWORD`, and if needed `SMTP_PORT` (465) and `NOTIFY_EMAIL`.

Deployment steps, in Arabic: [DEPLOY.md](DEPLOY.md).
