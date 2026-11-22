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
