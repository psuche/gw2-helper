// Spec overviews: "how do I deal with X" PvP matchup write-ups for overviews.html.
// Written in our own words from game knowledge and the local game-data DB (skill and trait text), not from patch
// notes, so timings can drift after balance patches. Each entry says when it was last checked.
//
// Text format: **bold** works in every string. Keep the same sections in every entry so they read alike:
//   short (the game plan) → how (optional, for classes with odd resources) → burst (optional: the combo, step by
//   step, with what you see) → stealth (optional: every stealth source with duration and cooldown) → threats table →
//   weak points → vs (one block per build in `builds`, keyed by build id) → map (conquest decisions).
// Outside sources: Guildjen and Snow Crows only. Numbers come from the local game data (data/gw2.sqlite), which
// gives PvE values; when the game data lists two unlabelled values (PvE and PvP), both are given as a range.
// To add a spec, push another object onto `specs`. To add one of your builds, add it to `builds` and a matching
// key to every spec's `vs`.

window.GW2OVERVIEWS = {
  builds: [
    {
      id: 'galeshot', name: 'Galeshot', profession: 'Ranger', type: 'Power',
      source: 'Your "PvP Galeshot" build tab',
      weapons: 'Sword / Warhorn, Spear',
      gear: 'Berserker amulet, Rune of the Scholar',
      traits: [
        'Marksmanship: Clarion Bond, Farsighted, Remorseless',
        "Skirmishing: Primal Reflexes, Strider's Strength, Vicious Quarry",
        'Galeshot: Joy of Movement, Perilous Skies, Cloudburst',
      ],
      skills: 'Heal Soothing Breeze · Whirlwind, "Protect Me!", Signet of Stone · Elite Perfect Storm',
      kit: [
        '**Stunbreak:** "Protect Me!" (also gives protection and barrier).',
        '**Damage immunity:** Signet of Stone. Conditions and control effects still land.',
        '**Stealth:** Spear 5 (Panther\'s Prowl).',
        '**Projectile block:** Siege Turtle F2 Hunker Down: a 4 s barrier that stops incoming projectiles and pulses protection (30 s). It blocks, it doesn\'t reflect.',
        '**Mobility:** Whirlwind, Sword 2 and 3 leaps, superspeed from Soothing Breeze.',
        '**Cleanse:** almost none. This is the build\'s weak spot.',
      ],
    },
    {
      id: 'condithief', name: 'Condi core Thief', profession: 'Thief', type: 'Condition',
      source: 'Your "PvP Condi Core" build tab',
      weapons: 'Pistol / Dagger, Shortbow',
      gear: '',
      traits: [
        "Shadow Arts: Shadow's Embrace, Leeching Venoms, Shadow's Rejuvenation",
        'Trickery: Thrill of the Crime, Bountiful Theft, Sleight of Hand',
        'Deadly Arts: Deadly Ambition, Even the Odds, Potent Poison',
      ],
      skills: "Heal Hide in Shadows · Shadowstep, Blinding Powder, Infiltrator's Signet · Elite Dagger Storm",
      kit: [
        '**Boon strip:** Steal rips boons off the target and gives them to you and nearby allies (Bountiful Theft).',
        '**Interrupts:** Steal dazes (Sleight of Hand), Pistol 4 Head Shot, Shortbow 4 Choking Gas.',
        "**Cleanse:** Hide in Shadows, Shadow Return (3 conditions), Shadow's Embrace while in stealth.",
        '**Reflect:** Dagger Storm (and it bleeds while you move).',
        "**Mobility:** Shadowstep, Infiltrator's Signet, Shortbow 5 Infiltrator's Arrow, Shortbow 3.",
      ],
    },
    {
      id: 'weaver', name: 'Condition Weaver', profession: 'Elementalist', type: 'Condition',
      source: 'Guildjen guide', url: 'https://guildjen.com/condition-weaver-pvp-build/',
      weapons: 'Sword / Focus',
      gear: 'Sage amulet',
      traits: [
        'Arcane: Arcane Restoration, Final Shielding, Evasive Arcana',
        "Fire: Burning Precision, Smothering Auras, Pyromancer's Puissance",
        "Weaver: Elemental Pursuit, Master's Fortitude, Flow State",
      ],
      skills: 'Heal Ether Renewal · Armor of Earth, Primordial Stance, Lightning Flash · Elite Weave Self',
      kit: [
        '**Cleanse:** Ether Renewal (one condition per pulse, but it is a channel and can be interrupted), Magnetic Wave on focus (3 conditions), Fire attunement traits.',
        '**Stability:** Armor of Earth (also protection and barrier).',
        '**Invulnerable:** Obsidian Flesh (focus, Earth).',
        '**Projectiles:** Swirling Winds blocks them (focus, Air). Magnetic Wave reflects them.',
        '**Teleport:** Lightning Flash. Burst combo is Pyro Vortex, saved for when the target is out of stunbreaks.',
      ],
    },
    {
      id: 'reaper', name: 'Power Reaper', profession: 'Necromancer', type: 'Power',
      source: 'Guildjen guide', url: 'https://guildjen.com/power-reaper-pvp-build/',
      weapons: 'Axe / Sword, Dagger / Warhorn',
      gear: 'Berserker amulet, Rune of Vampirism',
      traits: [
        'Spite: Malicious Swarm, Signets of Suffering, Dread',
        'Blood Magic: Blood Renewal, Vampiric Presence, Blood Bank',
        "Reaper: Relentless Pursuit, Chilling Victory, Blighter's Boon",
      ],
      skills: 'Heal "Your Soul Is Mine!" · "You Are All Weaklings!", Plague Signet, Spectral Walk · Elite "Chilled to the Bone!"',
      kit: [
        '**Second health bar:** Reaper Shroud. It is melee, so you get kited and controlled while in it.',
        '**Boon strip:** Axe 3 Unholy Feast removes the boons of foes around you.',
        '**Conditions:** Plague Signet sends yours to a foe. Spectral Walk turns them into life force and lets you teleport back.',
        '**Stability:** Shroud 3 Infusing Terror (recast it to fear).',
        '**Lockdown:** fear from Warhorn 4 and Infusing Terror (Dread gives you boons and damage when you fear), a stun from Shroud 5 Executioner\'s Scythe, a freeze from the elite.',
      ],
    },
  ],

  specs: [
    {
      id: 'bunker-dragonhunter', name: 'Bunker Dragonhunter', profession: 'Guardian', role: 'Point holder (bunker)',
      checked: '2026-12-19',
      short: 'He is a tank holding a point. He wins by soaking your time and cooldowns while his team wins the rest of the map. **Don\'t take the long 1v1 on his point.** Bring a second player and kill him fast, or keep him busy and win elsewhere.',
      threats: [
        ['Blocks your next hit', '**Aegis**, a boon that blocks one attack. He gets it back often (passive F3, Shelter, Shield of Wrath).', 'Open with a cheap, fast hit to pop it before your big one. Better still, strip it.'],
        ['Blocks from the front', '**Shield of Courage (F3)** blocks attacks from in front for a few seconds.', 'Move to his side or behind, or wait it out. Never fire your best skill into it.'],
        ['Stops projectiles', '**Shield of Absorption (shield 5)**, a dome that destroys projectiles.', 'Stop shooting until it ends.'],
        ['Pulls you into traps', '**Spear of Justice (F1)** marks you; a second press pulls you. He drops **Dragon\'s Maw** and other traps where you land.', 'This is his kill combo. Dodge, block or reflect the spear. If it lands, keep a stunbreak or stability for the pull. Don\'t chase him onto ground where he just placed traps.'],
        ['Becomes immune, then resets', '**Renewed Focus** (elite): about 3 s of immunity, then F1 to F3 come back.', 'Stop attacking and reposition. Your real window is after he has spent F1 to F3 again.'],
        ['Shrugs off control', '**Stand Your Ground / Hallowed Ground** give stability.', 'Bait it, strip it, or save your stuns and fears until it runs out.'],
      ],
      weak: [
        '**Lowest base health in the game.** Guardian lives on blocks and immunity, not health.',
        '**Boon strip and boon conversion.** Without aegis and stability the bunker stops working.',
        '**Conditions.** Armor does nothing against them and his cleanses are few (F2, Purging Flames, Contemplation of Purity). Once F2 is used, burning and bleeding stick.',
        '**Unblockable attacks** skip both aegis and F3.',
      ],
      vs: {
        galeshot: [
          '**Don\'t duel him.** Your damage is power, so his blocks and armor eat most of it.',
          'Pop aegis with Sword autos or Hunter\'s Call (Warhorn 4, many small hits) before Pounce or Spear 3 Falcon\'s Stoop. Falcon\'s Stoop is a throw, so don\'t send it into the shield 5 dome.',
          'Keep "Protect Me!" for the Spear of Justice pull. Signet of Stone stops trap damage but not the pull or the immobilize, so pop it once you are already caught in Dragon\'s Maw.',
          '**Best use:** be the second player on him (Perfect Storm\'s launch lands once his stability is gone), or take Whirlwind and Soothing Breeze\'s superspeed to another point.',
        ],
        condithief: [
          '**Good matchup, best as the second player on him.** Conditions ignore his armor and his blocks only stop the hit that applies them, not the ticks after.',
          '**Steal first.** Bountiful Theft takes his aegis and stability and gives them to you. Then Vital Shot or Cluster Bomb to pop any aegis left, then your real stack.',
          'Bait his cleanse with a light stack. Dump the big stack right after he uses F2 or Purging Flames. Choking Gas poison also cuts his healing.',
          'Dagger Storm reflects Spear of Justice. If you get marked anyway, keep Shadowstep or Infiltrator\'s Arrow to leave before Dragon\'s Maw closes. Steal\'s daze (Sleight of Hand) or Head Shot can interrupt his heal.',
          'During Renewed Focus, go into stealth and wait. Your conditions keep ticking; don\'t spend new ones into the immunity.',
        ],
        weaver: [
          '**Good duel.** Burning ignores his armor, and you out-sustain a bunker that has little damage.',
          'Pop aegis with sword autos before the Pyro Vortex combo. Keep steady burning on him and save Pyro Vortex for right after he spends F2.',
          'Swirling Winds (focus, Air) blocks Spear of Justice. Armor of Earth\'s stability stops the pull. Lightning Flash gets you out of a trap ring.',
          'Channel Ether Renewal when his interrupts (the pull, Dragon\'s Maw) are already used.',
        ],
        reaper: [
          '**Lead with Axe 3 Unholy Feast:** it removes his boons, so aegis, stability and protection go in one press.',
          'Then fear (Warhorn 4) and Executioner\'s Scythe (Shroud 5) while he has no stability. Check for a fresh aegis before the Scythe.',
          'Infusing Terror (Shroud 3) gives stability against the Spear pull. Plague Signet throws his burning back at him.',
          'Your big health and Shroud mean you can hold the point against him, but killing him alone is slow. You shine as the second player on him.',
        ],
      },
      map: [
        'You can contest his point without killing him: stand on it, stay out of the trap circles, stay alive.',
        'If two of you are on him and he isn\'t dead in about 15 s, one of you leaves. You are losing that trade on the map.',
        'Watch for Renewed Focus (golden immunity). Once it is spent you have a window of a minute or more where he can\'t reset.',
      ],
    },

    {
      id: 'condi-thief', name: 'Condi Thief', profession: 'Thief', role: 'Duelist, decapper, +1',
      checked: '2026-12-19',
      short: 'He runs on a resource bar, not cooldowns, and wins by wearing you down: stacks of damage over time, dodges for your answers, stealth to reset. **Don\'t chase him and don\'t panic-cleanse the first bleed.** Make him spend his bar, then punish the moment he can\'t dodge. He has low health, about the same as a Guardian.',
      how: [
        '**Initiative instead of cooldowns.** Weapon skills cost points from one shared bar, so he can spam the same skill. When he has just spammed several, he is empty for a few seconds. That is your window.',
        '**Stealth.** You can\'t target him, but conditions you already put on him keep ticking. He can\'t attack without leaving stealth, so stealth is him resetting, and with Shadow Arts it clears his conditions.',
        '**Evades.** Daredevil has three dodges, and some skills evade while they hit (Death Blossom). Anything you fire into those is wasted.',
        '**Common versions:** Daredevil with dual daggers (Death Blossom, Caltrops), Specter with scepter (Shadow Shroud is a second health bar), core Thief with Pistol/Dagger and Shortbow.',
      ],
      threats: [
        ['Stacks bleeds and poison', 'Weapon spam, Sneak Attack from stealth, Cluster Bomb. **Poison** cuts your healing by a third.', 'Cleanse once several are stacked, not on the first tick. He reapplies cheaply, so an early cleanse is wasted. The Resistance boon makes conditions do nothing.'],
        ['Damage zones on the ground', '**Caltrops**, Choking Gas.', 'Leave the circle. Don\'t fight inside his ground effects.'],
        ['Evade spam', '**Death Blossom**, Daredevil dodges, Shortbow 3.', 'Don\'t fire big skills or control into the animation. Fire right after it ends.'],
        ['Goes invisible', '**Stealth** from weapons, Blinding Powder, Shadow Refuge, Hide in Shadows.', 'Drop area damage where he vanished. Use a reveal if your build has one. Don\'t spin around wasting skills.'],
        ['Runs away', 'Shadowsteps, Infiltrator\'s Arrow.', 'Let him. A thief off the point isn\'t capturing it. Stand on the point and heal back.'],
        ['Roots you when you\'re low', '**Panic Strike** (Deadly Arts) immobilizes you below half health.', 'Keep a stunbreak or cleanse for when you drop under half.'],
      ],
      weak: [
        '**Low health.** When he is visible and out of evades, he dies fast to a burst.',
        '**Out of initiative** after a spam. Count it.',
        '**Condition transfer** sends his own stacks back to him.',
        '**Projectile blocks and reflects** stop pistol and shortbow versions cold.',
      ],
      vs: {
        galeshot: [
          '**Hard to duel.** Your build has almost no condition cleanse, and Signet of Stone doesn\'t stop conditions.',
          'Burst him while he is visible: Serpent\'s Strike (Sword 3) cripples, then Pounce or Falcon\'s Stoop hit harder on movement-impaired foes. Call of the Wild (Warhorn 5) dazes. Perfect Storm launches him.',
          'Spear 5 gives you stealth too, so you can break his targeting and reset.',
          'If the stacks pile up, leave with Whirlwind and superspeed. You are better as the second player on him.',
        ],
        condithief: [
          '**The mirror. Whoever burns initiative first loses**, so count his.',
          'Steal first: Bountiful Theft takes his boons. Its daze (Sleight of Hand) or Head Shot can interrupt his heal.',
          "Time your stealth to clear stacks: Hide in Shadows, Shadow Return and Shadow's Embrace all cleanse.",
          'Dagger Storm reflects his pistol and shortbow shots if he is on the same weapons.',
        ],
        weaver: [
          '**Swirling Winds (focus, Air) blocks his projectiles**, and Magnetic Wave cleanses 3 and reflects. Against pistol or shortbow that shuts him down for a while.',
          'Ether Renewal is a channel he can interrupt (Head Shot, Choking Gas, Steal\'s daze). Heal after he has used his daze.',
          'Drop Flamewall (focus, Fire) or other area burning where he went into stealth.',
          'You have low health too. Keep Obsidian Flesh for his burst, and use Pyro Vortex when he is out of initiative.',
        ],
        reaper: [
          '**Best matchup.** Plague Signet sends his conditions back. Spectral Walk turns them into life force. Shroud is a second health bar.',
          'Lock him when he is visible: fear (Warhorn 4), Executioner\'s Scythe stun (Shroud 5), "Chilled to the Bone!".',
          'Don\'t chase him in Shroud while he kites with a shortbow. Axe 2 Ghastly Claws reaches him at range, and Axe 3 Unholy Feast cripples him so he can\'t run.',
        ],
      },
      map: [
        'He is a decapper and second player. If he is on your point alone, stay on it; he can\'t capture while you stand there.',
        'Don\'t follow him off the point. That is what he wants.',
        'When he joins a fight you are in, focus him first: low health, and he dies before his stealth comes back.',
      ],
    },

    {
      id: 'luminary', name: 'Power Luminary', profession: 'Guardian', role: 'Teamfighter, duelist',
      checked: '2026-12-19',
      source: { name: 'Guildjen: Power Radiance Luminary (updated Nov 2026)', url: 'https://guildjen.com/power-radiance-luminary-pvp-build/' },
      short: `He isn't bursty and doesn't need to be. He keeps **protection** (a third less strike damage) and **resolution** (a third less condition damage) on himself almost all the time, heals off his own auras, and hits steadily with a hammer. You lose the long trade. **Strip his boons or poison his healing, and fight him when his F3 and elite are used.** Otherwise don't trade with him at all: kite, or leave.`,
      how: [
        `**Radiant Forge (F4)** is his special mode. He enters it (10 s cooldown), his weapons turn into glowing "radiant weapons" with new skills, and he leaves it when he wants. Forge 5 blocks, then gives him damage reduction for a while.`,
        `**Light auras.** He gets one from F2, from Effulgent Stance and every time he enters the Forge. His Luminary skills detonate them, which damages you and heals him. This is where his "doesn't die" comes from.`,
        `**His virtues are renamed, same slots.** F1 Radiant Justice (quickness; passively burns you every few hits), F2 Radiant Resolve (heal + light aura, 30 s), F3 Radiant Courage (aegis, resistance and a stunbreak with stability, 45 s).`,
        `**His damage scales with being healthy.** Unscathed Contender: more damage while he has aegis or high health. Retribution: more damage while he has resolution. Get his health down and strip resolution, and his damage drops too.`,
      ],
      threats: [
        ['Takes a third less of everything', `**Protection** and **resolution** from his stances (Shimmering Stances) and Signet of Judgment. The signet's passive also cuts all damage he takes.`, `Strip them (boon removal) or wait for them to drop. Don't spend your big hits while both are on him.`],
        ['Heals through your pressure', `**Light aura detonations**, **Resolute Stance** (his heal: heals more for every condition he cleanses), **Glacial Heart** (heals when he stuns, knocks or chills you).`, `Poison cuts his healing by a third. Don't feed Resolute Stance with a big condition stack while it's active: wait out its 5 s.`],
        ['Punishes you for hitting him', `**Effulgent Stance** (4 s): charges up when he hits or gets hit, then dazes everyone near him (up to 1–2 s).`, `When he glows from it, stop attacking or step away until it pops. Don't sit in melee during it.`],
        ['Ignores your conditions and control', `**F3 Radiant Courage**: aegis + **resistance** (conditions do nothing) + stunbreak and stability (Indomitable Courage). 45 s cooldown.`, `Bait it, then commit. After F3 he has no stunbreak for a while, except his elite.`],
        ['Gap closer', `**Judge's Intervention**: teleports to you and burns. 20 s.`, `You can't outrun him on foot right after it; dodge the next hammer hits instead.`],
        ['Can\'t be killed for 3 s', `**Renewed Focus** (elite, 90 s): invulnerable, and his virtues come back.`, `Stop attacking. Your window is the ~90 s after, once F3 is spent again.`],
      ],
      weak: [
        `**Boon removal.** Without protection and resolution he is a normal Guardian with low base health.`,
        `**Poison and healing cuts.** Most of his staying power is healing, not blocks.`,
        `**Kiting.** Hammer is melee. Apart from Judge's Intervention he has little ranged pressure.`,
        `**After F3 and Renewed Focus are spent**, he has no stunbreak and no reset. That is the kill window.`,
      ],
      vs: {
        galeshot: [
          `**Bad duel.** Your power damage goes into protection and Signet of Judgment's damage reduction. Don't trade with him.`,
          `If you must fight: hit during his Forge exit or after Signet of Judgment's active is used. Back off while Effulgent Stance is up.`,
          `Signet of Stone stops his hammer damage but not his control, and Glacial Heart heals him when he controls you.`,
          `**Best use:** be the second player on him once his F3 is spent, or rotate away with Whirlwind and superspeed.`,
        ],
        condithief: [
          `**Workable, if you time it.** Steal (Bountiful Theft) rips protection, resolution and aegis off him. Choking Gas poison cuts his healing.`,
          `**Never dump your stack into F3**: resistance makes it do nothing. Watch for the aegis and resistance icons, back off, and re-engage when they drop.`,
          `Stay at shortbow range. His hammer and Glacial Heart want you in melee.`,
          `Go into stealth to dodge Judge's Intervention's follow-up, and to wait out Renewed Focus.`,
        ],
        weaver: [
          `**Even fight.** Resolution cuts your burning by a third and F3's resistance blanks it for a few seconds, so be patient.`,
          `Keep burning steady, bait F3 with a medium burst, then do the Pyro Vortex combo once resistance is gone.`,
          `Obsidian Flesh or Armor of Earth for his hammer burst. Step out of Effulgent Stance's daze range rather than eating it.`,
        ],
        reaper: [
          `**Good matchup.** Axe 3 Unholy Feast strips protection, resolution and aegis together. That's his whole defence.`,
          `Fear (Warhorn 4) and Executioner's Scythe (Shroud 5) once F3's stability is used. Shroud soaks his steady damage while you set it up.`,
          `Plague Signet throws his burning (F1 passive, Judge's Intervention) back at him.`,
        ],
      },
      map: [
        `He is built for team fights: his auras and stances help his allies too. Kill or peel him first in a 2v2, or his side never loses health.`,
        `In a 1v1 on a side point, you don't have to beat him. Holding the point (contesting) is enough until help comes.`,
      ],
    },

    {
      id: 'deadeye', name: 'Power Deadeye', profession: 'Thief', role: 'Roamer, sniper, +1',
      checked: '2026-12-19',
      source: { name: 'Guildjen: Power Rifle Deadeye (updated Nov 2026)', url: 'https://guildjen.com/power-rifle-deadeye-pvp-build/' },
      short: `A sniper. He **marks you (F1)**, builds a resource on you with rifle shots, then deletes you with **Death's Judgment** from stealth, and can go back into stealth right after. **The mark is your warning.** When you see it, get behind a wall or pillar, save a dodge for the big shot, and close the distance. Up close he is very fragile.`,
      how: [
        `**Deadeye's Mark (F1)** marks one target for 30 s (25 s cooldown). Only his marked target matters to him.`,
        `**Malice.** Every rifle skill that hits his marked target adds 1 malice (max 5). At 3+ malice his tricks switch on: dodging gives him his stealth attack (Silent Scope), and his stolen skills get stronger.`,
        `**Kneeling (Rifle 5).** He kneels to snipe: he moves very slowly, but his shots fly faster. A kneeling Deadeye is a stationary target.`,
        `**Mercy** (utility) instantly refreshes his mark, so he can mark you again right away or switch to a new target.`,
      ],
      burst: {
        steps: [
          [`Marks you: **Deadeye's Mark (F1)**`, `A mark icon on you. Your countdown has started.`],
          [`Kneels and shoots: Rifle 2 / 3 several times to build malice`, `Bullets coming in, your vulnerability stacking.`],
          [`Goes into stealth: dodge (Silent Scope), F2 stolen skill, Rifle 4 Death's Advance, or Shadow Meld`, `He disappears. With 3+ malice, the next shot is the big one.`],
          [`**Death's Judgment** (Rifle 1 from stealth)`, `One huge shot. This is where you die.`],
          [`**Shadow Meld** (elite): straight back into stealth, then Death's Judgment again`, `He vanishes again within a second of shooting. A second big shot is coming.`],
        ],
        answer: [
          `**Break line of sight** the moment you are marked. Rifle needs a clear line. Pillars, walls and the point's building are your best defence.`,
          `**Save a dodge** for Death's Judgment. If you can't see him and you are in the open, dodge about 1–2 s after he vanishes.`,
          `**Block or reflect it.** It's a projectile. Swirling Winds, Dagger Storm, a block or a reflect wall stops it. (His Rifle 4 Sniper's Cover blocks your projectiles back.)`,
          `**After Shadow Meld's 2 charges are used**, Death's Judgment leaves him Revealed for 3 s with no way to hide. That is your kill window.`,
          `**Run at him.** Kneeling makes him slow and he is squishy (Marauder amulet). If you close the gap, he has to run or die.`,
        ],
      },
      stealth: {
        note: `Each stealth lasts 3 s. Attacking from stealth with Death's Judgment ends it and leaves him **Revealed** for 3 s (can't stealth), unless he uses Shadow Meld, which clears Revealed.`,
        rows: [
          [`Silent Scope (trait)`, `gives him his stealth attack for 3 s`, `every dodge, once he has 3+ malice`, `Not real stealth: you can still see him. But a dodge = Death's Judgment ready.`],
          [`Shadow Meld (elite)`, `3 s`, `2 charges, about 25–45 s each`, `**The reset.** Clears Revealed, so he can shoot, then hide again at once.`],
          [`Shadow Gust (utility)`, `3 s`, `30 s`, `Knocks you back first (launches you if you are his mark).`],
          [`Death's Advance (kneeling Rifle 4)`, `3 s`, `2 initiative`, `A short teleport forward plus stealth. Inside his Sniper's Cover he can teleport anywhere nearby.`],
          [`F2 stolen skill`, `3 s`, `after a cantrip (Mercy, Shadow Gust, Shadow Meld) or a new mark`, `Per the guide, using it at 3+ malice gives stealth.`],
          [`Cloak and Dagger (Dagger 5, sword set)`, `3 s`, `5 initiative`, `With his mark up, he first teleports to you.`],
        ],
      },
      threats: [
        ['Huge single shots', `**Death's Judgment** from stealth, often twice in a row with Shadow Meld.`, `Line of sight, a dodge, a block or a reflect. See the burst steps above.`],
        ['Knocks you into the open', `**Shadow Gust** (knockback, or launch if you are marked) then stealth.`, `Keep a stunbreak if you are marked and in the open.`],
        ['Runs away instantly', `**Death's Retreat** (Rifle 4 standing): teleports away and cleanses. **Withdraw** (heal): evade roll.`, `Don't chase across the map. Push him off the point, then stand on it.`],
        ['Unblockable melee', `Per the guide, he swaps to **Sword** when you reflect projectiles. Sword 3 has an unblockable hit.`, `When he is in your face with a sword, dodge instead of blocking.`],
      ],
      weak: [
        `**Line of sight.** A rifle can't shoot through walls. Fighting near cover cuts his damage close to zero.`,
        `**Reflects and projectile blocks.** The guide calls this his main counter.`,
        `**Very low health.** Thief base health and a glass amulet. Any good burst kills him.`,
        `**After Shadow Meld is spent**, he has no fast re-stealth for 25–45 s.`,
      ],
      vs: {
        galeshot: [
          `**Rush him.** Whirlwind, Pounce and Serpent's Strike get you on top of a kneeling sniper fast, and up close you out-damage him.`,
          `**Siege Turtle F2 Hunker Down stops Death's Judgment.** It's a projectile, and the barrier blocks projectiles for 4 s (it doesn't send them back). Press it when you're marked and he vanishes, and stay inside the barrier near your turtle.`,
          `Hold Signet of Stone for Death's Judgment if Hunker Down is on cooldown and you can't break line of sight: it stops the damage.`,
          `Spear 5 stealth breaks his targeting for a moment. Use it to reach cover.`,
        ],
        condithief: [
          `**Even, and you have the tools.** Dagger Storm reflects his rifle shots, including Death's Judgment.`,
          `Steal (Bountiful Theft) rips the boons from his stolen skills. Your shortbow bleeds tick on him while he hides.`,
          `Your stealth makes him lose his target: he needs line of sight on you too.`,
        ],
        weaver: [
          `**Swirling Winds (focus, Air) is his worst nightmare**: it blocks every rifle shot for its duration. Hold it for when you are marked.`,
          `Magnetic Wave reflects. Lightning Flash closes the distance onto a kneeling Deadeye.`,
          `You have low health too, so line of sight matters double for you.`,
        ],
        reaper: [
          `**Your big health pool survives one Death's Judgment**, which already ruins his plan. Shroud soaks the second.`,
          `Shroud 2 Death's Charge destroys projectiles in your path. Use it to close on him.`,
          `Once on him, chill and fear. He has no stability to stop a fear chain.`,
        ],
      },
      map: [
        `He plays from range at the edge of fights. When he joins, someone has to go after him, or he picks off the team one by one.`,
        `Don't fight in open ground near him. Take fights inside or behind the point's structures.`,
      ],
    },

    {
      id: 'virtuoso', name: 'Power Virtuoso', profession: 'Mesmer', role: 'Burst, roamer',
      checked: '2026-12-19',
      source: { name: 'Guildjen: Power Virtuoso (updated Nov 2026)', url: 'https://guildjen.com/power-virtuoso-pvp-build/' },
      short: `You're right: he **loads up blades**, then fires them all at once. His burst depends on how many blades he has stocked (up to 5), so **count his blades.** With 5 blades and his teleport-stun ready, he is dangerous. Right after he fires, he is empty, low on sustain, and you should go all in.`,
      how: [
        `**Blades.** Virtuoso has no clones to shatter. He stocks up to **5 blades**, which you can see floating around him. His F skills (Bladesongs) use them.`,
        `**How they fill:** 1 blade every 3 s in combat (Infinite Forge), so empty to full takes about 15 s. **Blade Renewal** (utility) fills all 5 at once with a channel (35 s), and **Mimic** lets him cast Blade Renewal twice.`,
        `**F1 Bladesong Harmony** fires all blades at you; the more blades, the more damage. It has 2 charges, and used at 5 blades it gives 2 blades back.`,
        `**F3 Bladesong Dissonance** dazes you for 1 s per blade (so 5 blades = a long daze). **F4 Bladesong Distortion** makes him dodge everything for 1 s plus 1 s per blade.`,
      ],
      burst: {
        steps: [
          [`Builds blades: in combat, or instantly with **Blade Renewal** (channel)`, `Blades floating around him. If you see him channel Blade Renewal, the burst is coming.`],
          [`**Spear 2 Mind the Gap**: a spinning sweep (the outer edge always crits)`, `A big circle around him. Stand inside it, not on the edge.`],
          [`**Spear 5 Mental Collapse**: teleports onto you and **stuns 2 s** (the stun needs Clarity, which Mind the Gap gave him)`, `He appears on top of you. This is the moment to stunbreak.`],
          [`**F1 Bladesong Harmony**: all blades into you, then Spear 2 again and **Spear 4 Phantasmal Lancer** (removes 2 of your boons, a phantasm throws a spear)`, `A stream of blades, then a dash and a spear from behind.`],
          [`Dagger set version: Dagger 2 → 3 → **Shield 4 block** → Shield 5 → F1`, `If he blocks first (Shield 4), don't hit the block: blocking an attack triggers his follow-up.`],
        ],
        answer: [
          `**Keep your stunbreak for Mental Collapse.** Without the stun, the rest of the combo mostly misses or can be dodged.`,
          `**Count blades.** At 0–2 blades his F1 is weak. When he has 5, play defensively.`,
          `**Dodge or block the F1 volley.** His blades are thrown, so a projectile block or reflect stops a lot of it.`,
          `**Punish right after.** He has empty blades, little sustain, and the guide says his defence is mostly aegis and blocks. Strip the aegis (Bladesongs give him aegis) and go.`,
        ],
      },
      stealth: {
        note: `The guide build has only one stealth: the elite.`,
        rows: [
          [`Mass Invisibility (elite)`, `6 s, him and nearby allies`, `about 35 s or more`, `Used to escape or to set up a full blade burst. It doesn't reset anything.`],
        ],
      },
      threats: [
        ['Big blade volley', `**F1 Bladesong Harmony**, 2 charges.`, `Count blades, dodge or block the volley.`],
        ['Long daze', `**F3 Bladesong Dissonance**: 1 s of daze per blade.`, `If he has 4–5 blades and is close, keep a stunbreak or stability up.`],
        ['Can\'t be hit', `**F4 Bladesong Distortion** (1 s + 1 s per blade), **Blade Renewal** (2 s distortion while channelling).`, `Stop attacking while he shimmers. Hit him right after.`],
        ['Removes your boons', `**Spear 4 Phantasmal Lancer**: strips 2 boons.`, `Don't rely on stability right before his combo; keep a dodge too.`],
        ['Blocks and counters', `**Shield 4 Echo of Memory**, plus the Defender relic.`, `Don't swing into a block. Wait it out.`],
      ],
      weak: [
        `**Empty blades = no burst.** He needs time or Blade Renewal to refill.`,
        `**Little sustain.** Per the guide, almost all his defence is aegis, blocks and distortion. Once they are used, he dies fast.`,
        `**Boon removal** takes his aegis.`,
        `**Condition pressure**: his only cleanses are his heal, a sigil and a mantra the guide calls easy to interrupt.`,
      ],
      vs: {
        galeshot: [
          `**Burst race.** Whoever lands his combo first wins. Bait his Mental Collapse with your positioning, use "Protect Me!" (stunbreak) on the stun, then go in.`,
          `Signet of Stone during his F1 volley stops all that damage.`,
          `Pounce and Falcon's Stoop hit harder on a dazed or slowed Virtuoso. Call of the Wild's daze can stop his Blade Renewal channel.`,
        ],
        condithief: [
          `**Good matchup.** He has very few cleanses, so your bleeds and poison stick.`,
          `Steal strips his aegis. Head Shot or Choking Gas can interrupt Blade Renewal (a channel).`,
          `Dagger Storm reflects his blade volley. Stealth when he goes for Mental Collapse: no target, no teleport.`,
        ],
        weaver: [
          `**Swirling Winds blocks his blade volley.** Hold it for F1 when he has 4–5 blades.`,
          `Armor of Earth's stability stops Mental Collapse's stun and the F3 daze.`,
          `Your burning wears him down because his cleanses are weak. Don't dump the Pyro Vortex combo into his F4 distortion.`,
        ],
        reaper: [
          `**Infusing Terror (Shroud 3)** gives stability before his combo. Your big health and Shroud survive one full burst.`,
          `Axe 3 Unholy Feast strips his aegis. Fear and Executioner's Scythe once he is out of distortion.`,
          `His blade volley is ranged; Shroud 2 Death's Charge destroys projectiles as you close in.`,
        ],
      },
      map: [
        `He roams and joins fights to burst one target. If you are his target, play near a teammate so he can't finish you before help comes.`,
        `After he bursts, he is empty for 10–15 s. Turn on him then.`,
      ],
    },

    {
      id: 'soulbeast', name: 'Power Soulbeast', profession: 'Ranger', role: 'Roamer, burst',
      checked: '2026-12-19',
      source: { name: 'Guildjen: Power Soulbeast (updated Nov 2026)', url: 'https://guildjen.com/power-soulbeast-pvp-build/' },
      short: `One big burst, then a long wait. His elite **One Wolf Pack** (60 s) doubles his hits for 6 s, and **"Sic 'Em!"** reveals you and boosts his damage. If you see **Revealed on yourself plus a lot of vulnerability**, his burst is 1–2 s away. Break line of sight or block the longbow channel, and you have about a minute before he can do it again.`,
      how: [
        `**Beastmode (F5).** Soulbeast can merge with his pet, which gives him the pet's F skills. This build uses a **Smokescale** (smoke and stealth) and an Owl.`,
        `**Two weapon sets.** Longbow for the ranged burst, Sword/Warhorn for the melee burst. **Quick Draw**: swapping weapons gives quickness and makes his next weapon skill recharge faster. He swaps right before he bursts.`,
        `The guide's plan: **stealth → ranged burst → melee burst → stealth again** and wait for cooldowns.`,
      ],
      burst: {
        steps: [
          [`Merges with the Smokescale, **Warhorn 4 Hunter's Call** (a flock of hawks)`, `Birds swarming you; your vulnerability jumps (up to 16 stacks = you take a lot more damage).`],
          [`**One Wolf Pack** (elite, 6 s, 60 s cooldown)`, `Every hit now strikes twice: you see double damage numbers.`],
          [`**"Sic 'Em!"**: his pet rushes you, he deals more damage`, `**Revealed** appears on you (6 s): you can't stealth.`],
          [`Swaps to longbow (quickness from Quick Draw), **Longbow 4 Point-Blank Shot**`, `A knockback. You're pushed out of position and can't act.`],
          [`**Longbow 2 Rapid Fire** (a channel of many arrows), then **F2 Smoke Assault** (teleport strikes, conceals him)`, `A stream of arrows, then he lashes out at you and vanishes.`],
        ],
        answer: [
          `**Revealed + vulnerability on you = now.** Use your defensive skill or break line of sight before Rapid Fire starts.`,
          `**Rapid Fire is a channel of projectiles.** Reflect it, block it, or walk behind a wall: the rest of the channel is wasted.`,
          `**Stability or a stunbreak for Point-Blank Shot.** The knockback is what stops you escaping the channel.`,
          `**Once One Wolf Pack is used, you have about 60 s.** Turn the fight on him then: the guide says he has little sustain.`,
        ],
      },
      stealth: {
        note: `He has several short stealths, not just one. All last about 3 s. The guide uses them to open and to wait for his cooldowns.`,
        rows: [
          [`Longbow 3 Hunter's Shot`, `3 s, only if the arrow hits you`, `12 s`, `A dodge or block stops the stealth as well.`],
          [`Smokescale F2 Smoke Cloud + a leap (Sword 2 / Sword 3)`, `about 3 s`, `20 s`, `A smoke field, and he leaps through it. If you see a dark cloud near him, he is about to vanish.`],
          [`Merged F2 Smoke Assault`, `short (it "conceals" him)`, `20 s`, `Ends his burst: teleporting strikes, then gone.`],
        ],
      },
      threats: [
        ['Big burst window', `**One Wolf Pack** (6 s, 60 s) + **"Sic 'Em!"** (28 s, reveals you 6 s).`, `See the burst steps. Survive 6 s and he's done for a minute.`],
        ['Knocks you into the channel', `**Point-Blank Shot** (Longbow 4, 15 s).`, `Stability or a stunbreak. Don't stand right next to a longbow user.`],
        ['Ignores slows and roots', `**Dolyak Stance**: stability and immune to cripple, chill and immobilize for 6 s.`, `Don't waste your roots during it. Fear and knockdowns still need his stability gone.`],
        ['Heals off conditions', `**Bear Stance** (heal): cleanses 2 conditions per second and heals for each.`, `Hold your condition burst until Bear Stance (25 s) is used.`],
        ['Escapes', `Sword 3 leaps and evades, stealth, Quick Draw swaps.`, `Let him go; he has to come back to burst again.`],
      ],
      weak: [
        `**One big window.** After One Wolf Pack and "Sic 'Em!" are used, his damage is ordinary for about a minute.`,
        `**Line of sight and reflects** stop his longbow burst.`,
        `**Little sustain** (per the guide) once Bear Stance is used.`,
      ],
      vs: {
        galeshot: [
          `**Mirror-ish, and you hit harder up close.** Stay near him so his longbow is weak, and keep Signet of Stone for the One Wolf Pack window.`,
          `"Protect Me!" for Point-Blank Shot. Siege Turtle F2 Hunker Down blocks Rapid Fire's arrows if you're inside it. Your Spear 5 stealth won't work while you are Revealed from "Sic 'Em!".`,
        ],
        condithief: [
          `**Dagger Storm reflects Rapid Fire**, the core of his burst. Save it for when you see Revealed on yourself.`,
          `Stay out of his longbow range or in his face, not in between. Hold your big stack until he has used Bear Stance.`,
          `Revealed from "Sic 'Em!" stops your stealth for 6 s. Don't plan your escape around stealth during it.`,
        ],
        weaver: [
          `**Swirling Winds blocks Rapid Fire.** Armor of Earth's stability stops Point-Blank Shot.`,
          `Survive the 6 s One Wolf Pack window, then burn him down: he has Bear Stance and not much else.`,
        ],
        reaper: [
          `**Your health pool and Shroud eat his burst**, and Shroud 2 Death's Charge destroys his arrows as you charge in.`,
          `Infusing Terror's stability stops Point-Blank Shot. Once you're on him, chill and fear finish him.`,
        ],
      },
      map: [
        `He opens fights from range on one target. If he jumps you alone, survive the first 6 s, and he is the one in trouble.`,
        `Fight near walls and pillars so his longbow has no clean line.`,
      ],
    },
  ],
};
