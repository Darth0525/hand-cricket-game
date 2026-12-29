# Contributing to Hand Cricket

Thanks for helping make the game better! You don't need to be an expert. Fixing a typo, reporting a bug or suggesting an idea all count.

## Just have an idea or found a bug?

Open an [issue](https://github.com/darth0525/hand-cricket-game/issues) and say what happened, what you expected, and which phone or computer you were using. No code needed.

## Want to change the game?

You need a free [GitHub](https://github.com) account, [Git](https://git-scm.com/downloads) and a code editor such as [VS Code](https://code.visualstudio.com).

**Keep your email private.** Every commit shows an email address to the public. In [GitHub email settings](https://github.com/settings/emails), turn on "Keep my email addresses private" and copy the noreply address shown there. You'll use it in step 2.

### 1. Make your own copy

Click **Fork** at the top of the [game's page](https://github.com/darth0525/hand-cricket-game). This makes a copy in your account that you can change freely.

### 2. Download it

Put your GitHub username and noreply address in these lines:

```
git clone https://github.com/YOUR-USERNAME/hand-cricket-game.git
cd hand-cricket-game
git config user.name "YOUR-USERNAME"
git config user.email "YOUR-NOREPLY-ADDRESS"
```

### 3. Play it

Open `index.html` in your browser. There is nothing to install. After you change a file, save it and refresh the page.

### 4. Make a branch

A branch keeps your change separate. Give it a short name that says what you're doing:

```
git checkout -b fix-coin-sound
```

### 5. Make your change and check it

Keep it to one small change at a time. Play a full match to make sure everything still works.

If you changed `game.js` and have [Node.js](https://nodejs.org), run the tests too:

```
node game.test.js
```

You should see "All game tests passed".

### 6. Save and send it

```
git add .
git commit -m "Fix the coin sound"
git push -u origin fix-coin-sound
```

### 7. Open a pull request

Go to your fork on GitHub and click **Compare & pull request**. Check that it's going to `main` on `darth0525/hand-cricket-game`. Say what you changed and why, and add a screenshot if it changes how the game looks.

A check called **tests** runs by itself on every pull request, and it has to be green before the change can be merged. On your first pull request, it may wait for the maintainer to start it.

If it's red, don't worry, nothing is broken for anyone else. Click the check to see which test failed, run `node game.test.js` on your computer to see the same message, fix it, and send it again. If you're stuck, ask in a comment on the pull request.

The maintainer reviews every pull request and merges it when it's ready. You may be asked for a change or two, which is normal. To update it, repeat step 6 on the same branch, using just `git push`.

## Good to know

- Never add passwords, keys, or anyone's personal details. Everything here is public.
- The game is plain HTML, CSS and JavaScript. Please don't add libraries or outside scripts.
- The [PRD](PRD.md) explains how the game should work and what's planned next.
- Not sure about something? Open an issue and ask. Every question is welcome.
