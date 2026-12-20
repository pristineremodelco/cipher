# Cipher

A calculator that works the whole expression out. No ads, no account, no
network. Everything stays in the browser it runs in.

It is its own app: its own build, its own service worker, its own icon on the
home screen.

## The name

To cipher meant to do arithmetic, and in the trades it still does. It is the
right word for this one in particular: it works an expression out rather than
accumulating a running total, which is the difference between reading a sum and
adding up.

## The mark

Four operations in a square, which is what a calculator looks like from across
a room. Paper white on espresso, with equals picked out in cinnabar, so it sits
beside Almanac's crescent as one family rather than as two apps that happen to
be next to each other.

## Three surfaces

**Calculate**, **Convert** and **Tools**, one switch apart at the top of the
screen. Which one you were on is remembered, and so is the tool you were in, so
an app opened to work something out opens on it.

## What it does

- **The whole expression**, parsed rather than accumulated, so brackets and
  precedence work and the answer is there before equals is pressed
- **Scientific**: π, e, φ, log, ln, log₂, √, ∛, |x|, x², x³, x⁻¹, x!, mod, Ans,
  the trig families with their inverses and hyperbolics, degrees or radians
- **Percent that reads its neighbour**: `200+10%` is 220, because the ten means
  ten percent of the two hundred beside it. Beside a times or a divide it is a
  plain hundredth, so `200×10%` is 20
- **Memory**: MC, MR, M+, M-
- **History**: the last 200 answers, each with the working that produced it,
  filed under the day it was worked out with the time beside it. Tap the
  working to put it back on the display, or the answer to carry it into the
  next sum. Search finds an entry by its working, its answer or its note.
  **Save** keeps an entry at the top, apart from the 200, and Clear leaves it
  there; up to 100 can be saved. **Note** gives an entry a one line label, and
  **Delete** takes one entry off. Nothing expires with time: the 201st unsaved
  sum pushes the oldest unsaved one off and that is the only way one leaves,
  short of Clear or Delete. Turning history off stops new answers being
  written down and hides the list; what was already there is kept, and comes
  back if it is turned on again. All of it is kept in the browser on the
  device, and nowhere else. On a wide screen the history stays open beside
  the keypad; the History button shows or hides it
- **Hold the rub-out** to clear the lot
- **Tap the answer** to copy it
- **Tap inside the sum** to put a cursor there and change one part of it, even
  after equals. Keys and the rub-out work at the cursor. It is a setting, for
  anyone who would rather a finished answer could not be reopened by a stray tap
- A **keyboard** works: digits, `+ - * / ^ ( ) . % !`, Enter for equals,
  Backspace, Delete for the piece after the cursor, Escape to clear (or to
  close whatever is open), and the arrow keys, Home and End to move the
  cursor. Ctrl or Cmd with C copies the answer when nothing is selected, and
  with V pastes a typed sum such as `12*(3+4)` or `$1,200 x 3`; a paste
  that opens with an operator works on from the answer. Alt with 1, 2 or 3 switches
  between Calculate, Convert and Tools, Alt with H shows the history, and `?`
  lists every key. Hovering a key shows its keyboard key. Letters are
  deliberately not bound; the named functions are one tap away instead

## Converting

Eighteen categories and 127 units: length, area, volume, mass, temperature,
speed, time, data, pressure, force, energy, power, voltage, current,
resistance, frequency, angle and fuel economy.

Two layouts, chosen under Settings → Math. **Simple**, the default, has no
categories at all: two unit pickers found by typing. The top one searches every
unit there is, and reads the way people write units: plural, American,
abbreviated or misspelt, so "lbs", "liters", "feet", "kph" and "celcius" all
land. Once it is chosen the bottom one holds only what it converts to, each with
what the number comes to in it, so volts to what is answered by looking. A whole
conversion typed in one go, "5 grams to lbs", sets both units and the amount.

**Standard** lays the units out by category. Under the pair sits the same
quantity in every other unit the category holds, which is usually the thing you
did not know you wanted until it was there; tapping one makes it the unit being
converted to. The pair you used in a category is remembered, so feet to inches
stays feet to inches.

In either layout the top row is the one typed into and the bottom row is the
answer, unless **Either row** is chosen as the input row, when a tap on a row's
number moves the typing there and the conversion runs the other way. Top row
only is the default because the bottom number sits beside its unit button, and
a tap meant for one landing on the other quietly turns a conversion round.

Every factor is the exact defined value rather than one rounded off a chart: a
foot is 0.3048 metres, a pound is 0.45359237 kilograms, a US gallon is
3.785411784 litres. Readings are shown to eight significant figures rather than
to a fixed number of decimal places, because a conversion is a measurement and
not a sum: twelve feet in yards wants 3.3333333, and 304,800,000 nanometres
wants every digit it has.

Temperature carries an offset and fuel economy is a reciprocal, so those two
convert through a pair of functions rather than a factor. Currency lives under
Tools rather than here, because it is the one conversion that needs a signal:
a rate is a live number, and it is marked as needing a connection.

## The tools

Seventeen of them, grouped by what they are for rather than listed
alphabetically in a drawer.

**Money.** Discount, Sales Tax, Tip, Unit Price, Loan, Savings, Currencies.
**Everyday.** Percent, Date, World Time, Hex, Grade Average.
**Games.** Game Scores.
**Vehicle.** Fuel Cost, Fuel Efficiency.
**Health.** Body Metrics, Ovulation.

Every one of them has the same shape: the fields at the top, the answer in a
block underneath with the figure you came for drawn large, and a note where the
sum needs one. Sales Tax runs backwards as well as forwards, because taking 8%
off a total that already includes 8% does not give the price before tax and
plenty of tools get that wrong. Loan is a level payment amortisation and says
so. Ovulation says out loud that every date on it is an average of other
people's cycles.

### Game Scores

A score sheet for each of 150 games, found by typing (misspellings and other
names included: yatzy, 10000, oh heck, frolf), each laid out the way that game
is scored rather than as one generic grid. Hearts is hands where low wins and a
hundred ends it, with a button for shooting the moon. Phase 10 ticks off each
player's phase. Five Crowns and Mexican Train name every round. Yahtzee,
Catan, Ticket to Ride, 7 Wonders and Wingspan are category sheets that do their
own arithmetic, upper bonus and science included. Spades, Oh Hell, Wizard and
Skull King take a bid and the tricks. Monopoly, Magic, King of Tokyo and
poker's buy-ins are counters. Cornhole and horseshoes cancel, darts counts down
and busts, Mölkky has to land on 50 exactly, and bowling and darts cricket keep
their own sheets. Clue gets a detective's notepad.

Scores go in on the app's own keypad, since many phone keyboards have no minus
sign, and Next moves along the round. Every game in progress is kept on the
phone, and the names typed carry over to the next game. Each sheet has a Rules
button: a short reminder of how it is played, opening with a note that house
rules may differ and enjoying the game matters more. The sheets and rules load
only when Game Scores is opened.

### The one that needs a signal

Sixteen of the seventeen work with the aeroplane mode on. **Currencies** cannot:
an exchange rate is a live number, and inventing one would be worse than saying
so. It carries a signal mark on its card, crossed through when the device
reports no connection, so the reason a tap will disappoint is visible before
the tap.

Rates come from the European Central Bank through Frankfurter, which is free,
needs no key and answers cross-origin, so the browser asks directly and no
server sits in the middle holding anybody's traffic. The ECB publishes once a
working day, so a set fetched this morning is the set everybody has: what was
last fetched is kept, still converts offline, and says how old it is rather
than pretending to be current.

World Time looks as though it should need a signal and does not. Every browser
ships the whole IANA time zone database, so what time it is in Tokyo is a
question the device can already answer, daylight saving included.

## What it looks like

Twelve palettes, five light and seven dark, among them Brass and Roast, a
pair in espresso, cream and brass meant to be worn together by day and by
night. A day and a night palette are switched
between by the phone's own light or dark setting, or by sunset and sunrise
where the phone is: the location is asked for once, kept to about a kilometre
on the phone, worked into the sun's position there with no service asked, and
forgotten again if the phone's setting is chosen. With that off,
one palette is worn at every hour, and it is filed on its own side for when
following comes back on. Either slot can take a palette of your own, which
starts as a copy of the one it replaces. On top of that: an accent of any
colour, picked on a wheel, seven
typefaces, four text sizes, a heavier weight, four key styles, four key corner
shapes, the answer's size, the operator column on either side, and a bottom row
with a double zero or one wide one. The language is American English unless
British is chosen, which covers spelling (meter or metre, color or colour) and
the words the two pick differently (parentheses or brackets, an equation or a
sum, a business or a working day). All under Settings, with a preview that
changes as you set it.

Six of the seven typefaces ship with the app, so a choice lands the same way
on every phone and works offline; the seventh is the device's own. Operators
are drawn in a version of the accent worked out to stand off their keys by at
least 5.5 to 1 in every palette and key style, so a chosen accent is a fill
first and never an unreadable glyph.

## Run it

```bash
npm install
npm run dev
```

Then open the local URL Vite prints. `npm run build` writes `dist`, which is
static files: any host that serves a directory will do.

## Putting it somewhere

`npm run build` writes `dist`, which is static files: any host that serves a
directory will do, and the app needs no server of its own.

Pushing to `main` builds it and puts it on GitHub Pages, at
`https://pristineremodelco.github.io/cipher/`. The tests run first and the
deploy waits on them, so a push that breaks the parser never reaches a phone.

The same push publishes a second copy to Cloudflare. That copy is built for
the root, not for `/cipher/`, and is a Worker with no code of its own:
`wrangler.jsonc` sends the `dist` folder up as static files. The workflow
can deploy only after two Actions secrets are set on the repository,
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Until they are, that
workflow fails and GitHub Pages still updates.

A host that gives the app a whole domain rather than a folder needs nothing
set. One that gives it a folder needs to say so, because the manifest has to
agree about where the app lives or the installed icon opens on a page that is
not there:

```bash
BASE_PATH=/cipher/ npm run build
```

### Updates on an installed phone

The service worker keeps a copy of the app on the phone, so it opens offline,
and a browser only looks for a newer copy when the app is opened fresh. A phone
keeps an installed app alive in the background for days, so the app looks for
itself: whenever it comes back to the screen, at most once a minute, and every
half hour while it is open. A newer version installs in the background and a
banner across the top offers it; a tap reloads into it, and history, settings
and games in progress are on the phone and come straight back. It never reloads
by itself under someone in the middle of a sum, and the next fresh open is the
new version whether the banner was tapped or not.

## Checking it

```bash
npm test
```

The sums, run under node with no test framework and no dependency: node runs
TypeScript and ships a test runner, so there is nothing to install. 297 of
them, covering the expression parser, what each key does to what is already on
the display, every answer carried on reading back as itself, all 127 unit
factors with every pair round tripped, what typing a unit finds, and every one
of the tools' formulas. The awkward cases are in there by name: percent reading
its neighbour, sales tax taken back off a total, a base refusing a digit it
cannot hold, and 4,000 random key sequences that must never crash the parser.
`npm run build` typechecks them alongside the app, so a rename that breaks one
fails the build rather than waiting to be noticed.

```bash
npm i --no-save playwright && npx playwright install chromium
npm run dev
npm run test:browser
```

The rest, which needs a browser: 669 checks across ten suites. Every key on
the pad pressed with the answer read back off the screen; what carries forward
between presses and how far the history goes; a palette made from three colours
and worn; every setting driven and its effect measured, from key corners to
operator contrast to each typeface drawing differently; the simple converter
searched and answered; every tool opened and answered, with the one that needs
a signal put through all three of the states it can be in; game sheets kept,
busted, bid on, bowled and reloaded; a real service worker put through an
update, banner and all; the built app's own traffic, checked for repeats,
rates fetched more than once, background requests while idle and an update
check on every switch back; and the layout swept
over twelve screen sizes in the calculator, both converter layouts and every tool.
Set `QUIET_URL` to run that traffic check against any address, such as the
live site; `QUIET_REPORT=1` prints what it finds without failing.

Playwright is deliberately not a dependency, the same way sharp is not: both
are check-once tools, and adding a browser download to the install for
something that runs before a release is a cost with no return.

## The icons

```bash
npm i --no-save sharp png-to-ico && npm run icons
```

Three sources in `icons/`, rasterised into every size the platforms ask for.
`mark.svg` is the mark as drawn, with its own rounded corner, for anywhere the
icon is used as-is. `mark-square.svg` is square to the edge for iOS, which cuts
its own corners but does not crop. `mark-maskable.svg` is square too and eased
down to 0.88, because a maskable icon only promises the centre circle of
diameter 80% (radius 25.6) and the far edge of the cinnabar disc sits 28.8 out
from the centre. The tile colour fills the bleed, which the launcher may crop.
The output is committed; run this only when the mark changes. The icon
addresses in the page, the legal pages and the manifest carry `?v=2`. Bump
that in the same change: a browser can keep a favicon by its address, and the
service worker ignores the parameter so the precached file still matches.

## Android

A sideloadable app. It opens the public site at
`https://cipher.pristineremodelco.workers.dev`, so the service worker and the
update banner are the ones that site already has. The copy of `dist` inside
the app is what shows when that site cannot be reached. Links that leave the
site open in the system browser. Back walks the web view, then leaves the
app. Copy uses the Android clipboard, and Share uses the Android share sheet.

```bash
npm run android:debug
npm run android:release
```

The debug APK is signed with the debug keystore on the machine that builds
it. A release build reads `CIPHER_KEYSTORE_FILE`, `CIPHER_KEYSTORE_PASSWORD`,
`CIPHER_KEY_ALIAS` and `CIPHER_KEY_PASSWORD`, or the same four fields in
`android/keystore.properties` (see `android/keystore.properties.example`).
`storeFile` is relative to the `android` directory, or an absolute path.
That properties file and any keystore stay off the repository.

The Android workflow builds the debug APK on GitHub whenever a pull request or
a push to main changes `android/`, `capacitor.config.ts` or the packages, and
it can be started by hand from the Actions tab. The file is under Artifacts
on the run's page, zipped, for 30 days. Each run signs with a new debug key,
so a newer APK installs only after the older one is removed, which clears
that copy's history and settings. Changes to the calculator itself reach the
app from the live site without a new APK.

## Layout

```
src/
  App.tsx            the display, the pad, the sheets, and the keying
  SettingsProvider.tsx  settings, persistence, and applying them to :root
  store.ts           reading the settings from anywhere below it
  index.css          palettes first, then everything reading from them
  types.ts           what a setting can be
  lib/
    calc.ts          the expression parser and the number formatter
    calcinput.ts     what each key does to what is already on the display
    calctape.ts      the history and the memory register, and saving, notes,
                     search and days for the history
    units.ts         what one unit is in terms of another
    unitsearch.ts    finding a unit, or a pair, by what was typed
    tools.ts         the sums behind the tools, and nothing that draws
    rates.ts         exchange rates, and what to do when there are none
    zones.ts         world time, worked out on the device
    theme.ts         palettes, typefaces, key styles, and deriving one
    spelling.ts      American or British English, on the way to the screen
    storage.ts       settings defaults and forward migration
    convertentry.ts  typing into the converter, and typing over its opening 1
    uid.ts           ids that do not need a secure page
    amount.ts        a number as typed into a form: 1,000, $25, 6.5%
    sun.ts           whether the sun is up, and when it next rises or sets
    games/           the 150 games and their rules, the arithmetic of every
                     kind of sheet, and the games in progress
    colour.ts        hue, strength and brightness, for the colour wheel
    eyedropper.ts    a colour off the screen, where the browser allows it
  components/
    keys.ts          what is on the pad, and nothing about how it is drawn
    screens.ts       Convert, Tools, Settings and the key list, each loaded on
                     its own after the calculator, then fetched in the background
    Converter.tsx    by category or simple: a pair, a picker, and a pad
    Confirm.tsx      a button that asks once before it does what cannot be undone
    History.tsx      the history list: search, saved entries, days, notes
    Mend.tsx         what shows instead of a blank page if something breaks
    ColourWheel.tsx  the colour wheel the accent and a palette's colours are chosen on
    Tools.tsx        the grid, and one screen at a time
    Form.tsx         the field, the choice and the answer block they all share
    tools/           one file per group: Money, Everyday, Vehicle, Health, Currency,
                     and dates.ts for what they share
      games/         Game Scores: the search, the sheets, the score pad, the rules
    SettingsPanel.tsx
    PaletteEditor.tsx  three colours in, nine out
    Icons.tsx
```

```
test/
  *.test.ts        the sums, under node, no framework
  browser/         the rest, needing playwright and a running dev server
```

Settings live under the `calculator.v1` key, the history under
`calculator.tape.v1` and games in progress under `cipher.games.v1`. They are apart because one changes on every press and the
other twice a year, and writing the whole of one every time the other moves is
how a storage key ends up rewritten a hundred times a minute. Settings are
migrated forward on load, so adding a field never strands an existing save.
