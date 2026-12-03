# Global (all-projects) install

`session-rules` as a user-level skill. Run on any machine/account:

```bash
mkdir -p ~/.claude/skills/session-rules && curl -fsSL https://raw.githubusercontent.com/ahmadmhdnabilalzain-bot/quotesdone.technologies/claude/sleepy-newton-64snxe/global/session-rules/SKILL.md -o ~/.claude/skills/session-rules/SKILL.md
```
(Private repo: use `gh api` / clone and `cp -r global/session-rules ~/.claude/skills/` instead.)

## my-launch-checklist

The owner's launch checklist (ledger #193): 207 items in 17 groups, run before any website or web app goes live.
Install on any machine or account:

```bash
mkdir -p ~/.claude/skills/my-launch-checklist && cp global/my-launch-checklist/SKILL.md ~/.claude/skills/my-launch-checklist/SKILL.md
```

The copy under `.claude/skills/my-launch-checklist/` serves sessions on this repo. Edit that one, then copy it here.
