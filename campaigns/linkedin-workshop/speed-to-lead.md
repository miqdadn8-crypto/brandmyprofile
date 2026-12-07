## SPEED TO LEAD: BrandMyProfile LinkedIn Workshop
2026-12-08 · no WhatsApp export yet (the page isn't live), so this is the setup plus the numbers to record from the first workshop

### The leak

**The biggest risk is the booking that never pays.** Every button on /linkedin-workshop opens WhatsApp with a message already typed: *"I'd like to book the LinkedIn Workshop + Profile (15 KWD). Please send me the next date and how to pay."* That person is ready to buy right now. If the reply takes hours, or says "date not fixed yet" and nothing follows, they don't come back. With no date on the page yet, every booking depends entirely on your first reply.

The rest, one line each:
- **Paid, but didn't show up.** On a live Zoom with no reminders, expect empty seats. Two reminders, with the Zoom link in the second, fix most of it.
- **15 KWD buyers whose profile isn't started.** The rewrite needs their CV, LinkedIn link and target job. Ask for all three in the first message, not after they pay.
- **10 KWD attendees never offered the profile rewrite.** The best moment to offer it is the evening after the workshop, when they've seen how much work the profile is.
- **"Tell me when the next date is" with no list.** Without a label and a message on the day the date is set, those people are lost.

There's no scorecard yet: the page isn't live, and no WhatsApp data was given. The table under "Measure again" is what to record from the first workshop.

### Messages (drafts: approve the exact words, then save as WhatsApp Business quick replies)

Fill in **[name]**, **[date]**, **[time]** and **[how to pay]** (for example a KNET payment link or bank transfer details).

**`/ws`: reply to a booking, when a date is set**
> Hi [first name], this is [name] from BrandMyProfile, thanks for booking! The next LinkedIn Workshop is **[date], [time] Kuwait time**, live on Zoom, 3 hours. Your seat: [Workshop, 10 KWD / Workshop + Profile, 15 KWD]. To confirm it: [how to pay]. Send me a screenshot once it's paid and I'll lock your seat.

**`/wsp`: add this for the 15 KWD seat (same chat, straight after)**
> For your profile rewrite, please send: 1) your current CV, 2) your LinkedIn profile link, 3) the job you're targeting. We'll write your headline and About section around that job.

**`/wsnodate`: reply to a booking while no date is set**
> Hi [first name], this is [name] from BrandMyProfile, thanks for your interest! We're setting the next LinkedIn Workshop date now. Shall I message you here as soon as it's fixed? You won't need to pay anything until then.

(Label them *WS – waiting for date*. A "yes" is their consent to that one message.)

**`/wspaid`: payment received**
> Payment received, your seat is confirmed ✅ [date], [time] Kuwait time. I'll send the Zoom link here the day before. Join from a laptop if you can: you'll be editing your profile as we go.

**`/ws24`: reminder, the day before**
> Hi [first name], see you tomorrow at [time] Kuwait time for the LinkedIn Workshop. Zoom link: [link]. Have your LinkedIn open and your CV handy.

**`/ws1`: reminder, 1 hour before**
> Starting in 1 hour ([time] Kuwait time): [link]. See you there!

**`/wsthanks`: the evening after the workshop**
> Thanks for joining today, [first name]! Here's your checklist and the message templates: [file/link]. If you'd like us to write your headline and About section for your target job, it's 5 KWD: just send your CV and your LinkedIn link. And if the workshop helped, a short Google review would mean a lot: [review link].

(For 15 KWD attendees, leave out the 5 KWD line and give the date their profile will be delivered.)

**`/wsmissed`: paid but didn't attend**
> Hi [first name], we missed you today! Your seat moves to the next workshop on [next date] at no extra cost. Does that work?

(That's a policy decision. Change it if you'd rather not carry seats over.)

**Booked but not paid: follow-up** (one owner, stop at a yes or a no):

| When | Message |
|---|---|
| Day 1 | "Hi [first name], just checking you got the workshop details? Happy to answer anything before you book." |
| 2 days before the workshop | "The LinkedIn Workshop is on [date]. Do you want me to keep a seat for you?" |
| Day after the workshop | "Sorry you missed this one. Shall I message you when the next date is set?" Label them *WS – waiting for date* if yes |

Say "seats are filling" only if it's true and you have a real seat limit.

### Who does what

| Situation | Who | Limit |
|---|---|---|
| Booking message during [hours] | [name] (backup: [name]) | `/ws` or `/wsnodate` within 15 minutes |
| Booking after hours | Away message, then [name] | By 30 minutes after opening, before other work |
| Payment screenshot | [name] | `/wspaid` within 1 hour |
| 15 KWD profile rewrite | [writer name] | Ask for CV + link at booking; deliver by [date, e.g. 3 days after the workshop] |
| Reminders | [name] | `/ws24` the day before, `/ws1` an hour before, to every paid seat |
| After the workshop | [name] | `/wsthanks` the same evening, `/wsmissed` to no-shows |
| Date set | [name] | Message everyone labelled *WS – waiting for date* the same day |

### Setup checklist

- [ ] Approve the messages above and save them as **quick replies** (WhatsApp Business → Business tools → Quick replies).
- [ ] Add **labels**:
  - *WS – asked*
  - *WS – waiting for date*
  - *WS – paid 10*
  - *WS – paid 15*
  - *WS – attended*
  - *WS – no-show*
- [ ] Make sure the **Greeting message** doesn't contradict a booking. The current draft asks people to send their CV. Add a line such as "Booking the LinkedIn Workshop? I'll send the date and payment details right away."
- [ ] Decide **how people pay** (KNET link, bank transfer, other) and paste it into `/ws`.
- [ ] Before each workshop, make a **broadcast list** of paid attendees for the reminders. A broadcast only reaches people who have saved your number, so also send the 1-hour reminder one-to-one to anyone who didn't reply to the 24-hour one.
- [ ] **Set the date on the page:** send me the date and I'll put it in `NEXT_DATE` so the page shows it.
- [ ] **Test:** from a personal phone, tap each button on the page (10 KWD, 15 KWD, hero, sticky bar) and check that the right message arrives and that your quick reply fits it.

### Measure again on: the day after the first workshop

Record these from your labels and payment records. Count them; don't estimate:

| Number | Where from | What it tells you |
|---|---|---|
| WhatsApp clicks on the page | Site analytics: `whatsapp_click` events with service `linkedin-workshop` | Interest |
| Booking chats started | Count of *WS – asked* | How many clicks became chats |
| Median first-reply time | 20 chats: their message time vs your first reply | Whether the 15-minute limit holds |
| Paid seats (10 / 15) | *WS – paid* labels | Conversion, and the share choosing the bundle |
| Attended / no-shows | *WS – attended* / *WS – no-show* | Whether the reminders work |
| 5 KWD upsells after `/wsthanks` | Payments | Whether the post-workshop offer works |
| Google reviews from attendees | Google profile | Proof for the next workshop's page |

If many chats start but few pay, fix the reply (price, payment method, date). If few clicks turn into chats, fix the page. Write the numbers into `brand/learnings.md` so the next workshop's page and messages improve.

### Sources and assumptions
- The page isn't live and no WhatsApp or payment data was given, so no reply times or conversion rates are claimed.
- The prefilled booking messages and the 10 / 15 KWD seats come from `src/pages/LinkedInWorkshop.tsx`.
- The 15-minute and 1-hour limits are defaults for chat leads. Change them to what you can keep.
- WhatsApp Business quick replies, labels, greeting and away messages, and broadcast lists are free, built-in features. US texting registration (A2P 10DLC) doesn't apply to your Kuwait WhatsApp number.
- The no-show policy, payment method, profile delivery time and review link are yours to decide; they're placeholders here.
- The main plan for CV enquiries is `campaigns/brandmyprofile/speed-to-lead.md` (measure-again date 15 Dec 2026).
