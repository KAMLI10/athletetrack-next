# AthleteTrack

End-of-studies project (PFE): a web platform that connects gyms, swimming pools and sports clubs with their managers, coaches and athletes.

## Features

- Search for clubs and sports places near you, with map views
- Weekly class planning for each club (times, mixed / women / men, availability)
- Join requests that the club accepts or rejects
- Coach assignment by the club
- Training and nutrition plans written by the coach
- Progress charts and session feedback
- Private chat between athlete and coach, and notifications
- Light and dark modes, with a colour theme for each role

## Technology

Next.js 16, React 19, TypeScript, Tailwind CSS, MongoDB with Mongoose, Zod, Leaflet and OpenStreetMap. Hosted on Vercel.

## Run it on your computer

You need Node.js 20.9 or newer and a MongoDB database (a free MongoDB Atlas cluster works).

1. Install the packages: `npm install`
2. Create a file named `.env.local`:

   ```
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=a-random-text-of-at-least-32-characters
   ```

3. Start the site: `npm run dev`, then open http://localhost:3000

Never upload `.env.local`: it contains your secrets.

Optional: `NEXT_PUBLIC_GOOGLE_MAPS_KEY` uses the official Google Maps Embed API. `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 characters or more) are used by `npm run create-admin`.

## Tests

```
npm test
```

## Current limits

- The administrator page is a demonstration only: club verification and moderation are not built.
- There is no reset for a forgotten password.
- Repeated login and form submissions are not limited.

## Deployment

**Live website:** https://athletetrack-next.vercel.app

- The Next.js application (pages and API) is hosted on Vercel. My instructor allowed another host instead of Microsoft Azure.
- The data is stored in MongoDB, with Mongoose.
- The database address and the JWT secret are environment variables. They are never in the code.
- To check that the database is connected: https://athletetrack-next.vercel.app/api/health

## What I learned at GOMYCODE

The bootcamp took me from HTML and CSS to full-stack development with React, Next.js, Node.js and MongoDB. I used these skills to build AthleteTrack alone, from the design to the database.

I feel ready for the next step: an internship or a first project as a full-stack developer. I want to keep improving in testing and security.
