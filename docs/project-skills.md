# Project design skills

Installed on 2026-10-30 as project-local snapshots of the existing user-level skill packages. During M0 these skills were available globally; they were not stored in this repository.

| Skill        | Entry point                                                  | Installed version                   |
| ------------ | ------------------------------------------------------------ | ----------------------------------- |
| Impeccable   | [SKILL.md](../.agents/skills/impeccable/SKILL.md)            | Skill 4.7.0; launcher engine 0.1.16 |
| Design Taste | [SKILL.md](../.agents/skills/design-taste-frontend/SKILL.md) | tasteskill v2                       |

The sources were the matching directories under the workstation's `~/.agents/skills/`. Design Taste's existing installation metadata identifies `Leonxlnx/taste-skill`, path `skills/taste-skill`; no upstream commit was recorded. Impeccable's source repository was not recorded in that metadata. These are copies of installed versions, not claims that upstream latest versions were fetched.

References, libraries, assets and helper scripts are included as supplied. The Impeccable Windows executable is installed locally but ignored by Git. Its portable launchers use a bundled/cached engine or download the version named in `scripts/VERSION`, verifying the download checksum. Another checkout may need network access on first use. Design Taste's inspection tools require Node and Chrome; see its README for command-specific requirements.

## Use

The user requires both skills for frontend work from M1 onward; they do not need to request them again. Read the relevant SKILL.md and apply its workflow while preserving milestone scope. For Windows, Impeccable provides a `.cmd` launcher:

```powershell
.\.agents\skills\impeccable\scripts\impeccable.cmd context
node .agents/skills/design-taste-frontend/scripts/lint.mjs app src
```

The project brief, user instructions and milestone authorization remain authoritative. Installing these tools does not start M1 or redesign the app.

## Maintenance

Git normalizes line endings. Trailing whitespace and an extra final blank line in three Impeccable reference documents were removed to satisfy `git diff --check`; their content is unchanged.

Keep the supplied skill packages intact. They are excluded from the app's ESLint and Prettier rules because they contain third-party tools, examples and formatting conventions; application validation remains unchanged. Secrets scanning still includes their tracked files. Generated `.taste-skill/` and `.impeccable/` state remains ignored.

Review updates on a separate branch, document their source and version, verify the helper commands, and use the normal pull request workflow. Do not replace these snapshots automatically from the global installation.
