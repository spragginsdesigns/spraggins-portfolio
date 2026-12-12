# Google Business Profile: Spraggins Designs

Reference for anyone (human or agent) touching the Spraggins Designs Google
Business Profile (GBP). The profile is the second thing a Fresno business owner
sees after a pitch, right after spragginsdesigns.xyz, so it has to match the
site and the pitch exactly. Owner dashboard checked December 11, 2026.

## December 11, 2026 owner check

The owner panel shows the September post as rejected. The blank post editor opens, but
that alone cannot establish whether posting has been restored. No later clearance was
found in the two connected inboxes. No changes were submitted during this check.

[Prepared description, six existing services, two proposed services and photos](google-business-copy.md)
are separate from the existing values below. Apply changes one at a time after clearance.
The visible services and the website agree on $299 to build and $19 a month to host.
The rejected September post quoted $379. Do not reuse that post.

## The profile

| Field | Value |
|-------|-------|
| Business name | Spraggins Designs |
| Type | Service-area business, no storefront address |
| Primary category | Website designer |
| Additional category | Graphic designer |
| Phone | (559) 818-0467 (call and SMS) |
| Website | https://www.spragginsdesigns.xyz/local-websites |
| Service area | Fresno, Clovis, Madera, Sanger (CA) |
| Main hours | Monday to Friday, 9:00 AM to 5:00 PM (Friday online service hours incorrectly show 24 hours) |
| Opening date | January 12, 2020 (see "Known inconsistencies") |
| Public share link | https://share.google/4dXY6UKSVBh3YUIvT |
| Social profiles | LinkedIn, YouTube (shadowgaming99), X (Shadow_Gaming99) |
| Managed by | Austin's Google account (the one signed into Chrome on the dev PC) |

The share link is also stored as `googleProfileUrl` in `src/lib/local-websites.ts`
and rendered as a chip in `src/components/local-websites/CredibilityStrip.tsx`,
plus listed as `sameAs` in the ProfessionalService JSON-LD on `/local-websites`.

### Description visible December 11

> Spraggins Designs builds websites for local businesses in Fresno, Clovis, and
> the surrounding area: auto shops, dental offices, landscapers, law offices,
> contractors, and other small businesses. Every site is built from the listings
> and photos you already have, so there is nothing to write from scratch. Sites
> are designed for the phone first, set up to show up on Google, and include
> your own domain, hosting, SSL, and a contact form that emails you. Most sites
> are ready to review the same day and live within a day, with no contract. Led
> by Austin Spraggins, a Fresno software engineer who has been building websites
> for local businesses for almost 10 years. Call or text to get started.

Keep prices, links and phone numbers out of the description.

### Services (under Website designer)

Google-suggested services that were already on the profile: Application
development, Mobile app development, Website Design, Website Development,
Branding, Marketing, Social Media, Web Designer And Web Developer.

Custom services added 2026-09-11 (prices are allowed here):

| Service | Price | Description |
|---------|-------|-------------|
| Small business website, live in a day | $299 fixed | A full website for your Fresno business, built from your Google listing, photos, hours, and services. Mobile first, set up for Google, with a contact form that emails you. Draft to review the same day, live within a day. Monthly hosting covers your domain, SSL, and the form. No contract. |
| Website hosting with domain, SSL, and contact form | $19 fixed | Monthly hosting for a site I built. Covers your domain name, hosting, SSL (the padlock in the address bar), the contact form that emails you, and keeping the site online. Month to month, no contract, cancel any time. |

## Single source of truth

Software services and the separate small business website package (price, phone, hosting, copy) live in `src/lib/local-websites.ts`.
When any of it changes, update the site constants first, then bring the profile
in line in the same session. The two must never disagree, because the pitch,
the demo footer, the site, and the profile all quote the same numbers.

## Posting restriction reported September 11, 2026

An Update post published 2026-09-11 was rejected for violating the posts
content policy (Google email, Routing ID DPNB), and Google turned off posting
for the profile. The rejected text included a phone number and prices. Google did not identify the exact trigger.
The separate category rejection cited a change of business identity.

**Appeal:** Austin handles appeals personally. Do not file from an agent.
Do not make further profile edits until the appeal clears.
For a US business, [Google’s appeal instructions](https://support.google.com/business/answer/13597551?hl=en)
direct restricted media issues to [Contact us](https://support.google.com/business/gethelp).
The rejected post was still present in the dashboard in December. Do not say it was deleted.

## Rules for any future edit

Keep these project rules in place.

- **Posts:** no phone number, no email, no "call or text" in the body. The
  profile's Call button covers that. One link, through the post button, never
  pasted in the text. Prices only in Offer-type posts. Plain sentences, no all
  caps, no urgency, no stacked selling points.
- **Description:** no prices, no URLs, no phone numbers. Max 750 characters.
- **Categories:** keep Website designer primary. Do not add Engineer, Software
  company, or anything Google already rejected. Google rejected the September category edit as a change of business identity.
- **Services:** prices belong here. Keep names under 120 characters and
  descriptions under 300.
- **Hours:** if main hours change, change the online service hours to match.
- **One change at a time.** Check the result before moving to the next field. Keep pending edits separate from published values.

See Google’s [business information guidelines](https://support.google.com/business/answer/3038177?hl=en),
[services guidance](https://support.google.com/business/answer/9455399?hl=en)
and [photo requirements](https://support.google.com/business/answer/6103862?hl=en).

## How to edit the profile

There is no API path. The Business Profile API requires Google approval per
project and this account does not have it. All edits are done in a signed-in
Chrome session.

1. Open `https://www.google.com/search?q=spraggins+designs` in Chrome while
   signed in as the managing account. The "Your business on Google" merchant
   panel appears above the results.
2. Use the panel buttons: Edit profile (name, category, description, contact,
   location, hours), Edit services, Posts, Photos, Read reviews.
3. Check the current value and any pending or rejected status in the owner panel, then verify the public result independently.

### Notes for agents driving Chrome

Use the official Chrome extension. The owner dialogs are inside an iframe. The December
check could read them with a frame locator, including the service prices, hours, logo
and cover slots. Inspect the live UI before each action. Leave category settings alone.

## Known inconsistencies

- The existing X link leads to an unavailable account. The YouTube channel has a new handle.
- Friday online hours differ from main hours. See the proposed corrections in the copy file.
- There is one older blue brand image in the gallery. Both the logo and cover slots were empty.
- The opening date is distinct from years of professional experience. Leave it unchanged without direct evidence.
- Preserve the four verified cities. There is no evidence to support expanding the service area.

## History

- Before 2026-09-11: description was a generic 2020-era blurb mentioning
  e-commerce; website pointed at the homepage; hours "open with no main hours";
  service area Fresno only; one 2022 COVID "working remotely" post; rejected
  category edits sitting in the queue.
- 2026-09-11: description, website, categories, hours, service area, and two
  priced services updated; COVID post deleted; offer post published and then
  rejected, which disabled posting. Site commits 6224e22 and 691144a added the
  /local-websites page and the profile link.
