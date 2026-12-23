This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

The site needs Node.js 24. `package.json` sets this under `engines`, and Vercel follows it.

`package.json` also keeps `jwks-rsa`, a package Firebase uses to check student logins, on version 3 (under `overrides`). Version 4 needs `jose` 6, which Vercel's servers can't load, so the lesson videos stop working there. Keep this override until a newer `firebase-admin` no longer needs it.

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

## Admin Panel

Courses and categories are managed at `/admin`. Nothing on the public site links to it.

Choose the username and password before the first login, or any time you want to change them:

```bash
npm run admin:setup
```

This saves the username and a hash of the password in `.env.local`, and logs out anyone who was signed in. On a hosting service, add the three `ADMIN_` values from that file to its environment variables.

A course's price is in Sri Lankan rupees, and 0 makes it free. To discount it, type a percentage or the discounted price in the course form, and the other is worked out. The site then shows the discounted price, the normal price crossed out and the percentage off. Clear the discount to go back to the normal price.

## Database

Categories, courses and uploaded images are saved in Firestore. To connect it:

1. In the [Firebase console](https://console.firebase.google.com), create a Firestore database in production mode.
2. Under Project settings, Service accounts, choose **Generate new private key**.
3. Run this and drag the downloaded file into the window:

```bash
npm run firebase:setup
```

This saves the key as `FIREBASE_SERVICE_ACCOUNT` in `.env.local`, and copies the courses from `data/store.json` if the database is empty. Restart the site, and delete the downloaded file: anyone who has it can change the database. On a hosting service, add `FIREBASE_SERVICE_ACCOUNT` to its environment variables.

Keep Firestore's security rules closed to everyone. The site uses the private key on the server, which the rules don't limit.

Pictures are made smaller in the browser and kept in Firestore, because Firebase's file storage needs its paid plan. To keep them somewhere else, change the image functions in [`lib/store.ts`](lib/store.ts).

## Student Login

"Log in", "Join Us" and "Enroll Now" open a popup that uses Firebase Authentication. Until it is connected, the popup says that login isn't ready.

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. Under Authentication, Sign-in method, turn on **Email/Password** and **Google**.
3. Under Authentication, Settings, Authorized domains, add `localhost` if it isn't listed. Add the site's own address there before it goes online.
4. Under Project settings, General, Your apps, add a web app and copy these four values into `.env.local`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

Restart the site afterwards. On a hosting service, add the same four values to its environment variables and deploy again.

## Course Videos

Videos are kept in a [Bunny Stream](https://bunny.net/stream/) library. Its number is in [`lib/bunny.ts`](lib/bunny.ts). To connect it:

1. Upload the videos to the library. A collection for each course keeps them tidy.
2. In the library's **Security** settings, turn on **Embed view token authentication**, and add the site's addresses (and `localhost`) under **Allowed domains**.
3. Run this and paste the two keys it asks for:

```bash
npm run bunny:setup
```

This saves `BUNNY_STREAM_API_KEY` and `BUNNY_STREAM_TOKEN_KEY` in `.env.local`. Restart the site. On a hosting service, add both to its environment variables and deploy again.

In the admin panel, choose each lecture's video when you edit a course. Who can watch:

- A lecture marked **Free preview**: everyone.
- A free course: everyone who logs in. They are listed on the admin **Students** page.
- A paid course: students added on the **Students** page, after they have confirmed their email. Students buy on WhatsApp: put the number in `WHATSAPP_NUMBER` in [`lib/site.ts`](lib/site.ts).

The site signs every video link, and a link stops working after six hours.

Logged-in students see a tick beside each lesson they have watched. A lesson is ticked by itself once 90% of its video has played, and students can click the tick to add or remove it. The ticks are saved in Firestore's `progress` collection, which lists each student's watched videos by their Bunny video ID, so the ticks stay right when lessons are reordered.

### Section Tests

Each section of a course can end with a multiple choice test. In the course form, choose **Add a test (MCQ) to this section**, write each question with its four answers, and select the circle beside the correct one.

Students who can watch the whole course can take its tests. They pass with 60% of the answers right (`PASS_PERCENT` in [`lib/courses.ts`](lib/courses.ts)) and can try as often as they like. The site marks the answers on the server and only shows the right ones after passing. A passed test gets a tick in the lesson list, saved with the watched videos in `progress`. It stays passed when you change its questions later.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
