# Contributing to Hand Cricket

Thanks for helping make the game better! You don't need to be an expert. Fixing a typo, reporting a bug or suggesting an idea all count.

**The whole journey:** make a branch, open a pull request, the tests run, the maintainer reviews and merges it into `main`, everyone checks it on staging, and a release puts it live.

## Just have an idea or found a bug?

[Open an issue](https://github.com/darth0525/hand-cricket-game/issues/new/choose) and pick a form: **Something is broken** or **I have an idea**. The form asks you a few short questions. No code needed.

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

**Been here before?** Get the latest version before you start something new. Open your fork on GitHub, click **Sync fork**, then **Update branch**. Then run:

```
git checkout main
git pull --ff-only origin main
```

### 4. Make a branch

A branch keeps your change separate. Give it a short name that says what you're doing:

```
git checkout -b fix-coin-sound
```

### 5. Make your change and check it

Keep it to one small change at a time. Play a full match to make sure everything still works.

If you changed `game.js`, `ai.js` or the tests in `game.test.js`, run the tests too. You need [Node.js](https://nodejs.org), version 24 if you can:

```
node game.test.js
```

You should see "All game tests passed".

### 6. Save and send it

First see which files you changed:

```
git status
```

Then add only the files you meant to change. Put their names in place of `sound.js`:

```
git add sound.js
git diff --staged
```

The second line shows exactly what you're about to share. Check that there's nothing private in it, and press `q` if you need to get back to the prompt. Then send it:

```
git commit -m "Fix the coin sound"
git push -u origin fix-coin-sound
```

### 7. Open a pull request

Go to your fork on GitHub and click **Compare & pull request**. Check that it's going to `main` on `darth0525/hand-cricket-game`. The description box already has a short form in it: what you changed, why, and a checklist. Fill it in, and add a screenshot if the game looks different. Then click **Create pull request**.

If you use GitHub's optional [`gh` tool](https://cli.github.com), this opens the same page from the terminal:

```
gh pr create --repo darth0525/hand-cricket-game --base main --web
```

A check called **tests** runs by itself on every pull request, and it has to be green before the change can be merged. On your first pull request, it may wait for the maintainer to start it.

If it's red, don't worry, nothing is broken for anyone else. Click the check to see what went wrong. If a game test failed, run `node game.test.js` on your computer to see the same message, fix it, and send it again. If it's something else, or you're not sure, ask in a comment on the pull request.

The maintainer reviews every pull request and merges it when it's ready. You may be asked for a change or two, which is normal. To update it, repeat step 6 on the same branch, using just `git push`.

## From merge to live

There are two copies of the game online:

| Copy | Who it's for | When it changes |
| --- | --- | --- |
| **[Staging](https://darth0525.github.io/hand-cricket-game/staging/)** | Testing. It has a red STAGING label, and its scores are kept apart from your real ones. | By itself, a few minutes after every merge to `main` |
| **[The live game](https://darth0525.github.io/hand-cricket-game/)** | Everyone | Only when the maintainer publishes a release |

So your merged change shows up on staging first. Please try it there on your phone, and open an issue if something looks wrong.

## For the maintainer

Each step below can be done in the browser. The terminal commands next to them do the same thing with [GitHub's `gh` tool](https://cli.github.com), and are optional. Run the commands inside the `hand-cricket-game` folder, after signing in once with `gh auth login`.

### One-time setup

Do this once, **before** merging the pull request that adds `.github/workflows/deploy.yml`. The live game stays up while you do it.

1. **Let the workflow publish the site.** Open [Settings, then Pages](https://github.com/darth0525/hand-cricket-game/settings/pages). Under "Build and deployment", set **Source** to **GitHub Actions**.
2. **Let releases go live.** Open [Settings, then Environments](https://github.com/darth0525/hand-cricket-game/settings/environments) and click **github-pages**. Under "Deployment branches and tags", choose **Selected branches and tags**. Keep the rule for `main`, or add it if it's missing. Then click **Add deployment branch or tag rule**, choose **Tag** as the ref type, type `v*` and click **Add rule**.

Without the `v*` rule, staging works but publishing a release fails with a message that the tag "is not allowed to deploy".

Until the first release is published, the live game also follows `main`. Once staging works, publish `v0.5.10` as the first release (step 2 of "Publish a release" below) so the live game stays put.

### Every change

| Step | In the browser | In the terminal (optional) |
| --- | --- | --- |
| 1. Check the tests | Open the pull request and look for a green **tests** check | `gh pr checks 12` |
| 2. Review it | Read the **Files changed** tab | `gh pr diff 12` |
| 3. Merge it | Click **Merge pull request** | `gh pr merge 12` |
| 4. Watch staging update | Open **Actions**, then **Deploy**, and wait for a green tick | `gh run watch` |
| 5. Try it | Play a match on [staging](https://darth0525.github.io/hand-cricket-game/staging/), on a phone too | |

Put the pull request's own number in place of `12`.

### Publish a release

You can put several merged changes into one release. Everything on `main` goes live, so check staging first.

1. **Set the version number.** In a normal pull request, update `VERSION` in `ui.js` and add an entry at the top of `CHANGELOG.md`, which explains how to pick the number. Merge it and check staging.
2. **Publish.** In the browser, open [Releases](https://github.com/darth0525/hand-cricket-game/releases) and click **Draft a new release**. Under **Choose a tag**, type the version with a `v` in front, such as `v0.5.11`, and click **Create new tag**. Keep the target as `main`, click **Generate release notes**, leave "pre-release" unticked, and click **Publish release**. Or in the terminal:

   ```
   gh release create v0.5.11 --target main --title "v0.5.11" --generate-notes
   ```

3. **Check it.** When **Deploy** has a green tick under **Actions**, open the [live game](https://darth0525.github.io/hand-cricket-game/), refresh, and look for the new version number at the bottom of the home screen.

### If a release goes wrong

Put the last good version back. Nothing is deleted, and staging doesn't change.

1. Open [Releases](https://github.com/darth0525/hand-cricket-game/releases), click the pencil next to the last good release, select **Set as latest release** and click **Update release**.
2. Open **Actions**, then **Deploy**, click **Run workflow** and keep the branch as `main`.

Or in the terminal, with the good version's number:

```
gh release edit v0.5.10 --latest
gh workflow run deploy.yml
```

Then fix the problem in a new pull request and publish a new version.

## Good to know

- Never add passwords, keys, or anyone's personal details. Everything here is public.
- The game is plain HTML, CSS and JavaScript. Please don't add libraries or outside scripts.
- The [PRD](PRD.md) explains how the game should work and what's planned next.
- The forms for issues and pull requests, and the automatic tests and deploys, live in the `.github` folder.
- Not sure about something? Open an issue and ask. Every question is welcome.
