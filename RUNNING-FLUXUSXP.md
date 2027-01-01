# Running FluxusXP anywhere

FluxusXP is one file, `index.html`. You can paste it into an online HTML editor, put it on any web host, or open it straight from your computer. This page lists what can go wrong when you do that and how to get around it.

[Get the file here](https://raw.githubusercontent.com/orion222222/Fluxus/obsidian-xp/index.html). Save it, or select everything and copy it.

## Which way should I use?

| How you run it | What to expect |
| --- | --- |
| **Saved on your computer** as `index.html`, then double-clicked | Works well, and your things are saved. Easiest choice. |
| **On a web host**, all the project files together | Everything has what it needs. |
| **On a web host**, `index.html` alone | Works, except for the parts listed under "Needs more than one file". |
| **Pasted into an online HTML editor** | The desktop and most games work. Saving, new tabs and full screen depend on the editor. |

## Quick fixes

| What you see | What to do |
| --- | --- |
| The new tab shows the editor, or is empty | Go back and choose **This tab**. |
| "Your browser blocked the new tab" | Allow pop-ups and try again, or choose **This tab**. |
| Everything resets, and installed games are gone, when the preview reloads | The editor blocks saving. Run the saved file instead. |
| Fluxus Browser or Fluxus AI is blank, says "not found", or shows the editor | Those two need their own files. See below. |
| A game window stays white | Try another entry in the list at the top of the game window, then **Open in tab**. |
| The Fullscreen button does nothing | The editor blocks it. Enlarge the preview, or run the saved file. |
| Steam lists about 94 games instead of over 6,000 | Your network is blocking the site the games come from. |
| The page is blank or cut off after pasting | The file was probably too big for that editor. |

## Pasting it into an editor

**Use an editor that takes a whole HTML page.** Replace everything in the HTML box, including any starter code. Don't split the file into HTML, CSS and JavaScript boxes.

**The file is large**, about 1.1 MB. Some editors refuse that or cut off the end. CodePen, for example, [limits text files to 1 MB](https://blog.codepen.io/docs/pens/limitations/). Check that the last line you pasted is `</html>`. The editor may also freeze for a few seconds while it colours the code.

**Turn off auto-run if you can.** Each time the preview reloads, FluxusXP restarts and any open game closes.

## The opening screen: choose "This tab"

FluxusXP first asks how to open: an **about:blank tab**, a **blob: tab** or **This tab**.

In most online editors only **This tab** works. The other two open a new tab that loads the page's address again, and in an editor that address belongs to the editor. You get the editor or an empty page, even though FluxusXP says it opened.

Both choices work on a real web host. From a file on your computer, about:blank works and blob: is not offered.

Changing the tab title, and hiding it with the boss key, don't affect the editor's own tab. They only work when FluxusXP has a tab to itself.

## Saving your things

Settings, favourites, notes, desktop icons and wallpapers are saved in your browser, not in an account.

- **Some editors block saving completely.** FluxusXP still runs, but every reload starts from zero. To check, change the wallpaper and run the preview again.
- **Saves stay with the site you used.** Moving to another editor, browser or computer starts fresh.
- **Private windows** forget everything when you close them.
- **Safari** [deletes saved data](https://webkit.org/tracking-prevention/) after 7 days of browser use without visiting that site. It can also forget data from a preview when you quit.
- **Other projects in the same editor** may share that storage, so clearing the editor's site data also clears FluxusXP.

**Keep a backup.** Open **Control Panel**, then **System**, then **Download backup**. Use **Restore from a file…** in the same place to bring it back. It covers settings, favourites, notes, installed games, folders and desktop icons. It does not include wallpapers you added or progress inside games. Some editors block downloads too; if no file appears, you cannot back up from there.

**To start over in an editor**, use **Control Panel**, **Desktop**, **Wipe everything**. The **Start clean** button needs a real web address.

## Games

**Install a game before you play it.** Press Play and an installer opens. It looks like a shop, but everything is free: the price, the checkout and the download size are make-believe, and nobody asks for a card. After a few seconds the game's icon appears on your desktop. You can move it, sort it or put it in a folder.

- **Your games disappear after a reload** if the editor blocks saving. The installer tells you when that is the case. Install them again, or run the saved file.
- **Deleting the icon uninstalls the game.** It goes to the Recycle Bin, and installing it again skips the checkout.
- **"Installed" does not mean stored on your computer.** The game still loads from the internet each time, so an installed game can stay white if its site is blocked.

Most games run in any editor.

- **Some need saving to start.** Where the editor blocks it, they can stop on their loading screen. Balatro does this. 2048 does not.
- **Some open in their own window**, such as Slay the Spire. Allow pop-ups. In stricter editors the window shows an error, and you need the saved file instead.
- **Portal, Psychopomp and Super Mario Galaxy** cannot run from a pasted or saved file. They need a web host with all the project files and special settings, which the project's `_headers` file provides on hosts that support it, such as Cloudflare.
- **Big games take a while.** Give them a minute before reloading.

## Needs more than one file

These parts are not inside `index.html`:

| Part | Files it needs beside `index.html` |
| --- | --- |
| Fluxus Browser | `browser.html` |
| Fluxus AI | `ai.html` |
| Portal, Psychopomp, Super Mario Galaxy | `port.html` and `_headers` |
| Wallpaper Engine's Collection tab | the `walls` folder |
| The FluxusXP logo | `fluxusxp-logo.png` (a plain flag is shown without it) |

To get them all, [download the whole project](https://github.com/orion222222/Fluxus/archive/refs/heads/obsidian-xp.zip), unzip it, and keep the files together. Fluxus Browser and Fluxus AI then work even from your own computer. The Collection tab and the three games still need a web host.

You can always add your own wallpapers with **Add wall**.

## Blocked sites

FluxusXP needs the internet. A school, work or parental filter, or an ad blocker, can block parts of it even when the editor itself opens.

| If this is blocked | You lose |
| --- | --- |
| `cdn.jsdelivr.net` | Most games, all covers, themes |
| `raw.githack.com`, `raw.githubusercontent.com` | The backup copies of many games |
| `truffled.lol` | Some games, including Slay the Spire |
| `code.run` | FluxTube |

FluxTube also stays on its loading picture in editors that block saving.

The Windows desktop, Notepad, Control Panel and your own wallpapers work without any of these. If the network belongs to your school or work, its rules about what you may open still apply.

## Before you share an editor link

Anyone with the link can see the page's code. Your saved things and your backup file are not part of it.
