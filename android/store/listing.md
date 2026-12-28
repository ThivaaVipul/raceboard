# Google Play listing

Everything to fill in, in the order Play Console asks. The pictures are in this folder.

## Create app

- App name: `Raceboard`
- Default language: English (United Kingdom)
- App or game: **Game**. Free or paid: **Free** (a free app can never become a paid one)

## Store listing

**Name** (30 letters at most): `Raceboard: Tuk-Tuk Typing Race`

**Short description** (80 at most):

> Type to drive your tuk-tuk through Sri Lanka. Race friends with just a link.

**Full description** (4000 at most):

> Type the words and your tuk-tuk drives. Type fast and it flies. Slip, and it stalls while everybody overtakes.
>
> Raceboard is a typing race through Sri Lanka, made for a phone keyboard. Race three drivers who are about as fast as you, or send a link and race your friends.
>
> WAYS TO PLAY
> • Race: Colombo's sea front, the hills of Kandy, Galle fort, Jaffna, and more towns to open
> • Chase: a private bus, a pack of dogs or a hungry elephant is right behind you
> • Egg delivery: trays of eggs on the roof, a hen on top, and every slip breaks a few
> • Firework show: every clean word fires a rocket over the sea
> • Daily race: one text a day, the same for everybody
> • Road trip: eight towns, eight stamps, rivals who get faster
>
> WITH FRIENDS
> • Send a link and race together, up to a whole tournament
> • Honk at each other. Every tuk has its own horn
> • Send a race you are proud of and see who can beat it
>
> YOUR YARD
> • It fills up with cups, chickens, flowers and lanterns as you play
> • Cook with Amma, make paper lanterns with Thatha, teach your parrot to talk
> • The sky follows the real time of day, and sometimes it rains
>
> Race in English, or in Tanglish or Singlish, written the way people chat.
>
> No ads, no account, nothing to buy. Playing alone also works without internet once the game has been opened.

**Pictures:** `icon.png` (app icon), `banner.jpg` (feature graphic), `phone-1` to `phone-8` (phone screenshots, in that order).

**Category:** Game, Word. **Email:** the address players and Google can write to. It is shown in public. **Website:** `https://raceboard.web.app`

## App content

| Question | Answer |
| --- | --- |
| Privacy policy | `https://raceboard.web.app/privacy/` |
| Ads | No |
| App access | Everything is available without special access |
| Target age | 13 and over: tick 13-15, 16-17 and 18 and over |
| News, health, finance, government | No |
| Advertising ID | No |

### Content rating

Category: Game. No violence, fear, sex, gambling, drugs or bad language. Two answers are **yes**:

- Players can interact or share what they write: names in a room, reactions, and the line taught to a parrot, all through links they send themselves.
- There is no chat, no public list of players and no way to meet strangers in the game. Say so if a text box asks.

No location is shared, and nothing can be bought.

### Data safety

- Does the app collect or share user data? **Yes**. Everything is encrypted on its way: **yes**.
- Collected: **Name** (the one typed for friends; it does not have to be real), **Other user IDs** (a random number from Firebase for rooms and gifts), **Other actions** (progress in a room, reactions and gifts).
- For each: collected, not shared with other companies; optional, because playing alone needs none of it; purpose: app functionality.
- Can people ask for deletion? **Yes**, by email.
- Not collected: location, contacts, photos, messages, contents of what is typed, advertising ID, crash reports.

## Upload

1. Test and release > Testing > Closed testing > Create new release.
2. Upload `raceboard.aab` from the newest signed run of the **Android** workflow.
3. Release notes: `The first Raceboard for Android.`
4. In Test and release > App integrity > App signing, copy the **SHA-256 certificate fingerprint of the app signing key**. It goes into `.well-known/assetlinks.json`, next to the one of the upload key. Until then the app shows an address bar at the top.
