# Do musicians come back to the same groove?

This is a plan for a five-player usability trial. No participant results have been collected. The useful outcome is a player who returns on another day, recognises their own groove and makes a deliberate change.

## Before day one

- Recruit five consenting musicians with different levels of experience. Include at least one phone user and one hardware owner if possible. Assign numbers 1 through 5 and keep contact details separate from the reports.
- Use one revision for the week. Record its commit, browser, device and start date for each player. Serve the app over HTTP on localhost or HTTPS on a stable host. Use the same address, browser and profile each day. A fresh, regular browser profile keeps the trial separate from real projects. Leave existing saves intact.
- Have each player set a comfortable headphone level. Ask for permission to take brief notes. Explain that the app sends no telemetry. Sharing a summary is optional. It contains seven dates, practice indicators and listening counts. Project names, notes, recordings and individual answer choices stay private.
- Agree when the summaries will be deleted. Allow withdrawal without explanation. Do not ask players to send their audio or projects.

## Day one · observe without coaching

Give the player a single goal.

> Find a sound you like, change it and leave yourself something to come back to tomorrow.

Watch for the first audible sound, the first correct comparison, the first intentional edit and a named project the player can find again. Note the time to first sound, stops for help and exact words used when stuck. Ask what they think A and B changed and which they want to keep. Check the explanation against the answer in the exercise. If someone cannot get sound or loses a project, record the browser, action and visible message before helping.

## Days two through six · leave room for a voluntary return

Avoid reminders, assigned practice or daily survey prompts. Record any outside prompts that do occur. A recorded practice day can come from a listening answer, a course or beat check, saving playable music, completing a session or set, or recording a take. Merely opening the page does not count.

## Day seven · collect before asking for another task

1. Ask the player to open **All 30 challenges** on Home and choose **Download week** on the seventh local day, including day one. Check the dates. A late export changes the window. A participant may review or decline to share the JSON.
2. Open [the local review page](trial-review.html) in a browser. When serving the app, use the same base address followed by `/docs/trial-review.html`. Choose one JSON file per player. Check the start dates. Leave missing, partial or shifted reports out and record why. Nothing is uploaded. Reload the review page to clear it.
3. Ask the player to find the original groove, audition it, make one change and compare versions. Ask which sound changed, what brought them back and when the coach helped or got in the way. If they kept a take, verify they can find and replay it without sending it anywhere.
4. Record the observations below. An unsuccessful return is useful evidence. Avoid assigning a zero to missing information.

| Player | First sound / help | Recognised A vs B | Kept an edit | Found it on return | Reason to return or stop | Browser or gear issue |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |

## Decide what to fix

Report raw counts with the number of valid reports and the number recruited. Count day-two activity and any practice on days two through six separately. Exclude the scheduled day-seven visit from voluntary returns. Check for prompting, shared browsers, missing storage and date shifts. The week file cannot tell you which project was edited or why a person came back. Use the observed task and interview for those questions.

Prioritise lost work and playback failures first. If several players hear a different change than the answer key, replay the exact exercise on their device and check the synthesis before changing the lesson. If they finish easily but forget the groove, inspect how Home presents the saved scene and the coach’s next step. Five players can reveal obstacles. Measuring retention lift requires a larger comparison with a baseline.
