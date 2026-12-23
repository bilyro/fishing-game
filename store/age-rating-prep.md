# Age Rating — Prep Answers

Both stores require answering a live questionnaire inside their own console
(App Store Connect / Play Console) — this can't be submitted in advance, only
prepared. These are honest answers based on the actual game content, ready to
paste in when task 3.5 is done for real. Re-check against the live
questionnaire's exact wording at submission time in case it's changed.

## What's actually in Dockside (source of truth for every answer below)

- Single-player only, no multiplayer, no chat, no user-generated content of
  any kind.
- No violence beyond catching cartoon/pixel-art fish (no blood, no gore, no
  harm to humans or realistic animals).
- No gambling, loot boxes, or randomized paid mechanics — nothing is
  purchasable at all (confirmed: no IAP, no ads, no network calls anywhere in
  `src/`, verified during this session's security review).
- Treasure chests are free: the lure touches one, you pick one of three, and
  every one holds play coins. Nothing is staked, bought or lost, and coins
  have no real value. Answer any question about random rewards on that basis.
- No profanity, no drug/alcohol/tobacco references, no sexual content.
- No user location, contacts, or personal data collected (see
  `store/privacy-policy.md`).

## Google Play — Content rating questionnaire (IARC)

Answer **"No"** to every content category prompt: violence, sexual content,
profanity, controlled substances, gambling, user-generated content, and
shares-location/personal-info-with-third-parties. Interactive elements: check
only "Users Interact" if the questionnaire asks about local device
interaction — do NOT check "Shares Location," "Digital Purchases," "In-App
Purchases," or "Users Can Communicate/Share Content" since none apply.
Expected resulting rating: **PEGI 3 / Everyone**, IARC's lowest tier.

## Apple — Age rating questionnaire

Answer **"None"** to every content-frequency prompt (cartoon/fantasy
violence, realistic violence, sexual content/nudity, profanity/crude humor,
alcohol/tobacco/drugs, mature/suggestive themes, horror/fear themes,
gambling — both simulated and contests). No unrestricted web access, no
user-generated content. Expected resulting rating: **4+**, Apple's lowest
tier.

## Checklist for when you actually fill these out live

- [ ] Re-verify current question wording hasn't changed on either store.
- [ ] Confirm the resulting rating shown matches the expectation above
      (PEGI 3 / 4+) — if either store surfaces a higher rating from a "No"
      answer, something's mismatched and worth a second look before
      submitting.
