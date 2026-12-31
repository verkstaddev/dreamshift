# Fix branch queue

Updated: round 52, 2026-12-31.

Open PRs (slots full):
- #8770 `fix/flaky-suite-under-load`
- #8774 `fix/web-text-clips`

Ordered fix branches (17):
1. `fix/suite-load-races` - queued
2. `fix/wsl-local-caller-error` - #8807
3. `fix/gate-job-timezone` - #4463
4. `fix/reminder-unicode-digits` - #7682
5. `fix/codex-stop-hang` - queued
6. `fix/undo-done-date` - #8924
7. `fix/shellwords-cd-git-options` - #8973
8. `fix/loop-followups-on-error` - #7869
9. `fix/todo-j-after-remove` - #8922
10. `fix/restart-unread` - #7818
11. `fix/schedule-end-time` - #7861
12. `fix/backup-restore-example` - #7692
13. `fix/devserver-stopped-port` - #9126
14. `fix/compaction-reasoning` - #9115
15. `fix/phone-i18n-scan-paths` - #9192
16. `fix/nonlatin-layout-shortcuts` - #9200
17. `fix/sessions-root-takeback` - #9217

Already fixed on master and dropped: `fix/run-now-after-stop` (#4764), `fix/homeip-url-login` (#9122), `fix/phonepanel-link-trim` (#9121), `fix/agentloop-parallel-tool-ids` (#9171), `fix/round-video-messages` (#9172), `fix/discord-forwarded-messages` (#9173), `fix/kazakh-search-fold` (#9201).
Dropped because another PR covers the same issue: `fix/license-expr-parens` (#9216, PR #9226 in queue), `fix/acp-version-prerelease` (#9218, PR #9223 open).
