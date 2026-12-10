# NOTES - PUC web app (puc.html, "PUC Dashboard - Davan")
Read this for ANY PUC work. Facts checked in the files on 05-Dec-2026: `puc.html` (APP_VERSION v5.248, 39,052 lines), `manifest-puc.json`; `puc1.html` also exists (APP_VERSION v5.177, 31,159 lines, same title) - its purpose is NOT yet checked (probably an older copy; ask the user before touching either). Data it reads / writes: `puc_daily/`, `puc_remedial/`, `puc_subject_map`, `puc_students/`, `davan_pub/puc_photos` (databases davan-attendance-2026, davan-student-portal, davan-lessonplan-archive). `toc_viewer_puc_v5.html` is a separate PUC page.
Rules that touch PUC (from CLAUDE.md): the PUC app's Subject Map counts as "a subject is allocated" for faculty lists; PUC is left out of the notifications roadmap. No PUC history existed in the old HANDOFF.md - **write open items here at the end of any PUC session.**

## Open items
- (none recorded yet)

## History
- 07-Dec-2026: puc.html v5.249 + puc_scrape.py p3: Scraper schedule = 2 slots (1:00 pm, 5:34 pm; 3 / 4 hidden); the old 4-slot DB puc_sp_config/schedule is moved once by whichever runs first (app or cloud job); a time edit in the app now always keeps the cloud on (enabled true).
- 10-Dec-2026: PUC scrape "did not start - GitHub said 504" at 1:01 pm = GitHub's own server timeout (not our key / code; college scrape at the same minute started fine). The 1:30 pm backup starts it (main run missing). Worker v36: startScrape retries a 5xx twice, 20 s apart, after checking the run was not created anyway; red alert only if all 3 fail.
- 07-Dec-2026: cloud PUC scrape now starts only at 1:00 pm and 5:34 pm IST (Cloudflare worker v35, PUC_TIMES); the 1:30 / 6:04 backups start only when the main run failed. The PUC app's 10:34 / 3:18 schedule slots are no longer started (the 1:00 run catches up the morning). Saves Actions minutes.
- 05-Dec-2026: file created when the notes were split per topic.
