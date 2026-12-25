# Companion With The Poor

A modern public website for Companion With The Poor, Inc. Content comes from the current public site at [companionwiththepoor.org](https://companionwiththepoor.org/). The layout is a new design, with a full-bleed hero, impact numbers, program pages, stories, teams, partner paths, and giving instructions.

This project is a new site. It does not replace the live WordPress site until the office decides to publish it.

## Run

```bash
npm install
npm run dev
```

## Pages

- Home
- About
- Programs: Church Planting, Youth Mobilization, Livelihood, Spiritual Formation
- Community
- Teams
- Partner
- Donate
- Contact
- Stories: Yuri and Mylene
- Admin: `/admin`

## Admin

Open `/admin` and sign in with:

- Username: `Admin`
- Password: `Admin123`

The editor uses plain labels for colors, photos, page text, team profiles, programs, stories, and giving information. Open **Missionaries** to edit every profile, including the Board of Trustees, leadership, families, singles, teams, and departments. Open **Teams** and click **Add a department** to create a new department on the Teams page. Choose a sidebar section, then use the dropdown to pick the one item you want to edit. Each tab supports create, read, update, and delete: add a new item, open it, change the fields, or delete it. Open **Photo library** to upload many photos at once. On any photo field, use **Choose from library**, **Upload photo**, or **Replace photo**, and **Remove photo** to clear it. For each photo except the logos, click the preview or use Top, Center, Bottom, and the sliders to choose which part stays visible. The home banner photos change every 10 seconds. Press **Ctrl+Z** to undo the last change, including typing, photo uploads, adds, and deletes. Press **Ctrl+Y** to redo. **Save changes** keeps a draft in this browser. **Publish** sends the ready website to Firebase. Use **Restore original** to return to the starting content.

## Firebase

This site uses the Firebase project `cwtp-companion`. Copy `.env.example` to `.env.local` if the local keys are missing. Firestore holds the published site in `site/content`. In `/admin`, **Publish** writes that document after Email/Password Authentication is enabled for `admin@cwtp-companion.firebaseapp.com`. Uploaded photos go to Storage under `media/` when the Storage bucket is available, and they are listed in the `media` collection. Seed photos stay in `/media` on the website.

Philippine giving uses the BDO account from the current public Donate page. United States and Canada gifts go to [cwtpusa.org](https://cwtpusa.org/). The Community page starts with the missionary teams published on the current Leadership Council page. Confirm the bank account, team roster, community list, ministry numbers, and any missionary profile details with the office before launch. The live Partner page mentions a visiting-team form, but no public form file is available, so this site asks visitors to email or call the office.

The contact form opens the visitor’s email app. It does not send mail by itself.
