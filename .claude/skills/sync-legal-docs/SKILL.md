---
name: sync-legal-docs
description: Sync the website's legal pages (Privacy Policy, Terms of Use, Community Guidelines) with the app repo, which is their source of truth. Use when the user asks to sync, update or check the legal docs, privacy policy, terms or community guidelines against the app, or asks whether they have drifted.
---

# Sync legal docs with the app repo

The app repo holds the official legal text. The website keeps a Markdown copy of each document and an HTML page built from it by hand. A sync brings both up to date with the app.

## Where things live

The app repo is the sibling folder `../abrazos-prototype`. Always compare against its `main` branch, not its working tree, because it is often checked out on a feature branch.

| Document | App repo (source) | Website Markdown copy | Website page |
|---|---|---|---|
| Privacy Policy | `docs/legal/privacy-policy.md` | `docs/legal/privacy-policy.md` | `privacy-policy.html` |
| Terms of Use | `docs/legal/terms-of-use.md` | `docs/legal/terms-of-use.md` | `terms.html` |
| Community Guidelines | `docs/legal/community-guidelines.md` | `docs/legal/community-guidelines.md` | `community-guidelines.html` |

## Steps

1. **Check for drift.** For each document, diff the website copy against the app's `main`:

   ```
   git -C ../abrazos-prototype show main:docs/legal/privacy-policy.md | diff docs/legal/privacy-policy.md -
   ```

   Also run `git -C ../abrazos-prototype log --oneline -3 main -- docs/legal/<file>` to see which app commits changed it. Their messages explain the reason for the change and help with the commit message.

2. **Sort the differences.** Some differences only change how a link is written in the Markdown, for example `[Privacy Policy]` against `Privacy Policy`, or a relative link against `https://connectango.org/...`. These change nothing on the live page, because the HTML already links those words. Tell the user which differences only change formatting and which change content. If only formatting differs, say so and ask before changing anything.

3. **Create a branch** from an up-to-date `main`, named after the document, for example `privacy-policy-sync`. If that name was used before, add a number.

4. **Copy the Markdown** from the app's `main` over the website copy, so the two match exactly:

   ```
   git -C ../abrazos-prototype show main:docs/legal/<file> > docs/legal/<file>
   ```

5. **Mirror each change in the HTML page by hand.** Do not regenerate the page. Change only the parts that differ, and keep the page's existing markup:
   - `**Last updated: <date>**` → the `<p class="meta">Last updated: <date> · See also ...</p>` line near the top.
   - `## N. Heading` → `<h2>`. `### Heading` → `<h3>`.
   - A line that is all bold, such as `**Hosting**`, is a subsection label: `<p><strong>Hosting</strong></p>`, followed by a `<ul>`.
   - A paragraph that starts with a bold sentence → `<p><strong>…</strong> rest of the paragraph</p>`.
   - `- item` → `<li>` inside the existing `<ul>`, at the same position as in the Markdown.
   - Links to other legal pages and Personal Safety are relative in the HTML: `<a href="privacy-policy.html">`, `terms.html`, `community-guidelines.html`, `personal-safety.html`.
   - Escape `&`, `<` and `>` in the text. Keep straight quotes and apostrophes as they are in the Markdown.

6. **Verify.** Run `git diff` on the HTML page and confirm that every content change in the Markdown diff has its counterpart and nothing else changed. Then search the site for the old "Last updated" date: other pages, such as the "See also" lines, must not refer to it for this document.

7. **Report to the user** what changed, grouped by section number, in plain words. Mention any other legal document that has also drifted, but do not sync it unless asked.

8. **Commit only when the user asks.** Commit the Markdown copy and the HTML page together, one commit for each document, with a message in this style:

   ```
   Sync Privacy Policy with app repo: add hosting

   <One or two sentences on what the update covers.> Last updated November 22, 2026.
   ```

   Pushing over SSH may be refused from Claude's shell. If it is, give the user the `git push -u origin <branch>` command, a link to compare the branch on GitHub, and the PR title and description, ready to paste.

## Don't

- Don't edit the legal wording on the website. If the user wants a wording change in a legal document, make it in the app repo first, then sync. A change to the Terms there usually also needs a new date and terms version in the app.
- Don't suggest a lawyer's review of the documents.
