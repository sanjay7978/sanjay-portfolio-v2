# Phase 1 sign-off kit

Step 1.8 needs three things only Sanjay can do: measure frame times in a normal browser, try the hero on a real phone, and watch one first-time viewer use it. Record the results in `docs/HANDOFF.md` (Measurements) and say "approved" or what to change.

## 1. Run it

```bash
cd ~/Desktop/"sanjay_2 portfolio"
nvm use
npm run dev -- --port 3100 --hostname 0.0.0.0
```

Open http://localhost:3100 in a normal browser window (not an automated one: those cap frame rates).

## 2. Measure frame times (Mac)

For each row, open the URL, wait for the opening to finish, then type about ten characters into the field at a normal pace. Read **median ms** from the panel in the top-right corner while the wave runs. Do it three times and write down the middle value.

| Browser and version | URL | Viewport | Median frame ms while typing | Feels smooth? |
|---|---|---|---|---|
| Chrome | `/?tier=3&stats` | full screen | | |
| Safari | `/?tier=3&stats` | full screen | | |
| Chrome | `/?tier=2&stats` | full screen | | |
| Chrome | `/?stats` (automatic tier) | full screen | | |

Budget at High tier on the M3: the frame should stay under about 16.7 ms (60 fps). The panel also shows the tier, the device pixel ratio and whether the loop is asleep at rest; it should say asleep once nothing moves.

## 3. Try it on a phone

1. Put the phone on the same Wi-Fi as the Mac. Find the Mac's address: System Settings → Wi-Fi → Details → IP address.
2. Open `http://<that address>:3100/?stats` on the phone.
3. Check: the input and its privacy line are visible without scrolling; typing with the keyboard open still shows the result line and hex changing; the field responds to a press-and-hold; scrolling still works when you swipe across the field.
4. Write down the phone model, browser and the median frame ms.

## 4. One first-time viewer

Show someone who has not seen the site the phone hero, without explaining anything. Then:
1. Ask them to change one letter.
2. Ask what changed, and what it tells them about Sanjay's work.

Write down their words. If they did not notice the input or could not say what changed, the hero needs another pass before Phase 2.

## 5. Look and decide

Review screenshots are in `docs/shots/phase1-review/` (the DOM hero) and `docs/shots/phase1-stills/` (the 3D field). The decisions waiting for this sign-off:
- Type: Archivo and Chivo Mono (D-009)
- Palette and Heat Blue (D-010, D-041)
- The mark from `sha256("sanjay")` (D-021)
- The hero's look: a pool of light on a titanium relief (D-040)
- The questions still open in `docs/HANDOFF.md`
