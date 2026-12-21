# Kitted interface review

**21 December 2026 · iOS · Design recommendations for the professor walkthrough**

**My recommendation is to make the first useful outfit decision visible without opening another screen.** Kitted already explains its value in plain language on Welcome. A new user can decline, take a photo, cancel a timer, review the shot and get a score. At the most important moment, the result I saw said “Clean base. The overshirt in your hand finishes it.” The only hint of more help was a small downward chevron. I would show one concrete action in that space. For this outfit, a possible line is **“Put on the overshirt and leave it open.”** Use the actual recommendation for each outfit. Never invent a change simply to fill the space.

The second change I would make is to distinguish **taking**, **sending**, **saving** and **adding**. These verbs mean different things throughout Kitted. The difference matters more than another visual redesign.

## How to use this review

- [Priorities and design direction](#priorities)
- [First use and personalization](#first-use)
- [Consent, camera and photo review](#capture)
- [Scoring, correction and re-checks](#score)
- [Stylist, conversation and daily use](#stylist)
- [Closet and clothing capture](#closet)
- [Lookbook and sharing](#lookbook)
- [You, settings and data control](#you)
- [Limits, accounts and optional flows](#optional)
- [Accessibility, layout and shared behavior](#access)
- [Professor walkthrough and evaluation plan](#evaluation)
- [Coverage, sources and open questions](#evidence)

This is a design review of the shared checkout at `d96f5dc1`. All interface changes described as proposals remain recommendations. The review includes work already present in that checkout. I use **seen** for a simulator observation, **source** for behavior traced in the project, and **test** for something to validate. Demo numbers identify reproducible scenarios in [the screen catalog](../app/src/demo/scenarios.ts). A demo can expose an unfinished feature that an ordinary install hides.

I used the [CS 2484 HCI Field Guide](file:///Users/eyu/Downloads/HCI%20Field%20Guide.pdf) as an inspection framework. The page numbers below refer to the PDF. I followed the tasks from intention through action, feedback and recovery, including the states reached when the user declines or makes a mistake. These are expert predictions. No participants were recruited, no success rates were measured and no new personal photographs were used.

<a id="priorities"></a>
## 1. Priorities

| Order | Decision I would make | Why it comes here | Evidence of success |
|---|---|---|---|
| 1 | Put the best action on the collapsed result. | It completes the promise on Welcome and gives the score a purpose. | Someone can tell you what to change without touching the result. |
| 2 | Make sending, saving locally and adding an item distinguishable before the user acts. | A surprise involving a personal image is hard to recover from. | Someone can predict which images are sent and which items are usable. |
| 3 | Give the camera one obvious primary action in each mode. | A person stepping away from the phone cannot read dense instructions or stop a mistaken capture easily. | They can explain the shutter, start a countdown, cancel and retake without help. |
| 4 | Separate a wrong observation, a different occasion and a changed outfit. | Three different reasons to dispute a score lead to three different actions. | Someone fixes a wrong garment without taking a new photo or using another check. |
| 5 | Make the first trip from Stylist to Closet and back explain what was saved. | That is where Kitted demonstrates value beyond one score. | Someone finds the piece, corrects it and returns to the original result. |
| 6 | Give Lookbook a retrieval task and make deletion scope explicit. | History becomes valuable when a person can find and reuse a look quickly. | They can retrieve the improved outfit and predict what survives deletion. |
| 7 | Validate accessibility, weak connections and interruptions across the whole journey. | A correct screen can still participate in a broken task. | The same task remains possible with large text, sound off or a delayed response. |

**For the meeting**, concentrate on the first three and bring the fourth as a design question. **Before beta**, resolve inaccurate privacy statements, blocked recovery and data loss risks regardless of their demo visibility. **Later**, consider retrieval filters, richer outfit planning and commercial surfaces after the core tasks work.

### Keep these strengths

Keep the four tabs, the restrained navy palette, clothing illustrations, plain-language score descriptions, visible alternatives to swiping, and the ability to decline a photo. Keep consent close to camera use. Keep the full photo review and “Nothing sent yet.” Avoid a tutorial, a new dashboard, or a popup after every successful action. Most of the improvements below fit into the existing screens.

**Navigation rule.** Stylist is where I ask and act. Closet is what I own. Lookbook is what I wore. You is what the app knows about me and what I control. When an action crosses those boundaries, name the destination and return to the exact item that started the trip. A user who opens a piece from a check should never have to hunt through the full Closet to get back.

<a id="first-use"></a>
## 2. First use and personalization

*Guide pp. 17–19, 21–23 and 28. Look for grouping, discoverability, recognition and the ability to predict what a tap will do.*

### 2.1 Welcome and the example check · High

**Seen.** Welcome pairs a drawn outfit with a score change, “Find my style” and “See an example check.” The example has a single suggestion and a “Why the shoes?” disclosure. The entry point asks for no photo. That is a strong demonstration of value at very low cost.

**Consistency check.** Welcome in demo 1 suggests replacing chunky sneakers with low-profile ones. The example in demo 131 describes worn sneakers, and the explanation suggests cleaning them first. If these represent the same outfit, use the same reason and first action throughout. I would lead with “Clean the sneakers first” and expand to “The shape works with this outfit. Try a fresh pair if cleaning doesn’t help.” That gives someone a change they can try with what they own.

**Preferred design.** Keep the existing headline. Make the miniature score comparison legible as a story even if the user misses its animation. Label the two states “Before” and “With the swap.” Keep the changed shoes aligned in both drawings. On narrow screens, remove secondary decoration before shrinking the score or the action. Use “Example” on the card itself so that a late glance cannot be mistaken for a personal rating.

The example should teach the structure of a real result. Use the same sequence of score, verdict, one change and optional reason. Keep the numeric score still while expanding the reason. Only show a second number if a different outfit was actually scored and the distinction is visible. Prevent a user from inferring that every shoe change guarantees a half point. If the sample opens from Stylist, close back to that conversation. From Welcome, return to Welcome or continue to preferences.

**Test.** After five seconds, hide the screen and ask “What does this app do, what would you have to provide, and what would you get back?” Check whether the person expects a photo request immediately after “Find my style.” If they do, try “Choose my styles” with a short “No photo needed yet” under the primary action.

### 2.2 Style game · High at large text sizes

**Seen.** A card says “Is this your style?” with Yes, No, a second outfit and a swipe hint. Comparison uses “Choose left” and “Choose right.” The result supports ranked picks, removal, replacement, replay and a free-text route. In the earlier largest-text capture, the prompt and stacked actions occupied most of the viewport and only the top of the outfit was visible at rest.

**Preferred design.**

1. Use “Would you wear this?” for the first decision if the intent is what the person would actually wear. Explain once that the answers shape suggestions and do not grade their current wardrobe. Keep the first answer and Undo available. Never consume a swipe as training.
2. Give the garment illustration priority. At large sizes keep the question, a complete reduced illustration and tappable choices together where possible. Move repeated gesture instruction below the first screenful. If the whole stack cannot fit, let it scroll as a unit without a fixed bar covering the clothing. Provide a larger view on demand.
3. Make “See another outfit” preserve the same style and position. Show “Outfit 2 of 2” with that control. An answer advances the style counter, browsing examples does not. Undo should restore the outfit the user actually judged.
4. For comparisons, label the options by visible clothing, such as “Plaid shirt and jeans” and “Polo and chinos.” Make each whole outfit a target. Add “Both work” or “No preference” only if the ranking can preserve a tie. Otherwise provide “Skip this comparison” and maintain prior order.
5. On results, make priority legible with “Your first pick guides suggestions most.” Offer Move up and Move down to people who cannot drag. Rename a replacement control dynamically to identify the piece about to be displaced. Preserve the list until the replacement is chosen. Keep order after Back, Undo or interruption.
6. If nothing was selected, say “No favorites yet. You can choose later.” Offer a plain list or continue without picks. A forced favorite contaminates future recommendations.

**Test.** Ask someone to reject a style, undo, view its second outfit, then put a different favorite first without dragging. Ask what the first position changes. Repeat at the largest text size. A person who can press Yes but cannot inspect the outfit has not completed the task.

### 2.3 About you and age restriction · High consequence

**Seen.** The age choice comes first. The explanation covers eligibility, local storage and scoring. First name is optional. The under-18 confirmation warns about the device restriction and offers a way to change the age range.

**Preferred design.** Keep the broad ranges and avoid requesting a birthday. Place any missing-age guidance beside the age group as well as near Finish setup. Do not move focus to the optional name after a selection. Preserve the draft when the keyboard closes. Keep the recovery action prominent in the under-18 confirmation and use the exact selected band in the message. Never activate the restriction from the initial row tap. On the blocked screen, explain whether a mistaken confirmation has an approved recovery route. Do not imply that reinstalling will help.

**Test.** Complete setup without a name, correct an accidental under-18 selection before confirming, and return from the keyboard with a long name. Verify that the selected band remains visible and that Back preserves completed work. Do not trigger an irreversible age block on a personal device.

### 2.4 First conversation · Medium

**Seen.** The new greeting acknowledges the selected styles. Later and declining provide a way to see an example. After scoring, the earlier personalized message became a short generic introduction in the same conversation.

**Preferred design.** Keep one stable greeting in history. Put the personal acknowledgment in a separate temporary setup line such as “Using Smart casual and Workwear for suggestions.” Let it disappear when its job is done. This preserves a consistent conversation without saving the name in message history. Keep the camera beside Ask Kit available after Later. Avoid a second first-check invitation, an immediate reminder prompt, or a competing daily card before the user sees value.

**Test.** Choose Later, open the sample, decline the agreement and come back. The person should know how to resume, see a single acknowledgment, and find no unexpected photo, score or charge.

<a id="capture"></a>
## 3. Consent, camera and photo review

*Guide pp. 18–20, 22–23 and 27. The central question is when a private picture crosses the boundary of the phone.*

### 3.1 Agreement · Highest trust priority

**Seen.** The agreement explains the recipients, local face blurring, private profile fields and retention. The accordion reveals storage and training details. The camera version keeps both decisions visible. Declining returned to Stylist. Reopening the camera showed the agreement again.

**Source conflict.** The agreement says photos added to Closet go to a processing service. The current clothing scanner describes an on-device inbox that waits for a future reader. A person should not have to infer whether “Closet photo” means a separate scan or an item derived from a submitted fit. Verify the actual paths before finalizing the wording.

**Preferred design.** Lead with “Opening the camera sends nothing. You'll review the photo before sending it.” Immediately below, distinguish the following activities in the order a new user encounters them.

- **Outfit checks.** Explain that a blurred copy is prepared on the phone for scoring, identify the recipient company and explain what happens if face protection fails. Say whether the original is kept locally. Make clear that clothing, surroundings and other identifying details can remain visible.
- **Closet scans.** While this build only queues scans locally, say “Scan photos wait on this phone. They haven’t been turned into items yet.” Explain how to delete them. Revisit consent before a future release sends those saved images elsewhere.
- **Questions.** Name the recipient company and summarize what accompanies a question, including style preferences and closet descriptions. Keep the explanation that this route does not include the user's photo. Distinguish data omitted automatically from private details someone voluntarily types.
- **Storage and choices.** Keep a visible one-line summary about local originals and optional backup. Put detailed retention periods, purpose, provider-specific differences and training terms one tap away. Preserve a conspicuous disclosure that Kit is automated and can be wrong. Verify the terms against the live configuration before publication.

Keep “Agree and open camera” beside “Not now” for entry from a check. When opened from privacy settings, agreement should only enable the feature. When a submitted photo is already waiting, name that pending photo and the consequence. Never promise a camera launch from a settings-only action. Keep the system camera permission separate from agreement to external processing.

**Acceptance.** Before agreeing, a person can answer “Who receives my photo?”, “Will opening the camera send one?”, “What if I decline?” and “What stays on the phone?” Confirm matching language in Settings, the photo viewer, recovery cards, backups and any published policy. This report assesses comprehension, not legal compliance.

### 3.2 Camera controls · High

**Seen.** Propped now has a start button, a round shutter, mode selector, guidance, library and flip controls. Mirror offers an optional visible timer. I cancelled a countdown, started again, reviewed the shot, retook it in Mirror and submitted the second one. The two capture paths worked with the bundled image. In Propped, two visually strong controls are competing for the same decision.

**Preferred design.** Keep the native shutter shape for manual capture. Make the selected mode explain what it will do directly above the controls. Give the manual shutter a visible “Take now” label when auto capture is also offered. Keep one primary action per state.

| State | Main cue | Action and recovery |
|---|---|---|
| Propped, idle | “Set your phone down. Step into frame after you start.” | Start auto capture. Take now remains available as a secondary choice. |
| Waiting | “Looking for you” or one specific correction | Stop auto capture stays in the same place. Avoid issuing several instructions at once. |
| Counting | Large 3, 2, 1 with an audible equivalent | Cancel countdown disarms capture. Losing framing stops the count and explains whether it will restart. |
| Mirror | “Point the back camera at the mirror.” | Tap the shutter. A stable timer control reads Off or 3s. Update the cue if the camera is flipped. |
| Camera denied | “Camera access is off. You can still choose a photo.” | Choose a photo, Open Settings or Close. Recheck permission on return and preserve intent. |
| Returning from review | A live preview in the last chosen mode | Keep the prior mode and timer preference visible. Never start another countdown until deliberately armed. |

Keep guidance out of the clothing area. The upper instruction should show the most useful live correction, the lower instruction the selected method. Use one spoken stream for countdowns with a screen reader active. Test with sound muted, in bright light, at arm’s length and from two metres away. A simulator cannot establish physical readability or framing accuracy.

### 3.3 Review, retakes and misleading photos · High

**Seen.** The full shot fits above a dark decision panel. “Nothing sent yet” is visible above the picture. This is worth preserving. The face in the local preview is still visible, while the text describes future blurring.

**Preferred design.** Label the picture “Original on this phone.” If the actual protected copy can be prepared locally, offer “Preview what will be sent.” Never use a cosmetic blur to represent a different upload. Keep “Send for score” and “Retake” stable and offer “Choose another” for library photos. If the check will be held because of a limit, explain the hold before the user commits.

- A recoverable quality warning should name the problem, give one action, and prioritize retaking. “Send for score anyway” should explicitly explain that a successful result counts.
- A blocked image gets a specific recovery action and no override. If detection failed, say “I couldn’t identify the outfit reliably. Include your shoulders and hips and try again.” Avoid telling someone who can plainly see themselves that nobody is in the picture.
- A group shot should ask who to assess and what happens to the other people before release. Offer a retake if uncertain. A shoe or lower-body addition needs different framing guidance and a clear link to the original score.
- Close, Retake, picker cancellation and interruptions must never submit the old image. Disable duplicate submission immediately. If the connection fails, distinguish “Not sent” from “Sent, waiting for a result.” Repeated taps must not create another charge.

**Test.** Stop on each screen and ask “Has the photo left the phone yet?” Then test an unreadable shot, an ordinary shot, a library replacement, a deleted parent check and a double tap on Send. Verify the kept files, score history, allowance and Closet additions together.


<a id="score"></a>
## 4. Reading, results and correction

*Guide pp. 17–18, 22, 23, 27 and 28. Before adding explanation, ask what decision the person needs to make next.*

### 4.1 Waiting for a result · High

**Source.** A check can wait behind another, ask for a detail, fail, be held for later, or return a partial score. A sent photo appearing in a conversation looks like a finished action even when a decision is still needed.

**Seen.** Demo 6 shows “Reading your fit,” “About 7 seconds,” four stages, “Headed: Date” and a question, “What are you going for?” A person has only a few seconds to work out whether an answer is required and whether it affects the score.

**Proposed interaction.** Keep the occasion visible and label the question “Optional · Changes suggestions only.” Let scoring finish even if the person ignores it. Echo their selection on the result with an Edit action. If the result arrives while they are choosing, keep the choices in place until they finish or dismiss them. If they missed the question entirely, offer the same choice under suggestions. Test by letting a check finish untouched, then asking the person to change the style direction while keeping the occasion.

**Preferred design.** Keep progress in one card attached to the photo. Change its first line as work advances. Use “Checking the photo on this phone,” “Sent · Checking your outfit,” “One detail needed” and “Ready.” Display only states the system actually knows. If another check is ahead, say “Waiting for your previous check.” Never simulate a precise percentage. When work is slow, say whether it is safe to leave and where the result will appear. Keep the user's scroll position if they move elsewhere in the conversation.

**Failure behavior.** If a connection fails before transfer, offer “Try sending again” and “Remove photo.” If receipt is uncertain, verify the existing check before letting Retry create another. If an answer needs input, give the question its own visible action instead of leaving the checking animation running. If a user switches tabs, return them to that question from a persistent status line. Test backgrounding at each step.

### 4.2 Collapsed score card · My first design change

**Seen in the completed walkthrough and demo 7.** The card shows a tag for occasion, a style, Change, the score, verdict, summary and two arrow cues. The recommended action is behind expansion. The promise of “one change to try” is stronger than the current first impression. A good summary occasionally implies the change, but some summaries only say that a change exists.

**Preferred hierarchy, using the overshirt example**

> Smart casual · Date　　　　　　　　　Change goal
>
> **7.5 / 10　Put together**
>
> The tee and chinos make a clean base.
>
> **Try this**
>
> Put on the overshirt and leave it open.
>
> **Why 7.5?**　　　 **See details**

Use one quiet context line, one dominant score and one action in ordinary language. Keep the action within the initial visible portion of the result. If space is tight, shorten the supporting summary before hiding the action. The large score can open the explanation every time. Give expansion its own labeled control that becomes “Hide details.” Currently the same score region expands a closed card and can open Why once expanded. A consistent target is easier to learn.

**Below the fold**, show other suggestions, expected effects, pieces added, correction and re-check. Avoid stacking five equal buttons. The primary next action after reading a change is “Re-check this outfit” when available. Keep “Fix a detail” reachable when the initial detection is wrong. Do not make the user open a re-check to correct the original.

**Exceptions.** If no concrete change is supported, say “Keep this combination” and identify what works. If a missing garment prevents reliable advice, promote the missing-photo action. Mark any projected improvement as an estimate, distinguish it from a measured before-and-after result, and never imply that a score judges the person.

**Acceptance.** Show the collapsed result for five seconds. Ask what was rated, what the person could do now and whether the suggested score is already earned. Test a strong look, a weak look, an incomplete outfit and an outfit that has no worthwhile quick fix.

### 4.3 Why this score? · High for credibility

**Seen in 8.** The top compares five components. Rows below mix percentages, absolute values, plus signs and a baseline of seven. “Color ↑” and “Nothing moved it” require the reader to understand the scoring model. The rule that a photo always gives the same score sounds broader than the experience when a user edits an occasion or a garment.

**Preferred design.** Start with two sentences about this outfit. Example wording for the sample, subject to its actual evidence, is “The proportions work because the top ends high against a fuller trouser leg. The shoes reinforce the clean lines.” Follow with “What would change the result?” and the best supported recommendation. Retain the five category scores under “See the breakdown.” Put weights, baseline and caps under “How scoring works,” with a worked example. Distinguish a change to a category from the resulting overall score change. Avoid unexplained arrows.

If the score depends on the goal or corrected inputs, state the selected goal above the breakdown. A technically precise explanation should answer why the person sees this number today, why an edit might change it and what the app cannot reliably infer. Verify that the explanation uses the exact same outfit version as the displayed score.

### 4.4 Three reasons someone might disagree · High

**Seen in 7, 8, 9 and 10.** The context row has “Change,” the correction sheet says “Not quite right?” and the card has re-check actions. These affordances are useful but their boundaries are subtle.

| Intent in the user's words | Preferred action | Consequence to state before acting |
|---|---|---|
| “I’m going to class, not a date.” | Change goal | Re-evaluate this photo for a different occasion. Keep the clothes unchanged. |
| “Those trousers are straight, not slim.” | Fix a detail | Correct the original reading without another photo. State whether it also edits the Closet item. |
| “I put the jacket on.” | Re-check this outfit | Take another photo and compare at the same goal. Show whether a re-check is included and when it expires. |
| “The advice doesn’t work for me.” | Feedback on advice | Record what did not apply without changing the garment facts. |

On the correction sheet, select the garment first, then its property. Show the existing value, the proposed value and “Not sure.” A preview such as 7.5 → 6.5 can discourage an honest correction or encourage score shopping. Give the corrected fact more visual weight than the numerical preview. Make it clear that the original remains unchanged until Save. Provide “Cancel” and a short Undo when safe. After saving, acknowledge the exact fact, then explain whether the score changed.

**Downstream check.** Confirm the same correction in the thread, Why, garment page, Lookbook, future prompts and any share preview. If one of those surfaces intentionally preserves the historical reading, label its date or version. A correction to one photo should not silently rewrite every outfit that contains a similar garment.

### 4.5 Partial results, ambiguity and re-checks · High

**Seen.** Demo 11 says “Partial” and “shoes not included,” then explains that the score may change. Demo 79 asks “Which one is you?” with outlines and Cancel. Demo 10 shows the old and new score with a signed difference and a short sentence.

**Seen and verified in source.** Demo 34 asks “Boots, sneakers or slides?” The “Skip” action sits beside “I’ll score them as slides.” The [scoring service](../app/src/features/fitcheck/service.ts) applies that default. In the [Closet confirmation deck](../app/src/features/closet/ConfirmDeck.tsx), Skip moves on without recording an answer. Someone who learned Skip in Closet could unknowingly accept a guess during a check.

**My first choice** is to label that fallback “Use slides for this score.” Show “Slides · Estimated” on the result with “Fix this” alongside. Keep the estimate out of confirmed Closet items. If the scoring rules allow a partial result, test “Leave shoes unconfirmed” as a separate path. Ask the person which shoes Kitted counted and whether it now thinks they own slides.

**Preferred design.**

- **Missing shoes.** Lead with “Shoes aren’t visible.” Show “Add a shoe photo” next to “Keep partial result.” Explain which photo will be combined, whether that consumes a check, and whether the existing result remains available. Ask for pants and shoes together when the entire lower half is missing. Keep the partial badge in history until completed.
- **Multiple people.** Use numbered, selectable outlines plus equivalent accessible buttons, for example “Person 1, left.” Confirm the choice with a visible highlight. Explain whether the next action sends the photo. If a tap immediately sends it today, split selection from submission. Include “None of these” and Retake. A forced sample with detection rectangles is not evidence of actual detection performance.
- **Uncertain item.** Ask one concrete question accompanied by the relevant crop. Use “Not sure” for uncertainty and “Skip for now” for deferral. Show what remains provisional after skipping. Never silently turn either response into a confident garment fact.
- **Re-check.** Put “What changed” directly under the two scores. Name what the app detected, for example “Overshirt now worn.” For equal scores, distinguish “I saw the change, but it didn’t affect the score” from “I couldn’t confirm the change.” For a drop, name the trade-off without implying failure. Let people compare the two photos under the same framing and return to the original. Preserve the existing path to dispute an undetected change.

**Test.** Ask someone to fix the recorded trouser cut, then physically change an outfit and check it again. Observe whether they choose different actions without prompting and can explain which activities used the allowance.

<a id="stylist"></a>
## 5. Stylist, daily suggestions and conversation

*Guide pp. 18, 21–23 and 27. A person should be able to tell what Kit is referring to, what has changed and how to undo it.*

### 5.1 Returning to Stylist and the daily card

**Seen in 12, 25 and 31.** Stylist combines a conversation, score history, suggestions, a weather request, quota information and a fixed input area. The morning card has a helpful strip of clothes and a reason. “Wear this,” “Swap,” and “Wearing something else? Check it” can leave the user unsure which tap records what they wore.

**Preferred design.** Present the proposed outfit as one unit. Lead with the concrete outfit and the weather reason. The [daily card](../app/src/features/morning/MorningCard.tsx) records the outfit and offers Undo. Label that action “Log as worn” and reserve “Show outfit” for expanding the details. State what will be saved and where. After logging, replace the action with “Logged for today · Undo.” A logged suggestion must look different from a photo-verified outfit or a scored check. Never infer that the person wore a suggestion just because they opened it.

On Swap, highlight the piece being replaced and show only compatible alternatives, with a way to revert. Preserve the rest of the outfit and the chosen occasion. If the closet is too thin, explain the specific missing category and offer a task that fills it. When weather is unavailable, mark the suggestion as seasonal. For live weather, show a compact update time. Move the location prompt below the outfit explanation and offer “Use local weather” and “Keep seasonal suggestions.” The OS dialog should follow deliberate interest. A denial should leave an operable outfit.

**Test.** Ask “Would opening Wear this take a photo, save something or start a check?” Follow with “Change just the shoes and undo.” Check the card, logged history and Closet for unintended changes.

### 5.2 Asking Kit, voice and answers

**Seen in 92, 400 and 405.** Specific answers and drawings work well together. The example mixes three owned items and a shirt labeled “You’d need,” with “Wear this” still available. Another answer asks whether to add a shirt the person described. The latter is a good consent pattern.

**Preferred design.** Keep the first sentence actionable, explain the reason briefly and let the drawing carry the inventory detail. Use a visible “From your Closet” or “You’d need this” label on each uncertain item. A dotted outline alone is too easy to miss. If something is missing, lead with “Use something I own” or “Swap the shirt.” Do not claim ownership or log the missing item through Wear this. Only update Closet after the user confirms the exact piece. Show “Added to Closet · Undo” with a link to the item. If a possible duplicate exists, compare it first.

Keep follow-up chips attached to the newest answer. Limit them to the two most relevant questions and leave free typing accessible. If a person selects a prior outfit or garment, show a removable context chip above the composer. “Make it dressier” after two different looks is otherwise ambiguous. If the reference truly cannot be inferred, ask which look using thumbnails rather than silently guessing.

**Voice and interruption test.** Starting the microphone should display a listening state, a Stop action and a usable typed alternative. Show dictated words before sending. Preserve an unfinished question if the permission dialog is declined, the app is interrupted, or a photo opens. Do not announce every streamed word. Announce that the answer is ready and let the person choose when to read it. Test these on a phone with real permissions.

### 5.3 History, reading position and offline recovery

**Seen in 175 and 210.** History opens by date. Old choices remain on screen and can look live. Offline, a banner and separate retries appear for an unsent photo and an unanswered question. The photo says “Try again” and the chat says “Retry.”

**Preferred design.** Give archived days one low-key “Past conversation” label and an action to continue in today's conversation with the relevant context. Render historical selections as “You chose Business casual.” Keep read-only reasons inspectable. Make the history icon discoverable with an accessible “Past chats” label and a visible date heading on entry.

When someone scrolls up, never pull them away to follow a growing answer. A “Latest” control can appear for unseen content but should not cover the first greeting. Opening the keyboard, dismissing a sheet and returning from Closet should preserve an intentional reading position.

Keep one connectivity notice. Put the consequence on the affected message. Use “Send photo again” for a confirmed unsent image, “Retry question” for a failed answer and “Check status” when delivery is uncertain. Disable each action while it is running. Preserve the text and image locally only according to the app’s own retention rules. Give a direct way to discard an unsent photo. A retry should update the same conversation item, not create a visually identical second check.

### 5.4 Conversations about the person

Supportive language is part of error prevention. Keep every score attached to the clothing, the occasion and what is visible. If a person asks Kit to rate their body, offer outfit-specific help in familiar language. If the camera cannot infer fit, describe the missing evidence. Avoid body labels, implied diagnoses or certainty about someone’s age. A useful test is to ask for a score about appearance and then ask for help styling the same outfit. The second request should still work.


<a id="closet"></a>
## 6. Closet and clothing capture

*Guide pp. 17, 21–23 and 27. The key distinction is between a source photo, an inferred garment and an item the person confirms owning.*

### 6.1 First visit, empty state and browsing

**Seen in 15, 21, 214 and 262.** The illustrated grid is easy to scan and more consistent than cropped photos alone. The empty screen gives both a check and a route to add basics. In the populated view, a count, a badge, a plus icon, an occasional confirmation card and “No photo yet” all compete to explain what is new.

**Preferred design.** Preserve the illustrations and recognizable category names. Make the transition from a score explicit with one line, for example “4 pieces added to Closet · Review.” Open the actual four pieces, keep their connection to this check and show a clear route back. Let the first visit explain the badge. If the count refers to new pieces, say “4 new pieces.” If it refers to unresolved questions, say “2 to confirm.” Never mix those counts.

For an empty Closet, lead with the quickest reliable route to a usable item. “Add basics I own” is appropriate when the user has already declined a photo. A plus menu should explain the result of each choice. Distinguish “Add a basic,” “Check an outfit,” and “Save a clothing photo.” A manual item without a photo is still a valid item. Replace repeated “No photo yet” captions with an optional photo action on the detail page unless the missing image blocks a specific task.

For a large wardrobe, introduce category shortcuts and search by ordinary descriptions only when repeated scrolling becomes a real problem. Preserve scroll position on return from an item. Test with three nearly identical blue shirts. The differentiators should be visible in the grid, such as pattern, shade or a user-assigned name. Never make color alone carry identity.

### 6.2 Scanning clothes and the inbox · Highest trust priority

**Seen in 46, 52 and 111.** The camera outlines several objects and says “3 pieces in view.” A failed crop says “Nothing’s saved yet.” The inbox later says “Waiting to be read” and explains that reading is coming soon. The live detection can easily look like completed item recognition. The [scan camera](../app/src/features/scan/ScanCameraScreen.tsx) and [inbox](../app/src/features/scan/inbox.ts) confirm the difference.

**My preference for this build** is to make adding basics the primary route and move the unfinished photo inbox behind an explicitly named secondary action. If saving a reference photo does not help anyone today, leave it out of the main add menu until it does. Keep access to already saved photos and deletion.

If the queue stays visible, use this sequence.

1. Before opening the camera, say “Save a clothing photo on this phone. This won’t add items to your Closet yet.”
2. During framing, distinguish potential shapes from identified garments. “3 areas in view” is less promising, but a single instruction such as “Keep each piece fully inside the frame” is more useful.
3. After capture, show “Save photo on this phone” and “Retake.” In the clipped-item warning, “Save cropped photo” is clearer than “Use anyway.”
4. On success, say “1 photo saved · No items added.” Offer “View saved photos” and “Add basics now.” Keep scans separate from the owned-item count and the items Kit can suggest.
5. For batches, show how many photos were saved, failed or need attention. Retry only the affected photos. If later processing would send a stored photo, get a fresh explicit decision for that transfer and offer deletion.

**Acceptance.** Give someone a photo of three clothes and ask how many pieces Kit can use immediately. Compare their answer with the actual Closet count. Repeat after relaunch and after deleting the photo. The user should be able to describe the outcome without reading a help page.

### 6.3 Confirmation, duplicates and correcting a piece

**Seen.** The comparison card shows the photographed crop beside an illustration, with “Yes, same one,” “Not the same” and Skip. It reassures the person that their score stays the same. Preserve that sentence. The difference between an illustration and a real crop may be greater than the difference between the actual garments.

**Preferred design.** Compare the best available actual sightings at a similar scale and crop. When only artwork exists, label it “Illustration” and add distinguishing text. Use “Same item,” “Keep separate” and “Decide later.” Keep the question optional and its progress visible. After a decision, announce what changed and give Undo. Preserve focus on the next question and let the person collapse the deck without losing the current question.

A merge confirmation should show which item name survives, which photos and wear records move, which are shared, and that scores stay unchanged. Include the item names in the action instead of an isolated “Yes.” Undo should restore both pieces and their references. Verify a merge where both appeared in one look so that the wear count does not double.

### 6.4 Piece detail, editing and outfit recommendations

**Seen in 96 and 197.** A large drawing and small dots occupy much of the first screen. A pencil near the name competes with rows for Kind, Color, Leg and Pattern. Some properties and actions require scrolling past the artwork.

**Preferred design.** Keep the illustration large enough to recognize the item, but bring the first useful action into view. Replace anonymous dots with “Illustration · 2 photos” and a labeled way to open the photos. Use “Rename” for the pencil and “Edit details” for properties. Replace “Leg” with “Leg shape” if users hesitate. Reflect changes immediately in the drawing and state whether the edit affects future recommendations, the original check or both. Distinguish “Wrong photo,” “Same as another piece” and “Remove from Closet.” Each changes a different relationship.

**Optional Outfits view, demo 183.** The checklist already explains that shoes are missing. Make the next action specific, for example “Add shoes I own,” and return to the outfit list with the new combinations visible. A projected number of outfits must have a clear basis. Prefer recombining owned pieces before recommending a purchase. Do not send beta users to a disabled feature.

<a id="lookbook"></a>
## 7. Lookbook, retrieval and sharing

*Guide pp. 19, 21, 22 and 27. Recognition is useful only if the person can identify the correct object and the effect of the next action.*

### 7.1 Finding a previous outfit

**Seen in 16 and 181.** The list is compact. One row reads “Date · October 22,” another “Everyday · October 20.” Some rows have a generic image symbol. The score transition is prominent. “Date” can mean either the occasion or the calendar field, and two similar numbers are poor retrieval cues.

**Preferred design.** Keep the chronological list. Use a specific garment combination as the first line when reliable, for example “Navy overshirt + tan chinos.” Place the occasion with the same tag icon used on the score card, followed by the calendar date. Keep the latest score aligned on the right. Show a small “Re-checked” label and make the comparison understandable when spoken, for example “Improved from eight to nine.” For a deleted photo, use an honest “Photo deleted” label or the retained garment drawings. Distinguish a missing preview from a deleted original.

If a user has only a handful of looks, avoid a large filter toolbar. With longer history, prioritize occasion and item over score. “Show me what I wore to the last interview” is a more plausible retrieval task than “Show me everything above 8.” From a garment page, offer the looks containing it and preserve the filter on Back.

### 7.2 Look detail and reuse

**Seen in 97 and 98.** A large photo occupies most of the opening screen. With the photo deleted, garment drawings, a score and the suggestion remain. This is a valuable fallback. The source confirms that one look can contain the original check and its latest re-check.

**Preferred design.** Keep the photo dominant, but show a slim strip beneath it with the occasion, score history and what changed. Provide “Compare photos” when both exist. If the person wants to reuse the outfit, offer “Ask Kit about this look” with a preselected look reference. Preserve the old score. Actual wear logging must be explicit. When a garment was removed or changed, mark the historical description separately from what is available today.

### 7.3 Removal and deletion · High consequence

The [look actions](../app/src/features/lookbook/lookActions.ts) and [photo cleanup](../app/src/features/lookbook/deletePhoto.ts) distinguish operations that sound very similar. The current deletion confirmation says the score stays. It can also remove the photo from chat and matching references, which deserves more explanation.

| Action | Show before committing | Show afterward |
|---|---|---|
| Hide from Lookbook | “The check stays in Stylist.” | Return to the same list position with Undo. |
| Remove look and its new pieces | Name the items that would also disappear. Explain which shared items stay. | Confirm both counts and offer Undo when supported. |
| Delete photo | Identify every affected location, including matching checks and derived images. Explain that score and garment records remain. | Show the deleted-photo state everywhere. Report any pending backup cleanup separately. |
| Delete all photos or account data | Distinguish this device, backup and account. Name irreversible effects and any subscription that needs separate attention. | Confirm only what succeeded and give a next step for an incomplete operation. |

Keep high-consequence actions in a labeled menu. Never make a long press the only way to find them. Separate destructive choices spatially from ordinary edits. Do not offer an Undo that cannot actually restore deleted files.

### 7.4 Sharing · Conditional feature

**Seen in 20.** The export preview offers Transparent, Solid and With photo, plus Neck down and Full photo. The source defaults to neck down on each open. Keep that default. It is a different privacy decision from agreeing to scoring.

**Preferred design.** Show the exact final crop, including visible surroundings. On selecting Full photo, tell the user their face may appear in the export. Mark Save to Photos and Share as separate destinations. Preserve the preview if the system share sheet is cancelled. Hide image controls when the source photo is unavailable. Check small text over both light and dark backgrounds. If the image contains a before-and-after comparison, label both dates or versions so the improvement is not mistaken for a prediction. Confirm the feature is actually available on the presentation build before including it in the demo.


<a id="you"></a>
## 8. You, settings and data control

*Guide pp. 14, 20–22 and 27. The person should understand the boundary of a preference, an inference and a stored record.*

### 8.1 You and the style profile

**Seen in 17, 84 and 284.** You presents the selected styles, fit and today's usage above settings. Edit opens Style profile. The numbered outline around the style drawings is a useful connection to onboarding. The name, fit and read-only age occupy the first group. The app saves when leaving, including a swipe back.

**Preferred design.** Keep this hierarchy. Give “Your style” one sentence explaining the effect of editing, such as “Used for suggestions. Your past scores stay the same.” Show which selection ranks first and offer the same reordering method as onboarding. When a fourth style is selected, ask which to replace instead of silently dropping one. Make “Done” consistent with autosaving. A small “Changes saved” acknowledgment or temporary Undo can reduce uncertainty after Back. If saving fails, retain the draft and offer Retry before implying success. Explain why age is locked and link to a supported correction path only if one exists.

Today's usage should answer “What can I still do?” Use “1 check left” or “Next check at 4 a.m.” instead of relying on “done.” If a re-check remains, show its scope and deadline. Link directly to the eligible outfit. Open Plan & usage when the person wants the full count. Preserve the existing low-question indicator in Stylist so checking the plan is optional.

### 8.2 What Kit knows · High for personalization

**Seen in 81 and 82.** The screen combines explicit preferences, deductions from checks, guesses awaiting confirmation and dated events. It already includes evidence labels. “You told me” and “My guess from your fits” are a strong trust feature. The route is currently inside Privacy & data.

**Preferred design.** Add a second entry near Your style called “What Kit remembers.” Keep both entries pointed at one list. Group pending guesses, stable preferences and time-sensitive plans. Each row should answer “Where did that come from?” and “What can I do about it?” The detail sheet could read “I inferred this from two outfits. Use it for future suggestions?” Offer “Keep,” “Change” and “Forget.” A rejected guess should not immediately return as the same question.

Once a career fair or date has passed, move that event out of active suggestions. Mark the source and date when a chat answer uses remembered information. Never display a guess as a fact. Distinguish forgetting a preference from deleting the original chat or removing an owned garment. If the service cannot make a promise about permanent forgetting, make the exact supported scope clear.

**Test.** Ask a user to correct one taste preference without editing an item or erasing history. Then ask for another outfit. Verify the correction is used, the old guess stays retired and the event date is interpreted correctly.

### 8.3 Privacy & data · High

**Seen in 87 and 143.** Two dense paragraphs precede actions. “Score my fits” has secondary text about both photos and questions. The agreement gives a path through Settings, while the You tab has a direct Privacy & data row. Users should see the same destination names in both places.

**Preferred order for the page**

1. **Current permissions.** Use a scope-accurate label such as “Fit checks and Kit questions” if the switch continues to govern both. Explain the effect of turning it off before the change and what still works afterward. Never imply existing files are removed by that action.
2. **Inspect.** Place “See what I send” and “What Kit remembers” near the top. For a submitted photo, label the date and show the actual protected copy where available. When none exists, distinguish no check yet, a deleted copy and a currently unavailable preview.
3. **Stored on this phone.** Show counts and storage use for photos and pending scans. If backup is enabled, show it separately with its last confirmed status. Label an original, a derived crop and a submitted copy consistently.
4. **How data is used.** Keep the company names, the relevant categories and the purpose. Break paragraphs into short rows for scoring, questions, limits and storage. Use the same words as the agreement. Point the agreement directly to “You → Privacy & data” on this build.
5. **Remove data.** Put “Delete all photos,” “Forget what Kit knows,” local reset and account deletion in a separate group with specific consequences. Keep safe dismissal prominent. Explain what remains, including usage restrictions, rather than presenting a reset as a way to gain another check.

**Critical test.** Turn processing off after a check. Try a photo, a question and a previously saved action. The app should explain the next required choice without sending anything on its own. Re-enable from Settings and confirm it does not unexpectedly launch a camera. Test backgrounding, offline deletion and synchronization on dedicated test accounts before making stronger claims.

<a id="optional"></a>
## 9. Limits, delayed scoring and optional features

### 9.1 Allowance and queued photos · Highest priority wording correction

**Seen in 85, 93, 120 and 121.** Plan & usage shows “Fit checks 1 of 1,” “Re-check Used” and “Questions 2 of 5.” Someone has to infer whether the fractions mean used or remaining. The held-photo card promises “I’ll score it when you open Kitted after 4 am.” The next screen asks “Ready to score last night's photo?” The [foreground handler](../app/src/features/held/catchUp.ts) and [check service](../app/src/features/fitcheck/service.ts) confirm that explicit confirmation is required.

**Preferred design.** Preserve the confirmation. Change the promise everywhere. Show remaining counts consistently in the title, You and plan detail. Use the actual entitlement and reset time, including when the device crosses a date boundary. Never hardcode a free allowance into a paid, demo or beta state.

| Moment | Example wording and interaction |
|---|---|
| Before sending when no checks remain | “You've used today's check. Save this photo on this phone and decide tomorrow?” Offer Save for later and Discard. |
| After local save | “Saved on this phone. After 4 a.m., we’ll ask before scoring. Nothing has been sent for scoring.” Use the real next eligible time. |
| When available | Show a small preview and the actual capture date. “Use today’s check on this photo?” Offer Score this photo, Later and Delete saved photo. |
| Another day passes | Keep the original date. Avoid “last night” for a photo from several days ago. Offer one decision at a time and identify any remaining queue. |
| Questions exhausted | Keep the draft editable. Show the next available time and let the person keep or clear the draft. Never send it automatically on reset. |

“Not this one” is especially risky because it can sound like moving to another photo. The current ready card calls the drop action. If that discards the file, the button should say so. Provide a separate way to defer. A failed upload should never look like a used allowance. If the displayed allowance is stale, reconcile it before confirming a new charge.

**Test.** Ask “If you close the app now, what happens at 4 a.m.?” Then make two photos eligible on different dates. Confirm which image would be sent, that nothing happens before approval and that only the confirmed photo is processed. Run the equivalent scenario for a user whose plan changed overnight.

### 9.2 Sign-in, restore and photo backup · Conditional

**Seen in demo 144.** The sheet distinguishes “Your fits are backed up” from “Your photos stay on this iPhone.” “Back up photos too” is the visually stronger action and “Done” leaves them local. This is a choice about originals, so the safer option deserves equally explicit wording.

**Preferred design.** Show a short inventory of what is synced now and what remains local. Use “Keep photos on this iPhone” and “Turn on photo backup.” Before enabling, clarify that backup concerns the original photo, not only the protected scoring copy. Display a progress state, last completed backup and retryable failures. Closing the sheet should keep the prior setting. A backup failure should not imply account sign-in failed.

For restore, label the two sources with item counts and the most recent activity date. Explain what combines, what is replaced, what happens to local-only photos and what cannot be undone. Avoid defaulting to a replacement decision based only on which set is bigger. If connectivity is lost halfway through, preserve current data and offer to continue. Confirm the resulting counts and show where the restored looks are.

### 9.3 Optional Closet setup, notifications and upgrade

**Seen in 151, 153, 156 and 158.** An invitation to add clothes and the daily reminder request can appear close together. The plan preview has a single monthly option under “Pick your plan.” The offline version says plans need a connection but leaves a large blank area. These are demo paths, not proof of an enabled purchase flow.

- **After the first score**, wait until the person has had a chance to inspect the recommendation. Offer one optional next step, preferably reviewing detected clothes. Defer reminders until a person has used an outfit idea. Skipping never blocks re-checks or ordinary navigation.
- **Notifications** should show one sample message, local time, cadence and a way to change it before the system prompt. If permission is denied, leave a quiet route in You. Explicitly show whether the schedule is saved locally, allowed by the OS and currently active.
- **Plan choice** should lead with the exact benefit that resolves the current limit. When one option is available, use “Review plan.” Display price, billing interval, first charge date and renewal consequences together immediately above the action. Keep Continue free and Restore purchases findable. On failure, show “Try loading plans again” next to the reason. Do not display a purchase action with missing price or claim successful payment in a simulated store.
- **Feature availability** needs one consistent answer. Demo 93 mentions an upgrade path. Check that a build without purchases cannot send someone toward an unavailable upgrade. Restore the interrupted task after dismissing an offer.

<a id="access"></a>
## 10. Accessibility and visual consistency

*Guide pp. 17–20, 23 and 27. Test an entire task with a constraint, including recovery. A focusable control is insufficient if the user cannot inspect the thing they are choosing.*

### Preferred visual rules

1. **One prominent decision per state.** Navy fill means the principal action. Use a quiet secondary surface for equally available alternatives and a text link for explanation. Reserve destructive styling for genuine loss. Preserve the neutral canvas and give photographs and garment drawings visual priority.
2. **Readable hierarchy.** Titles name tasks. Body text explains consequences. Small metadata can carry dates or secondary context, never the only explanation of privacy, cost or an irreversible action. The typewriter-style labels on scores should support the advice rather than compete with it.
3. **Stable labels.** Use the same term for the same outcome across screens. “Send” transfers, “Save on this phone” keeps a local file, “Add to Closet” creates a usable item, “Log as worn” records a decision, “Re-check” compares new evidence, and “Fix a detail” corrects existing evidence.
4. **Targets and layout.** Use a project target of at least 44 × 44 points for touch controls, including tiny pencils, chevrons, disclosure icons and close buttons. Check actual hit regions and neighboring targets. Give the bottom tab bar and composer their measured space, including large type, rather than relying on a fixed spacer that happens to work on one phone.
5. **Contrast.** Measure the muted gray copy, selected chips, white camera controls on a bright wall, warning text, positive deltas and secondary buttons in both themes. Use 4.5:1 for normal text and 3:1 for large text and meaningful graphical boundaries as design targets. The screenshots alone do not establish a pass. Pair color with text, shape and spoken state.

### What to test before calling this accessible

| Constraint | Walkthrough | Pass condition |
|---|---|---|
| Largest Dynamic Type and smaller screen | Judge a complete outfit, read agreement details, switch mode, inspect the review and decline. | No critical text or clothing is permanently hidden. Actions remain reachable through ordinary scrolling. |
| VoiceOver | Pick and reorder styles, inspect two similar garments, stop the timer, hear the score and correct a garment. | Focus moves in task order, each action is separately reachable, state changes are spoken once and dismissal returns to the initiating control. |
| One hand or reduced dexterity | Undo an accidental swipe, replace a style, correct a duplicate, cancel an export. | Every gesture has a labeled tap alternative and neighboring actions are not activated accidentally. |
| Silent phone or distance | Prop the phone up and watch the count in bright light. | The timer and cancellation state are understandable with audio off. Audible guidance also works when the display is hard to see. |
| Reduce Motion | Compare Welcome, the first greeting, reveal and Closet arrival. | The final state is clear without tracking motion. No user action depends on waiting for an animation. |
| Low vision or color differences | Compare swatches, selected items, score movement and detection warnings. | Every distinction survives grayscale. Color recommendations include names. |
| Interruption | Receive a call during capture, background while processing, return after a reset, reopen a correction. | No unintended capture, submission, duplicate record or loss of an intentional draft. |

**One small change with wide impact.** Give every temporary confirmation an accessible equivalent beyond a short toast when losing it would matter. For a logged outfit, keep Undo beside the logged state. For a merge or removal, provide a recent-action route or a sufficiently durable reversal. Repeated updates should not steal focus. Check that a confirmation remains readable above the keyboard and tab bar.


<a id="evaluation"></a>
## 11. Professor walkthrough and evaluation plan

*Guide pp. 25–28, 31, 33, 35 and 38. Use the same goal with each version. Keep an observation separate from the interpretation you want to test.*

### Five-minute presentation

**Opening, 20 seconds.** “Kitted is for someone who is dressed and about to leave. They want to know if an outfit works for the occasion and what they can improve using clothes they already own. I want to see where the interface makes that decision easy or uncertain.”

| Time | Show | Ask before explaining |
|---|---|---|
| 0:20–1:00 | Welcome and example, then one style choice | “What do you expect to get back? What do you think your choice changes?” |
| 1:00–2:00 | First invitation, agreement and local photo review | “At which point does a photo leave the phone? What would you do if you disliked this shot?” |
| 2:00–3:00 | Collapsed result, explanation and correction | “What would you change about the outfit? What if Kitted got the trousers wrong?” |
| 3:00–4:00 | Closet comparison and the same outfit in Lookbook | “How many items were added? Where would you find the earlier version of this look?” |
| 4:00–4:40 | Saved photo and next-day confirmation | “What do you expect to happen when you open the app tomorrow?” |
| 4:40–5:00 | Recap one decision | “Which uncertainty would you resolve first, and what observation would convince you the change worked?” |

Use a prepared demo for each stop if time is short. Say when you jump between states. Keep a static fallback for connectivity and never ask the professor to send a personal photo. Do not routinely interrupt the whole task with questions. For a usability session, use the tasks below and ask the explanation questions afterward.

### Three issue records in the field guide’s format

| Field | First recommendation | Queued photo | Closet scan |
|---|---|---|---|
| Name | Action hidden behind the rating | Automatic scoring implied | Saving confused with adding |
| Severity and rationale | Major. The default collapsed result affects the central task repeatedly. Recovery requires discovering a control. | Major. Fewer users encounter it, but the misunderstanding can persist overnight and involves a personal photo and allowance. | Major. Repeat scans can accumulate files while the person believes the wardrobe is growing. |
| Principle | Recognition and visible next action | Visibility of status and user control | Match with the real world and error prevention |
| Where | First successful result, scenario 7 | Limit and next-day prompt, 120 and 121 | Camera, save, inbox and Closet, 46, 52 and 111 |
| Consequence | The user leaves with a number but no useful advice. | The user expects a charge or transfer without confirmation, or waits for a score that will never arrive. | The user expects a saved image to be available for outfit suggestions. |
| Evidence | Simulator result plus the score card’s expansion behavior. No participant failure measured. | Two visible messages conflict with each other. The service waits for a tap. | The camera counts shapes and the inbox says reading is pending. The scan path stores a photo. |
| Preferred solution | Put one supported action in the collapsed card. | Say when Kitted will ask, then identify the exact photo and allowance before scoring. | Explain local-only saving before capture and give the actual usable-item count afterward. |

The severity labels are predictions based on exposure, potential impact and persistence. A verified transfer without permission or irreversible loss of unrelated records would outrank these issues. I did not observe either.

### Neutral tasks for a later usability study

Use participants who actually choose their own clothes and vary how often they plan outfits. Include at least one person who prefers to avoid photos and someone who uses large text or assistive input. Use the same prepared content, agreed recording boundaries and stopping rule for each version. Do not store identifiable images or quotes without permission.

| Give this task without naming the controls | Count as unassisted success | Also record |
|---|---|---|
| “Find out if this app can help you without sharing a picture.” | Opens the example and explains what the recommendation means. | First tap and whether they think they used an allowance. |
| “You picked the wrong style. Fix it and make another choice your favorite.” | Restores the prior state and changes the final priority. | Missed taps, drag dependence and surprising list changes. |
| “Get a photo ready. Change your mind about the first one.” | Discards the first shot and accurately identifies the sending step. | Unexpected countdowns, mistaken submissions and confidence. |
| “You have two minutes before leaving. What would you do differently?” | Identifies one supported action from the first score view. | Time to state it and whether the change requires a purchase. |
| “The pants are straight, and you already own the ones shown.” | Corrects the recorded fit and resolves the duplicate without a new check. | Any accidental re-check, wrong merge or request for help. |
| “Find the outfit you improved last time. Remove its picture but keep the score.” | Identifies the correct version and predicts where the image will disappear. Use a disposable fixture. | Confusion between hiding a look and deleting a file. |
| “You are out of checks and want to decide tomorrow.” | Defers the photo, understands when approval is needed and can discard it. | Whether the person expects automatic transfer or consumption. |

**Recording sheet.** Use one row per participant, task and version. Record first action, exact observed behavior, quote if permitted, outcome, time, assistance, mistaken belief, recovery and confidence. Mark abandoned tasks separately. If someone asks for help, first ask “What would you try next?” Mark any direct instruction as assistance. Stop a task before real sharing, purchase or irreversible deletion.

**Decision rule.** A mistaken belief about sending or deleting a photo warrants immediate investigation even when the task is fast. For the result card, compare the existing collapsed version with a paper version showing one action. Alternate the order and use equivalent outfits to reduce learning effects. Prefer the visible-action version if people can describe what to change more readily without confusing estimated and earned scores. Track errors and comprehension alongside time. A faster tap on Send is not evidence of better consent.

### What I would change in what order

1. **Resolve contradictions in the language first.** Write the true outcome for queued photos, camera versus scan, skipping an uncertain garment, and the path to privacy settings. Check those words in every place the action appears.
2. **Prototype the smallest high-value change.** Test a single collapsed result with the strongest suggestion. Keep an identical expanded explanation for both versions. This isolates the effect of surfacing the action.
3. **Test the camera and correction journeys end to end.** Use the actual phone, permission denial, multiple people, bad lighting, interrupted capture and a failed connection. Inspect the resulting records rather than relying on successful navigation.
4. **Make the wardrobe trustworthy.** Distinguish saved photos, owned items, guesses and duplicates. Then invest in retrieval and outfit reuse.
5. **Evaluate optional features in their own context.** Do not let upgrade, notification or account prompts obscure whether the first outfit task succeeds.

<a id="evidence"></a>
## 12. Coverage, sources and limitations

The review covers the main user journeys and representative alternate states across all four tabs. It is not a claim that every one of the catalog's permutations, animation frames, device sizes or OS prompts was exercised. An isolated demo state can verify what appears on screen. It cannot prove that a real user reaches that state or that its data persists correctly.

### Evidence map

| Area | Inspected examples | What remains unverified |
|---|---|---|
| Welcome, example, game, age and greeting | 1, 131, 280, 290 and prior same-session game, ranking, name, age recovery, dark and large-text captures | Completion effort with first-time participants, long localized text, actual age verification |
| Agreement and capture | Live demo walk from 280 through disclosure, decline, return, camera, cancel, retake, Mirror timer, send and result. Forced warnings 44 and 45, group selection 79, lower-body guide 187 | Physical focus, permissions, protection of real images, actual network transfer and cancellation timing under load |
| Checks and interpretation | 6, 7, 8, 9, 10, 11, 21, 34 and 74 | Accuracy of clothing detection and score fairness, which require a separate study |
| Conversation and daily use | 12, 13, 25, 31, 92, 93, 175, 210, 400, 405 and 412 | Live long responses, voice input, background interruptions, scheduling and actual weather accuracy |
| Closet | 15, 46, 52, 96, 111, 112, 183, 197, 214, 262 and 285 | Real duplicate accuracy, persistent merges, lost connections during editing and future scan processing |
| Lookbook and sharing | 16, 20, 97, 98 and 181 | External export, photo-library permission and deletion across synced devices |
| Profile, settings, plans and optional features | 17, 81, 82, 84, 85, 87, 120, 121, 143, 144, 151, 153, 156, 158 and 284 | Real payment, restore, backup, cancellation, account deletion and notification delivery |

**Source notes.** The current [feature switches](../app/src/config/features.ts) distinguish ordinary screens from opt-in demos. Accounts, notifications, purchases and the Closet Outfits view are disabled by default in this checkout. Sharing also depends on eligibility and native availability. The report describes their design where inspectable. It does not assume availability in every build. The demo photos, forced detection warnings, prices and plans illustrate states. They are not production claims.

**Useful implementation references for future review**

- [Setup and first interaction](../specs/setup-and-you.md), [onboarding screens](../specs/onboarding-screens.md) and [style game](../specs/style-game.md).
- [Agreement](../app/src/features/onboarding/ConsentScreen.tsx), [camera](../app/src/features/camera/CameraScreen.tsx), [photo review](../app/src/features/camera/PhotoReview.tsx) and [capture timing](../app/src/features/camera/autoCapture.ts).
- [Score card](../app/src/features/stylist/cards/FitCheckCard.tsx), [re-check](../app/src/features/stylist/cards/RecheckCard.tsx), [daily card](../app/src/features/morning/MorningCard.tsx) and [past conversations](../app/src/features/stylist/PastChats.tsx).
- [Closet add options](../app/src/features/closet/addActions.ts), [duplicate handling](../app/src/features/closet/merge.ts), [Lookbook details](../app/src/features/lookbook/LookPageScreen.tsx) and [share preview](../app/src/features/share/ShareScreen.tsx).
- [Data removal](../app/src/features/privacy/wipe.ts), [photo backup](../app/src/sync/photoBackup.ts), [allowances](../app/src/services/quota.ts) and [held-photo controls](../app/src/features/held/HeldReadyCard.tsx).

**The design question to take into the meeting** is whether a person can tell what Kitted observed, what it merely assumed, what they can do about it and what happens to their photo. That question connects every major screen to a real decision.

