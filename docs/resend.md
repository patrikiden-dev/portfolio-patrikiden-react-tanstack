# RESEND

## Install ReSend with pnpm


```bash
pnpm add resend
```

## Add ReSend Key in .env

```env
RESEND_API_KEY=re_xxxxxxxxx
```

## Create a Test Send Email Script

```ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'Acme <onboarding@resend.dev>',
  to: ['delivered@resend.dev'],
  subject: 'Hej världen',
  html: '<strong>Det fungerar!</strong>',
});
```