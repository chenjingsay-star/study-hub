# Study Hub

## Science tutor setup

The science page's tutor uses OpenAI's Responses API. The API key is read only by Django on the server; do not put it in a template or JavaScript file.

For local development, add these lines to the ignored `.env.local` file:

```dotenv
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

For the deployed app, add `OPENAI_API_KEY` in the Vercel project's **Settings → Environment Variables**, then redeploy. `OPENAI_MODEL` is optional; the app defaults to `gpt-4.1-mini`.

Students must sign in to use the tutor. It supports questions, feedback on PDF, PNG, JPG, or TXT work up to 3 MB, and personalized multiple-choice quizzes. Requests are limited to 20 per session per day. Uploaded work is sent to OpenAI for the requested response and is not saved by Study Hub; students should remove identifying details before uploading.

## Production sign-up database

The deployed app needs the Neon Postgres connection string as a Vercel environment variable. In Vercel, open the Study Hub project, choose **Settings → Environment Variables**, and add `DATABASE_URL` for **Production** using the existing value from the ignored local `.env.local` file. Save it, then redeploy so the new variable is available to the app. Do not paste the connection string into source files or commit it.
