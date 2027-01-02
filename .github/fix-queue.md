# Fix branch queue

Updated: round 65, 2027-01-02.

Open PRs (slots full):
- #8770 `fix/flaky-suite-under-load`
- #8774 `fix/web-text-clips`

Ordered fix branches (43), all rebased on upstream master `609a92fd`:
1. `fix/framecheck-csp-ancestors` - #9348, claimed, ready to open first
2. `fix/discord-table-urls` - #9349, claimed, ready to open next
3. `fix/suite-load-races` - queued
4. `fix/gate-job-timezone` - #4463
5. `fix/codex-stop-hang` - #7802
6. `fix/todo-j-after-remove` - #8922
7. `fix/restart-unread` - #7818
8. `fix/compaction-reasoning` - #9115
9. `fix/inbox-snippet-emoji-cut` - #8538
10. `fix/ansi-reset-code` - queued
11. `fix/calendar-invalid-date` - queued
12. `fix/pr-query-full-link` - queued
13. `fix/aria-keys-ctrl-shift` - queued
14. `fix/media-retry-fragment` - queued
15. `fix/mail-addr-quote` - queued
16. `fix/picker-name-attr-gt` - queued
17. `fix/download-profile-root-boundary` - queued
18. `fix/instructions-cut-emoji` - queued
19. `fix/teammate-note-ownerless` - queued
20. `fix/sendlater-sunday-presets` - queued, new in round 56 (a Sunday offered "Monday 8:00" twice)
21. `fix/issuekey-single-letter` - queued, new in round 57 (one-letter Linear team keys like A-1 stayed in the title)
22. `fix/cron-next-run-60s` - queued, new in round 58 (a next run exactly 60 s away read "now" instead of "in 1 min")
23. `fix/slash-args-message` - queued, new in round 59 (`/clear ...` and other button commands with text ran the button or lost the text)
24. `fix/own-sessions-read-error` - queued, new in round 59 (a failed read of own-sessions.json cached an empty list and the next write overwrote old ids)
25. `fix/excel-general-percent` - queued, new in round 59 (`General%` did not scale by 100 like Excel)
26. `fix/archive-bot-name-search` - queued, new in round 60 (archive search did not find a Bot chat by the Bot name its row shows)
27. `fix/desktop-stopped-notify` - queued, new in round 60 (the desktop watcher announced a task the person stopped)
28. `fix/loop-limit-queued-unread` - queued, new in round 60 (a follow-up sent between tool calls stayed in the session and lost Queued after a usage limit)
29. `fix/settings-search-action-words` - queued, new in round 61 ("change language" and other action words hid the setting in settings search)
30. `fix/newchat-files-only-start` - queued, new in round 61 (New chat could not start with only an attachment or picked element)
31. `fix/model-switch-options` - queued, new in round 61 (switching a chat to Automatic kept the old model options; the Command-K model dialog ignored the new model's saved options)
32. `fix/palette-pr-task-open` - queued, new in round 62 (picking a chat found by its pull request left To-dos, Later, Settings or another list page on screen)
33. `fix/close-tab-notification` - queued, new in round 62 (opening a task closed Web Push notifications but left the tab's own system notification in the list)
34. `fix/sidebar-reveal-layout` - queued, new in round 62 (clearing a search, changing a filter or sort, or folding a folder could hide the selected chat row in the sidebar)
35. `fix/settings-save-rollback` - queued, new in round 63 (a settings switch stayed changed when its save failed; feature switches ignored failed saves)
36. `fix/fileview-root-names` - queued, new in round 63 (root-level known files and dotfiles in chat paths did not open in the file view)
37. `fix/provider-drag-anchor` - queued, new in round 63 (reordering providers used row offsets from an outer ancestor, so a drag could land on a wrong row)
38. `fix/restore-image-refs` - queued, new in round 64 (editing or rewinding a message with images removed its inline image labels and numbered restored images behind those already in the reply box)
39. `fix/svg-avif-preview` - queued, new in round 64 (SVG and AVIF images in messages, quotes and artifact cards showed as file names instead of previews)
40. `fix/older-load-error` - queued, new in round 64 (a failed load of older chat turns showed no error and looked like the start of history)
41. `fix/dialog-open-focus` - queued, new in round 65 (opening a dialog took focus from an autoFocus field, so typing started nowhere)
42. `fix/bot-panel-reload` - queued, new in round 65 (a Bot details panel closed on a wide screen reopened after every reload; narrow screens must still start closed)
43. `fix/drop-overlay-dragleave` - queued, new in round 65 (a dragleave without Files left the file-drop overlay stuck over the chat)

Master test fixes (round 54): `server/channels.test.ts` disables the real agent CLI; `server/discord.test.ts` waits for the forwarded message delivery before the away catch-up test.

Round 55 screening: new issues #9351-#9373 are claimed or have an open PR; no free ones fit. Maintainer Legend101Zz gave #9348 and #9349 to verkstaddev.

Round 56: #8770 and #8774 stay open and green, so no PR slots are free. `fix/suite-load-races`, `fix/gate-job-timezone` and `fix/codex-stop-hang` each fail their focused test without the fix and pass with it. New branch `fix/sendlater-sunday-presets` fixes the duplicate Monday preset on Sundays, with a test that fails on master.

Round 57: upstream moved to `d537ce17`; all queue branches were rebased. #8770 and #8774 stay open and green, so no PR slots are free. `fix/todo-j-after-remove`, `fix/restart-unread` and `fix/compaction-reasoning` each fail their focused test without the fix and pass with it. New branch `fix/issuekey-single-letter` fixes one-letter issue keys on web, iPhone and Android, with shared cases that fail on master.

Round 58: upstream stayed at `d537ce17`; #8770 and #8774 stay open and green, so no PR slots are free. `fix/inbox-snippet-emoji-cut`, `fix/ansi-reset-code` and `fix/calendar-invalid-date` each fail their focused test without the fix and pass with it. New branch `fix/cron-next-run-60s` fixes the next-run text at exactly 60 seconds, with a test that fails on master.

Round 59: upstream moved to `64d744035`; all queue branches were rebased. #8770 and #8774 stay open and green with no new maintainer reply, so no PR slots are free; one short idle comment was added to each. `fix/pr-query-full-link`, `fix/aria-keys-ctrl-shift` and `fix/media-retry-fragment` each fail their focused test without the fix and pass with it. New branch `fix/slash-args-message` keeps words after a button command as a message; `fix/own-sessions-read-error` keeps own-sessions.json ids through a failed read; `fix/excel-general-percent` scales `General%` by 100 like Excel. Each new test fails with only its production fix reverted and passes with it.

Round 60: upstream stayed at `64d744035`; #8770 and #8774 stay open and green with the same labels and no new maintainer reply, so no PR slots are free. `fix/suite-load-races`, `fix/gate-job-timezone` and `fix/codex-stop-hang` each fail their focused test without the fix and pass with it. New branch `fix/archive-bot-name-search` finds archived Bot chats by the Bot name on the row; `fix/desktop-stopped-notify` keeps stopped tasks quiet in the desktop watcher; `fix/loop-limit-queued-unread` returns follow-ups taken between tool calls to Queued after a usage limit. Each new test fails with only its production fix reverted and passes with it.

Round 61: upstream moved to `8d0d57f50`; all 28 queue branches were rebased onto it. `fix/todo-j-after-remove`, `fix/restart-unread` and `fix/compaction-reasoning` each fail their focused test without the fix and pass with it. #8770 and #8774 stay open and green with the same labels and no new maintainer reply, so no PR slots are free. New branch `fix/settings-search-action-words` ignores action words like "change" and "turn off" around a setting name; `fix/newchat-files-only-start` lets New chat start with only an attachment or picked element; `fix/model-switch-options` clears old model options on Automatic and keeps a model's saved options on a pick. Each new test fails with only its production fix reverted and passes with it.

Round 62: upstream moved to `c11b4b668`; all 28 queue branches were rebased onto it. `fix/inbox-snippet-emoji-cut`, `fix/ansi-reset-code` and `fix/calendar-invalid-date` each fail their focused test without the fix and pass with it. #8770 and #8774 stay open with the same labels, green, mergeable clean, and no new maintainer reply, so no PR slots are free. New branch `fix/palette-pr-task-open` opens a chat found by its pull request from a list page or Settings; `fix/close-tab-notification` closes the tab's own system notification when its task opens; `fix/sidebar-reveal-layout` keeps the selected row in view after the sidebar layout changes. Each new test fails with only its production fix reverted and passes with it.

Round 63: upstream moved to `8ba20ec`; all 28 queue branches were rebased onto it. `fix/pr-query-full-link`, `fix/aria-keys-ctrl-shift` and `fix/media-retry-fragment` each fail their focused test without the fix and pass with it. #8770 and #8774 stay open with the same labels, green, mergeable unknown, and no new maintainer reply, so no PR slots are free. New branch `fix/settings-save-rollback` rolls back a settings switch and shows the error when its save fails; `fix/fileview-root-names` opens root-level known files and dotfiles from chat paths; `fix/provider-drag-anchor` anchors provider drag slots to the list box. Each new test fails with only its production fix reverted and passes with it.

Round 64: upstream moved to `42173f7b`; all 28 queue branches were rebased onto it. `fix/mail-addr-quote`, `fix/picker-name-attr-gt` and `fix/download-profile-root-boundary` each fail their focused test without the fix and pass with it. #8770 and #8774 stay open with the same labels, green, mergeable unknown, and no new maintainer reply, so no PR slots are free. New branch `fix/restore-image-refs` keeps inline image labels and renumbers them when editing or rewinding a message; `fix/svg-avif-preview` shows SVG and AVIF images in messages, quotes and artifact cards; `fix/older-load-error` shows an error and settles the pending load when older chat turns fail to load. Each new test fails with only its production fix reverted and passes with it.

Round 65: upstream moved to `609a92fd`; all 28 queue branches were rebased onto it. `fix/instructions-cut-emoji`, `fix/teammate-note-ownerless` and `fix/sendlater-sunday-presets` each fail their focused test without the fix and pass with it. #8770 and #8774 stay open with the same labels, green, mergeable unknown, and no new maintainer reply, so no PR slots are free. New branch `fix/dialog-open-focus` keeps focus in an autoFocus field when a dialog opens; `fix/bot-panel-reload` keeps a closed Bot details panel closed after a reload while narrow screens still start closed; `fix/drop-overlay-dragleave` clears the file-drop overlay when dragleave has no files. Each new test fails with only its production fix reverted and passes with it.

Already fixed on master and dropped: `fix/run-now-after-stop` (#4764), `fix/homeip-url-login` (#9122), `fix/phonepanel-link-trim` (#9121), `fix/agentloop-parallel-tool-ids` (#9171), `fix/round-video-messages` (#9172), `fix/discord-forwarded-messages` (#9173), `fix/kazakh-search-fold` (#9201), `fix/shellwords-cd-git-options` (#8973, #9329), `fix/loop-followups-on-error` (#7869, #9310), `fix/schedule-end-time` (#7861, #9321), `fix/phone-i18n-scan-paths` (#9192, #9311); #8930 was fixed by #9355.
Dropped because another PR covers the same issue: `fix/license-expr-parens` (#9216, PR #9226), `fix/acp-version-prerelease` (#9218, PR #9223), `fix/wsl-local-caller-error` (#8807, PR #9076), `fix/reminder-unicode-digits` (#7682, PR #9208), `fix/undo-done-date` (#8924, PR #9229), `fix/backup-restore-example` (#7692, PR #9073), `fix/devserver-stopped-port` (#9126, PR #9306), `fix/nonlatin-layout-shortcuts` (#9200, PR #9211).
Dropped because claimed by another person: `fix/sessions-root-takeback` (#9217, MAYOR-001-star).
