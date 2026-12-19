// Living World Season 1 ("Scarlet's War"), chapter by chapter.
// A plain-English retelling for the Story page (story.html). Written in our own words; facts checked against the
// official GW2 wiki chapter pages and dialogue (December 2026). Chapter names and order follow the 2022 re-release
// that you can play from the Story Journal. "gap" parts cover 2013 content that the re-release left out.
//
// Text format: paragraphs are separated by a blank line. "you" is always the Commander (your character).

window.GW2STORY = window.GW2STORY || { seasons: [] };

window.GW2STORY.seasons.push({
  id: 'lw1',
  title: 'Living World Season 1',
  subtitle: "Scarlet's War",
  years: '1326 to 1327 AE',
  blurb: `Zhaitan is dead and Tyria should be catching its breath. Instead, strange alliances keep appearing out of nowhere: fire-worshipping charr working with dredge, sky pirates with impossible technology, clockwork soldiers, a poison tower. Somebody is stitching all of these enemies together. This season is the hunt for that somebody, and it is where you meet the friends who later become Dragon's Watch.`,

  cast: [
    { name: 'Rox', who: `A young charr scout. She is a "gladium", a charr whose warband died, which in charr culture leaves you an outcast. She lost hers in a mining explosion and is trying out for Rytlock's elite Stone warband. Superstitious, brave, and secretly carrying a lot of guilt. Her pet is an albino baby devourer called Frostbite.` },
    { name: 'Braham Eirsson', who: `A young norn from the village of Cragstead. Son of Eir Stegalkin of Destiny's Edge, though he barely knows her and resents her. Raised by his late father, Borje the Sun Chaser. Loud, brave, impulsive, and fiercely loyal to his friends.` },
    { name: 'Marjory Delaqua', who: `A human private investigator from Divinity's Reach. Former Ministry Guard officer, part-time Durmand Priory member, dry and serious. Someone known only as "E" sometimes contacts her with warnings.` },
    { name: 'Kasmeer Meade', who: `A human mesmer and former noble of Divinity's Reach whose family lost everything. Warm, curious and brilliant with illusions. Marjory's partner in work and in life.` },
    { name: 'Taimi', who: `An asura child genius with a golem called Scruffy. Ward of Zojja. She has a degenerative illness that is slowly taking her ability to walk. She openly admires Scarlet's intellect, which worries everyone.` },
    { name: 'Captain Ellen Kiel', who: `A Lionguard inspector in Lion's Arch who becomes a captain on the city's ruling Captain's Council during this season. Honest, by-the-book, and devoted to Captain Magnus, who rescued her as a child.` },
    { name: 'Captain Magnus the Bloody-Handed', who: `Leader of the Captain's Council that rules Lion's Arch. A gruff old pirate who cares about the city more than he lets on.` },
    { name: 'Evon Gnashblade', who: `Charr owner of the Black Lion Trading Company (yes, the Trading Post people). Greedy, clever, and Kiel's rival for a seat on the Council.` },
    { name: 'Canach', who: `A sylvari who once worked for the Consortium trading company, poisoned an island's wildlife to get around his contract, and became a fugitive. Proud and self-righteous, but with a conscience. He spends most of the season in a Lion's Arch prison.` },
    { name: 'Captain Mai Trin', who: `Captain of the Aetherblade sky pirates. A skilled duelist who is clearly terrified of whoever she works for.` },
    { name: 'Scarlet Briar', who: `A sylvari genius who rejected the Pale Tree and the sylvari Dream. She studied with the norn, the charr and the asura, mastered all of it, and then used it to unite Tyria's worst enemies. The season's villain.` },
    { name: 'Rytlock Brimstone', who: `Charr tribune of the Blood Legion and a member of Destiny's Edge. Rox's would-be warband leader.` },
    { name: 'Eir Stegalkin', who: `Norn hero and member of Destiny's Edge. Braham's mother.` },
    { name: 'Logan Thackeray', who: `Human captain of the Seraph and Queen Jennah's protector. Member of Destiny's Edge.` },
    { name: 'Queen Jennah', who: `Queen of Kryta, the human nation, ruling from Divinity's Reach.` },
  ],

  parts: [

    // ───────────────────────────── BEFORE THE SEASON ─────────────────────────────
    {
      kind: 'primer', id: 'lw1-before', title: 'Before you start: where the world stands',
      story: `Season 1 begins right after your personal story. You are the Commander of the Pact, the alliance of the three orders: the Vigil, the Durmand Priory and the Order of Whispers. With Trahearne, you led the Pact fleet into Orr and killed Zhaitan, the Elder Dragon of death. Tyria is celebrating, and for the first time in years people think the worst might be over.

It is not. Defeating Zhaitan left Tyria's armies tired and scattered, and other enemies notice. The charr legions are watching the Flame Legion, the old fire-worshipping charr faction they overthrew generations ago. The norn are spread across the Shiverpeaks in small villages called homesteads. Lion's Arch, the free pirate city, is run by a group of captains called the Captain's Council, led by Captain Magnus the Bloody-Handed, and kept in order by the Lionguard.

Just before this season, Lion's Arch fought off an invasion of karka, giant crab-like creatures from the deep ocean. That led to the discovery of an island called Southsun Cove, and to a sylvari named Canach, who worked for the Consortium trading company and had stirred the karka up. Canach escaped in the chaos. Keep the Consortium and Canach in mind; they come back.

One more thing: at this point most people have never heard of Scarlet Briar. That is about to change.`,
    },

    // ───────────────────────────── EPISODE 1 ─────────────────────────────
    {
      kind: 'episode', id: 'lw1-e1', n: 1, title: 'Flame and Frost',
      blurb: `Refugees pour south out of the mountains with impossible stories: Flame Legion charr fighting side by side with dredge. You team up with two young strangers, Rox and Braham, to find out what is going on.`,
      chapters: [
        {
          id: 'lw1-e1c1', title: 'New Friends, New Enemies',
          where: 'Black Citadel, then North Nolan Hatchery in Diessa Plateau',
          why: `Charr ranches in the north are being wiped out, and a devourer hatchery the Blood Legion depends on is under attack. Rytlock sends a young recruit, Rox, to save it and asks you to go with her and keep an eye on her.`,
          story: `A letter from your old mentor calls you to the Black Citadel, the charr capital. The place is full of refugees. Ranches across northern Diessa Plateau are being burned out one by one, and the survivors all say the same strange thing: the attackers were Flame Legion charr, fighting alongside dredge.

That pairing makes no sense. The Flame Legion are the fire-worshipping charr who once ruled the whole charr nation through fear and magic, until the other three legions overthrew them. They are bitter, proud and obsessed with fire. The dredge are a mole-like people who live underground, hate the surface, and build sonic weapons and mining machines. Neither side would normally trust the other. Together, they are being called the Molten Alliance.

In the Imperator's Core, Imperator Smodur is holding a war council. The tribunes argue in circles. Some want to strike hard and end it, others want to keep every soldier home in case the Citadel itself is the target. The Vigil thinks the enemy is working out of mines in the mountains. Nobody actually knows where they are.

Rytlock Brimstone, tribune of the Blood Legion, has run out of patience with talking. He gives a mission to a young charr called Rox: secure the North Nolan hatchery, where the Blood Legion raises devourers, the scorpion-like war beasts charr use as siege weapons. Rox is a gladium. Her whole warband died in a mining explosion, and for a charr that is about the loneliest thing that can happen. She is trying out for Rytlock's own warband, the Stone warband, and this mission is part of her test.

Back in his office, Rytlock has an unexpected visitor. A young norn bursts in and begs him to send troops to his home, Cragstead, which the same alliance is attacking. He says he is Eir's son. Rytlock has known Eir Stegalkin for years and she has never mentioned a child, so he calls the boy a liar and throws him out. The young norn, Braham, tells you he will try Hoelbrak next, even though it means facing the mother he would rather avoid.

At the hatchery you find a trap. The attackers came up out of the ground with no warning. Dredge sonic emitters are screaming across the grounds, hurting the baby devourers, and Flame Legion portals keep pouring in fighters. You and Rox smash the emitters, push through to the training grounds and kill the dredge commander, Marat.

You are too late for most of the staff. A wounded survivor, Sithio, tells you his warband was attacked while they slept. Rox finds tread marks and footprints: the attackers took some of the workers away alive. Why would the Molten Alliance want prisoners? Rox swears she will track them down.

One small good thing comes out of the day. A shy albino baby devourer has decided Rox is its new best friend and will not stop following her. She grumbles that she does not want another pet, then takes him to find something to eat. He will soon be named Frostbite.`,
          ahead: `Rox and Braham both become core members of your later group, Dragon's Watch. Frostbite stays at Rox's side for years.`,
        },
        {
          id: 'lw1-e1c2', title: 'The Battle for Cragstead',
          where: 'Hoelbrak, then Cragstead in Wayfarer Foothills',
          why: `Braham's home village is being destroyed and nobody will send help. Knut Whitebear asks you to go with him, and Eir quietly asks you not to let her son go alone.`,
          story: `In Hoelbrak, the norn capital, Braham makes his case to Knut Whitebear, the leader of the Wolfborn warriors who guard the city. Knut refuses. The sensible villagers are already evacuating to Hoelbrak, he says, and he cannot scatter his fighters while the city might be next. Braham's mother, Eir Stegalkin, is standing right there. She asks Braham to stay. He turns on her, tells her to keep cowering by her bonfires, and storms out to fight for Cragstead on his own.

After he leaves, Knut asks who the kid was. Eir answers simply: her son. So Braham was telling the truth all along.

Knut privately asks you to go with Braham, because the boy cannot win this alone. Eir asks you for the same thing: either talk him out of it or make sure he does not go by himself. You meet him at the gates of Cragstead.

The village is full of smoke. You fight through Molten Alliance raiders, rescuing villagers in small groups, and free a homesteader called Ornan, who tells you the others fled up the mountain. You find them sheltering in a cave shrine, surrounded. A Flame Legion brute, Caros Burntgrip, mocks Braham for even trying to lift his mace. Braham answers by helping you kill him.

The rescue is only half a victory. Haslo, one of the elders, tells Braham that the raiders took Ottilia and her family. They are collecting prisoners, just like at the hatchery, and nobody knows where they go.

Afterwards Braham tells you about himself. His father, Borje the Sun Chaser, brought him to Cragstead as a baby. Borje died when Braham was young, and other homesteaders raised him. He barely knows his mother. Ottilia is someone he admires, and she once helped him work through his feelings about Eir. He owes her, and he means to find her.`,
          ahead: `Braham's anger at Eir, and his need to prove himself as a hero in his own right, become one of his biggest threads across the later seasons.`,
        },
        {
          id: 'lw1-e1c3', title: 'Alliance Investigation',
          where: 'Open world: Diessa Plateau and Wayfarer Foothills',
          why: `Nobody knows where the Molten Alliance is hiding its prisoners. An Order of Whispers spy inside the alliance has been leaving coded messages, and you collect them so the Pact can find the way in.`,
          story: `The Order of Whispers is the Pact's spy network. One of their agents, Brandubh, is camped out in the field with a problem. His partner, Agent Aebolla Gloomstride, has gone undercover inside the Molten Alliance disguised as a Flame Legion grunt. She has been hiding encrypted notes, called dead drops, all over Diessa Plateau and Wayfarer Foothills. Brandubh cannot leave his post in case she signals for an emergency rescue, so he asks you to collect them.

You track down the dead drops across both maps. Pieced together, Aebolla's reports explain a lot. The alliance is digging in several directions under the mountains. Prisoners are taken every day: some are kept in pens, others are used to test weapons. The Flame Legion is learning to use dredge machines, and Flame shamans are using their magic on dredge. And there are cracks: the charr hate living underground, away from the sun. Nobody seems to know why these two groups joined up in the first place. Something pushed them together.

Most importantly, the intel points to an infiltration point into the alliance's main base. That is the way in to the prisoners.`,
        },
        {
          id: 'lw1-e1c4', title: 'Molten Furnace',
          where: 'Molten Weapons Facility, deep under the mountains',
          why: `The Vigil has found the Molten Alliance's main base. This is where the prisoners from Nolan and Cragstead were taken, and where the alliance builds its weapons. You go in to free the captives and destroy the place.`,
          story: `At the entrance to the alliance's base, a Vigil warmaster tells you the Order's spy got them the keys to a dredge drilling machine, which can take a strike team straight into the heart of the facility. Aebolla, the undercover agent, is there too. She confirms the worst: inside are new weapons, mining operations, and experiments on the captives.

Rox and Braham have both made it here on their own. This is the first time they meet. Rox is here for the charr prisoners, Braham for his friends from Cragstead. She calls him "cub", he calls her nothing very polite, and they get along immediately.

Rox used to be a miner, so she gets the drill working, and you ride it through the rock into a maze of tunnels. Here you find the answer to an earlier mystery: the strange steam storms over the Shiverpeaks were caused by the alliance's fire-powered mining venting heat up through the ground.

Deeper in, you find the weapons testing area, and see why prisoners were taken: they were being used as targets. The dredge in charge, Lead Scientist Kostya, is delighted to have fresh test subjects, and turns his fire tornadoes, crushers and fireball launchers on you. You wreck the machines' thermal core and kill him.

Past the labs, you find the living prisoners being forced to mine. You free them one group at a time, and Braham finds Ottilia among them. She is alive, but she does not want to talk about what happened to her. Not now.

Guarding the way out are two of the alliance's champions, a dredge and a Flame Legion charr, both kitted out in the fused flame and dredge technology the alliance has been building. They are the clearest picture of what this alliance could become. You beat them both.

Then Rox spots a stash of explosives and suggests the rest of you blow the place up, while she waits by the door. She will not touch explosives and will not say why. You plant charges on the weapon vents, and everyone runs for it as the facility collapses behind you. The Vigil thinks that was the last of the alliance's weapon stockpiles.`,
          ahead: `Rox's refusal to handle explosives is connected to the mining explosion that killed her old warband. It comes up again later.`,
        },
        {
          id: 'lw1-e1c5', title: 'A Quiet Celebration',
          where: 'Hoelbrak, the Black Citadel stockade, and a victory bonfire',
          why: `The fighting is over. This chapter is about the aftermath: what happens to Braham and Rox, and what the captured prisoners let slip about who was really behind the alliance.`,
          story: `In Hoelbrak, Braham reports to Knut and Eir. A dozen of his friends were dead by the time he reached Cragstead, and he says so to their faces. If the norn had stood together it might have been different, but no, it is every hunter for himself. Eir tries to say it is not that simple. He does not want to hear it. He is going home to rebuild with whoever is left.

Afterwards Eir talks to you more honestly than she could to him. She was young when Braham was born, and eager to prove herself. She and Borje agreed it was best for the boy to grow up with his father. She does not think Braham will ever forgive her for not coming to Cragstead.

At the Black Citadel, Rytlock looks at Frostbite and decides the little devourer suits Rox. When Rox asks when she will know if she has made it into his warband, he tells her: when he is good and ready, and not before. Rytlock tells you she is tough enough for whatever the warband throws at her, as long as she is smart enough to ask for help.

Rox is now interrogating the captured Molten Alliance soldiers, and mostly stopping them from killing each other. The dredge blame the Flame Legion for being too stubborn to use their machines properly. The Flame Legion blame the dredge for being bumbling diggers. But listen closely and something else slips out. One dredge says a leader was told the alliance was safe. Another rants that they were blinded by seductive words and slippery promises from an evil trickster, a snake, who talked them into it. Neither side came up with this alliance on its own. Someone else arranged it, and nobody is saying who.

That night there is a victory bonfire in Hoelbrak. Some refugees are signing up to start new lives at a Consortium camp on Southsun Cove. Others plan to follow Braham back to rebuild Cragstead. Braham is in high spirits and Rox reports that he sings once he is three ales in. When you ask Rox about the explosives, she says she is not ready to talk about it yet. She has a weight on her shoulders, and she is taking it one day at a time.`,
          ahead: `That "snake" who talked the dredge and Flame Legion into working together is the first trace of the season's real villain.`,
        },
      ],
    },

    // ───────────────────────────── GAP: SOUTHSUN ─────────────────────────────
    {
      kind: 'gap', id: 'lw1-g-southsun', title: 'Meanwhile on Southsun Cove',
      note: `Played in 2013 as "The Secret of Southsun" and "Last Stand at Southsun". Not part of the replayable story. Path of Fire owners can replay one piece of it as the "Canach's Lair" Vision of the Past.`,
      story: `Remember the refugees at the bonfire who signed up with the Consortium? The Consortium is a trading company run by asura, and it had offered them new homes on Southsun Cove, the island discovered during the karka invasion. The Consortium wanted to turn Southsun into a holiday resort for rich tourists, and the refugees were to be its workforce. Once they arrived, the settlers found out what they had really signed: contracts that legally bound them to the island. They could not leave.

The settlers rioted, and the island's wildlife started attacking the settlements too, far more aggressively than normal. Lionguard Inspector Ellen Kiel was sent to keep the peace. A researcher discovered that the animals were being driven wild by a plant toxin, from a plant very like the ones sylvari use. Among the visiting nobles was a young lady from Divinity's Reach called Kasmeer Meade, quietly gathering information for a friend of hers, a detective named Marjory.

The toxin, and the riots, led back to Canach, the sylvari who had escaped after the karka invasion. The Consortium had spent months sending hit squads after him. He came back to Southsun believing he was the settlers' liberator: if the contracts were destroyed, the people would be free, and any violence along the way was a price worth paying. He set the enraged wildlife on the places where the Consortium kept its records.

Kiel caught Canach in his hideout. She then gathered every contract on the island and loaded them onto a ship for Lion's Arch, and the ship blew up, destroying all of them. Officially, Canach did it. Kiel does not seem especially sorry. Either way, the settlers were free to leave. Canach was locked in the brig in Lion's Arch, where he will stay for most of this season.`,
    },

    // ───────────────────────────── EPISODE 2 ─────────────────────────────
    {
      kind: 'episode', id: 'lw1-e2', n: 2, title: 'Sky Pirates',
      blurb: `Lion's Arch throws a festival to celebrate the dragons' defeat, and someone uses it to murder a member of the city's ruling council. You team up with a detective, Marjory Delaqua, and Inspector Kiel to find the killer, and run into a gang of pirates who fly.`,
      chapters: [
        {
          id: 'lw1-e2c1', title: 'Ceremony and Acrimony',
          where: 'Lion\'s Arch',
          why: `You are a guest at Lion's Arch's new Dragon Bash festival. When the big ceremony explodes, Inspector Kiel needs you to get the wounded council members to safety at Fort Marriner.`,
          story: `Lion's Arch is holding its first ever Dragon Bash, a festival to celebrate standing up to the Elder Dragons. The Captain's Council, the group of pirate captains who rule the city, is hosting it. Captain Magnus the Bloody-Handed, the council's leader, is in full showman mode. He introduces three of his fellow councillors on stage: Captain Anne Reid, the asura Captain Tokk, and Captain Theo Ashford.

The main event is the lighting of a giant dragon effigy. Representatives from many different peoples, each of whom has lost family to the dragons, place memorials to their dead on the pyre. Then Magnus calls for it to be lit.

It explodes. A surge of strange energy rips across the stage. The charr representative is badly hurt, and so are the three councillors.

Inspector Ellen Kiel of the Lionguard takes charge immediately. She tells you to help the Lionguard load the injured councillors onto a dolyak cart and escort them to Fort Marriner, and on the way you fend off attackers who clearly want to finish the job. In the crowd, a kind woman who says she has some medical skill tries to save the dying charr. Her name is Mai Trin.

At the fort, Kiel is grim. This was no accident. One of the councillors is so badly wounded that he may not survive, and she is opening an official investigation.`,
        },
        {
          id: 'lw1-e2c2', title: 'Hard Boiled',
          where: 'The Dead End bar in Divinity\'s Reach, Lion\'s Arch, then the open world',
          why: `Captain Theo Ashford has died. Logan Thackeray quietly hires a private detective, Marjory Delaqua, to find his killer, and you join her. The bomb was hidden in the representatives' memorials, so you need to find out which of them were involved.`,
          story: `This chapter opens like an old detective film. In the Dead End, a smoky bar in Divinity's Reach, private investigator Marjory Delaqua narrates the night her life got interesting: Logan Thackeray, captain of the Seraph and member of Destiny's Edge, walks in. Councillor Theo Ashford is dead. Ashford was an old friend of Logan's family, and Logan wants to be sure his killer is found, so he is hiring Marjory on the side. He insists he was never there.

In the bar you also meet Lady Kasmeer Meade, a noble and a mesmer, and Marjory's close friend. Marjory invites her along to Lion's Arch. If you tell Marjory that "E" sent you, she is not surprised. E is a mysterious contact who has a habit of giving her exactly what she needs before she knows she needs it. Who E is, nobody knows.

At the crime scene, Marjory talks her way into Kiel's investigation using a gadget she calls a Tassi box, a scanner that can detect magical residue, based on a design by the Durmand Priory scholar Magister Tassi. It shows the dead charr representative was carrying something magically charged. This was deliberate.

You use a Tassi box to test the people who were near the effigy. Mai Trin, the helpful healer, lights up, but Kiel points out she would have picked up residue while trying to save the charr. Marjory grumbles and lets her go.

Then the Lionguard report that five of the cultural representatives ran off before they could be questioned. You track them down across Tyria. A skritt, Kasparak, was given shinies by a "shiny man". A quaggan, Morraloo, was threatened that its nursery of tadpoles would be harmed unless it carried an offering to the effigy. A sylvari, Astorra, was blackmailed into taking the role and handed a trinket to carry. A kodan, Trembling Song, fell asleep by a friendly stranger's campfire on the long walk south, and the offering was tampered with during the night. The ogre representative is found dead, with the same magical residue on his body.

The pattern is clear. Someone tricked or threatened the representatives into carrying rigged memorials onto that stage. You convince the survivors to come back to Lion's Arch.`,
        },
        {
          id: 'lw1-e2c3', title: 'No More Secrets',
          where: 'Lion\'s Arch',
          why: `With samples from the crime scene, Marjory can tune her Tassi box to find exactly who handled the bomb. You re-scan everyone.`,
          story: `Marjory recalibrates the Tassi boxes to look for the exact chemical mix found at the scene. You scan the returned representatives: all innocent, just frightened pawns. You scan the other witnesses again. Nothing.

Then you scan Mai Trin. She glows. Not just with residue from a dying charr, but with exactly the compounds used to build the bomb. The helpful healer was the bomber all along. She was not trying to save the charr representative at all; she was making sure nobody looked at her twice.

Kiel announces her arrest. Mai Trin drops the act, tells Marjory she will remember her name, and calls for her crew. Pirates in strange, high-tech gear pour in, and in the fighting Mai Trin escapes.

Kiel now knows who she is hunting: Mai Trin and her crew, the Aetherblades. Marjory and Kasmeer head home, since arrests are Lionguard work, but Marjory says she owes you a drink.`,
        },
        {
          id: 'lw1-e2c4', title: 'Aether Investigation',
          where: 'Open world: Bloodtide Coast',
          why: `Kiel's agents have spotted coded Aetherblade messages along Bloodtide Coast. You collect them so the Lionguard can work out where the pirates' hidden base is.`,
          story: `Inspector Kiel is close on Mai Trin's trail but cannot find the Aetherblade base. Her agents have found encoded messages scattered around Bloodtide Coast, so you go and collect the pieces of the cipher.

Each note gives away a little more. The base is near a cliff. There is more than one way in. Ships coming in should point their sails northwest. One note is signed with a name, which Kiel will be delighted about. Another says shipments of Inquest parts should come in through a particular strait to avoid suspicion, which tells you the Inquest, the rogue asura scientists with no ethics at all, are supplying the pirates. And one scrap is just a few lines of a sea shanty about scars and thorns, which seems like nonsense for now.

With the cipher assembled, Kiel finds the hideout.`,
          ahead: `The "scars" and "thorns" in that shanty are a little joke at the expense of the Aetherblades' real boss, whose name you are about to hear.`,
        },
        {
          id: 'lw1-e2c5', title: 'The Aetherblade Retreat',
          where: 'The Aetherblade Retreat, a hidden base near Lion\'s Arch',
          why: `This is the raid on the pirates' base. You and Kiel lead the way in so the Lionguard can follow, with the goal of capturing Mai Trin.`,
          story: `The Aetherblade base has been hiding right on the edge of Lion's Arch the whole time, concealed behind holographic projections that make it look like solid rock. Kiel organises a fast strike: you and she are the point team, and a full force of Lionguard will follow to secure the base behind you.

Inside, the base is full of technology no pirate should have: electrified barriers, security panels, and a laboratory. That lab belongs to an Inquest scientist called Frizz, who is very upset that you are contaminating his sterile research environment, and sets his golems on you. Kiel takes a moment after the fight to say how much she hates the Inquest. The Inquest's involvement explains a lot. They gave the Aetherblades their air magic, their flying ships and their new weapons.

At the airship docks, you find Mai Trin and her first mate, Horrik, trying to escape. As you burst in, you overhear Mai Trin say something that changes the whole case. She is worried that Scarlet is going to have her skull. Whoever Scarlet is, Mai Trin is clearly terrified of her.

You beat Mai Trin and Horrik, and the Lionguard take Mai Trin into custody. One Aetherblade airship gets away.`,
          ahead: `This is the first time anyone says the name Scarlet.`,
        },
        {
          id: 'lw1-e2c6', title: 'Case Closed',
          where: 'The Dead End bar, Divinity\'s Reach',
          why: `A celebration for closing the case. It also sets up the next piece of Lion's Arch politics: Kiel is about to run for the Captain's Council.`,
          story: `Marjory invites everyone to the Dead End for a drink. Logan comes by to thank her for catching the murderer, and she tells him she had help: you, and Kasmeer. Marjory, who does not hand out praise lightly, asks if she can call on you for future cases. She has heard rumours that a strange travelling market, the Bazaar of the Four Winds, may be about to appear, and nothing attracts trouble faster.

Captain Magnus and Inspector Kiel are there too. Magnus explains that Ashford's seat on the Captain's Council has to be filled, and Ashford's second-in-command died a few weeks ago in the Molten Alliance fighting. So there will be an election, and Magnus wants Kiel to run. Kiel points out that only ship's captains can sit on the council, and she is neither rich nor a captain. Magnus has already solved that: he has entered her name and given her the abandoned Aetherblade airship. Kiel is lost for words.

Mai Trin is locked away somewhere secret in Lion's Arch awaiting trial. Kiel does not think this is the last you will see of the Aetherblades.`,
        },
      ],
    },

    // ───────────────────────────── GAP: ELECTION ─────────────────────────────
    {
      kind: 'gap', id: 'lw1-g-election', title: 'Meanwhile: the Council election and the Zephyrites',
      note: `Played in 2013 as "Bazaar of the Four Winds" and "Cutthroat Politics". Not part of the replayable story.`,
      story: `Kiel's rival for the empty council seat was Evon Gnashblade, the charr who runs the Black Lion Trading Company. Each had a past. Kiel had lost her parents in a shipwreck as a child and was pulled from the water by Magnus himself, which is why she would walk through fire for him. Gnashblade had come to Lion's Arch as a young Ash Legion soldier whose warband was sent to run a shady scheme through the Black Lion company. He decided the plan was bad, killed his own warband leader in open combat, and built the Black Lion into a real business instead.

The election was decided in an unusual way. The Bazaar of the Four Winds, a black-market festival that appears without warning, had set up in the Labyrinthine Cliffs, and with it came the Zephyrites. They live aboard the Zephyr Sanctum, a floating sanctuary that rarely touches the ground. They turned out to be the heirs of the Brotherhood of the Dragon, the humans who once served the good-hearted Elder Dragon Glint. When Glint died, they went to her body to protect her magic, and have studied it ever since. Lion's Arch had never managed to get a trade agreement with them. Whoever got one would win the seat.

The Zephyrites' leader said he would sign with whichever candidate the people supported, so the election became a pirate-style public vote, with plenty of cheating, and Kiel won. Captain Ellen Kiel took her seat on the council. One of her campaign promises was to investigate the Thaumanova Reactor disaster through the Fractals of the Mists, which pays off later.`,
      ahead: `The Zephyrites, and what they carry of Glint's legacy, become central to the very next season.`,
    },

    // ───────────────────────────── EPISODE 3 ─────────────────────────────
    {
      kind: 'episode', id: 'lw1-e3', n: 3, title: 'Clockwork Chaos',
      blurb: `Queen Jennah celebrates ten years on the throne with a huge show of human strength, and a stranger in a hood hijacks it. You finally meet the villain behind everything.`,
      chapters: [
        {
          id: 'lw1-e3c1', title: 'The Opening Ceremony',
          where: 'The Crown Pavilion, Divinity\'s Reach',
          why: `You are a guest at Queen Jennah's Jubilee. When the queen's new clockwork guardians go out of control and Aetherblades attack, you defend the arena, and help Rox take a shot at the hooded figure who seems to be controlling it all.`,
          story: `Queen Jennah has ruled Kryta for ten years, and she is celebrating in style. Part of Divinity's Reach was destroyed in a disaster called the Great Collapse. Jennah has rebuilt it as the Crown Pavilion, a grand arena celebrating humanity's fighting spirit. Her message to the world is simple: people keep saying humanity is finished, and it is not. The notoriously corrupt Ministry Guard have been banned from the event.

Her gift to the city is the watchknights: tall clockwork guardians powered by gears, controlled with mesmer magic, and able to wear illusions so they can look like any enemy. Every nation sent an emissary. Rytlock skipped it and sent Rox in his place, and Braham came along for the fun.

When volunteers are called to test the watchknights, Logan Thackeray steps in as the queen's champion and asks to fight alone. Countess Anise of the Shining Blade, the queen's secret service, makes the watchknight take on a series of Kryta's enemies: Flame Legion, an ogre, a Separatist, even a quaggan. Logan knocks it down. Then it rises again in the shape of Rytlock Brimstone and taunts Logan about crawling back for forgiveness. That is a very sore point: Logan and Rytlock fell out years ago when Destiny's Edge broke apart. Logan is furious.

Anise tries to shut the watchknight down, and it will not respond. Someone has taken control of the whole pavilion. Then an Aetherblade airship appears overhead and pirates drop into the arena.

While you fight, Anise spots a hooded figure standing on top of a pillar, close enough to be controlling everything. She asks Rox if she can shoot. Rox misses, because the figure simply blinks away. She misses again. The third shot seems to land, and the figure, sounding more amused than hurt, vanishes. With the interference gone, you destroy the rogue watchknight.

Logan wants the pavilion shut down. Anise and the queen refuse: this event is a statement to the world, and closing it would be letting the attacker win. Logan doubles the Seraph patrols and starts an investigation. Rox and Braham, meanwhile, decide to get involved in things that are none of their business, which is exactly what you would expect. And Rox learns that Braham's battle cry is "Kuh-bam", not "Kuh-Braham", which she finds hilarious.`,
        },
        {
          id: 'lw1-e3c2', title: 'The Queen\'s Address',
          where: 'The Crown Pavilion, two weeks later',
          why: `The hooded figure is back, takes over the watchknights, plants bombs and goes for the queen. You disarm the bombs, then help Logan and the emissary Vorpp find a way into the arena where she has locked herself in with hostages.`,
          story: `Two weeks later, the Jubilee closes with a speech from the queen about unity and endurance. She does not get to finish it.

The hooded figure interrupts, and this time she shows her face. She is a sylvari with wild red hair, and she introduces herself cheerfully to the whole city: her name is Scarlet, and she has come to play. She has been laughing at the queen's talk of trials and endurance, and she is going to demonstrate how fragile human society really is. The watchknights are hers now. She has planted bombs around the pavilion. And she is taking the queen.

Lord Faren, a vain noble who has been hanging around the Jubilee all along, dives heroically to save the queen, and falls straight through her. The queen on stage was an illusion. Countess Anise had suspected a threat, hidden the real queen, and told almost nobody, not even Logan.

Scarlet announces there are four bombs. You race around the pavilion and disarm all four while her twisted watchknights tear into the crowd. Then she corrects herself: she meant five. The fifth is exactly where the Seraph have been gathering evacuating civilians. It goes off before anyone can reach it. Logan's soldiers and many citizens die. Scarlet tells everyone not to waste time mourning, because this is bigger than any of them.

She has locked herself inside the arena floor with hostages, Lord Faren among them, and the doors will not open. Anise reports that portals are opening all over the world, releasing Scarlet's twisted minions.

The queen orders Logan to get in. Rox suggests asking Emissary Vorpp, the asura diplomat, who knows asura gates and teleportation. Vorpp knows of Scarlet: she studied at all three of Rata Sum's colleges, finished in record time, and everyone called her a prodigy. He hates a show-off. She claims she has seen and understood the Eternal Alchemy, the asura idea that the whole universe is one huge interconnected machine, and Vorpp says that is impossible. Nobody sees the Eternal Alchemy. His plan: if Scarlet is using portals to send things out of her lair, he can reverse-engineer them to send you in.`,
        },
        {
          id: 'lw1-e3c3', title: 'Clockwork Invasion',
          where: 'Divinity\'s Reach and Gendarran Fields',
          why: `Vorpp needs real data and real parts from Scarlet's own portals to build a back door into her arena. You gather them.`,
          story: `Vorpp sends you to the site of Scarlet's first portal invasion, near the Ascalon Settlement in Gendarran Fields. You collect a sample of the strange energy left behind, and it forces Vorpp to rethink some of his assumptions.

He also wants an eyewitness. A family in the settlement leads you to a woman who overheard the sky pirates talking about setting up permanent positions near Vigil Keep. Scarlet's plans clearly go beyond one party.

Finally, Vorpp needs three parts: a focusing crystal from an Aetherblade captain, the vibrating core of one of Scarlet's twisted clockwork horrors, and a beacon from one of her giant portals. You take them from her forces in the field. Vorpp mutters that there is a pattern to Scarlet's madness, and the more of it he sees, the less he wants to see.

Back in Divinity's Reach, he installs the parts. The back-door portal is ready. He would rather not tell you the odds of injury, because it might hurt morale.`,
        },
        {
          id: 'lw1-e3c4', title: 'Scarlet\'s Playhouse',
          where: 'Inside the Crown Pavilion arena',
          why: `You are through the back door. Free the hostages, then confront Scarlet herself.`,
          story: `Rox, Braham and Frostbite come through the portal with you. Scarlet greets you like a hostess at a party and sends her bouncers.

You fight through the arena's themed sections and find the hostages. Lord Faren is dangling above a cauldron, hoping very much that you are an off-duty firefighter. A street performer and his dancing golem, Hobo-Tron, are there too. Faren tells you Scarlet likes to play with her toys, and plays rough. Rox and Braham stay behind to get the hostages out safely, and you go on alone.

In the centre of the arena, Scarlet fights you herself, throwing everything she has: cannons, a giant club, and finally the queen's own watchknights. When you outlast her, she fills the arena with an enormous clockwork bomb. Braham leaps in at the last second and shields you.

Scarlet picks herself up, mockingly promises to be good from now on, and then drops the act. You have her full attention now, she says. She keeps a list of people who need reminding how insignificant they are, and you are on it. She calls you a little pest, warns you there will be consequences, and teleports away.

Afterwards, Rox asks you quietly whether Scarlet was behind the Molten Alliance too. It seems very likely. Rox also admits that watching the bombs in the courtyard was hard for her, given her history with explosives.`,
        },
        {
          id: 'lw1-e3c5', title: 'Picking Up the Pieces',
          where: 'Seraph headquarters, Divinity\'s Reach',
          why: `Logan and Marjory are pooling everything they know about Scarlet. You go through the evidence with them.`,
          story: `At Seraph headquarters, Logan confronts Countess Anise. Ever since planning began, he has been kept out of every important decision about the queen's safety, and he knows that was not an accident. Anise answers coolly that her methods worked, and that Logan takes things too personally where Jennah is concerned. Logan makes it clear he will protect the queen until she herself tells him not to. There is a lot of tension between these two.

Marjory is here too, working with Logan. They have pieced together what they can. Mai Trin has confirmed that Scarlet leads the Aetherblades. Through Vorpp, they have a copy of Scarlet's academic record from Rata Sum's Arcane Council, and it reveals that Scarlet did not always go by that name. When she studied with the asura, she was called Ceara. Sylvari names are usually given by the Pale Tree, so dropping it means something.

The records show a sylvari who studied everything: magic, engineering, golem-making. The asura colleges seem to have despised her and been fascinated by her at the same time. What she actually wants, though, is still a mystery.`,
          ahead: `Marjory and Logan go back a long way: he joined the Seraph while she was still in the Ministry Guard.`,
        },
      ],
    },

    // ───────────────────────────── GAP: TWILIGHT ARBOR ─────────────────────────────
    {
      kind: 'gap', id: 'lw1-g-twilight', title: 'Meanwhile: Scarlet taunts Caithe',
      note: `Played in 2013 as "Twilight Assault" (the Aetherpath in the Twilight Arbor dungeon), alongside "Tequatl Rising". Not part of the replayable story.`,
      story: `Lion's Arch now wanted Scarlet badly, both for justice and revenge for Councillor Ashford. Intelligence pointed to a stronghold in Twilight Arbor, a Nightmare Court fortress deep in sylvari lands. The Lionguard prepared to raid it.

Caithe, one of the Firstborn, the very first sylvari to wake from the Pale Tree, was already there with her own reasons. She had met Ceara once, before Ceara left the Grove, and was not impressed. Now Scarlet had sent Caithe a direct challenge, claiming to know her secrets.

A small team went in while Caithe crept around through the shadows. Inside they found Aetherblades training and building airships. Scarlet herself was never there, only her holograms, which taunted Caithe about secrets that not even Faolain, the leader of the Nightmare Court and Caithe's former love, knows. Scarlet had predicted exactly where Caithe would try to sneak in, and her pirates captured her. The team fought through, freed Caithe and found Scarlet's experiments, including an oakheart, a giant tree creature, fitted with clockwork. The Lionguard shut the base down.

Around the same time, the Elder Dragon Zhaitan's great undead dragon champion, Tequatl, came back stronger now that his master was dead, and it took huge organised fights to bring him down.`,
      ahead: `If you have played Heart of Thorns, you already know what Caithe's secret was, and why Scarlet's teasing hit so hard.`,
    },

    // ───────────────────────────── EPISODE 4 ─────────────────────────────
    {
      kind: 'episode', id: 'lw1-e4', n: 4, title: 'Tower of Nightmares',
      blurb: `A poisonous tower grows out of a lake in Kessex Hills, built by yet another strange alliance. Marjory and Kasmeer call you in, and the whole gang finally comes together.`,
      chapters: [
        {
          id: 'lw1-e4c1', title: 'The Nightmare Unveiled',
          where: 'Kessex Hills: Thunder Ridge and Auld Red Wharf',
          why: `Kasmeer has asked for your help. A huge hidden tower has appeared in Kessex Hills, poisoning the land. A Seraph squad is escorting you to Marjory and Kasmeer, who went ahead to study it and are now trapped.`,
          story: `Something is wrong in Kessex Hills. The forest around the lake has changed, the sky has turned a sickly colour, and for a while there was a magical veil hiding the lake from view. Kasmeer, being a mesmer, worked out that the veil was an illusion made by another mesmer, found its weak point, and brought it down. Behind it was a colossal tower of twisted wood, growing out of the lake around an enormous plant.

Guarding it is a new alliance: the krait, serpent-like people from the deep ocean who usually keep to the water, and the Nightmare Court, sylvari who reject the Pale Tree's teachings and embrace cruelty. People are calling it the Toxic Alliance.

A Seraph sergeant, Walters, escorts you to find Marjory and Kasmeer at Auld Red Wharf. The air is thick with spores. Toxic courtiers ambush you on the bridge, one of them eager to test a new poison, and suddenly Walters is shouting that centaurs are attacking. They are not. The toxin is making him hallucinate, and he is attacking you. You subdue him. When he comes back to his senses he is horrified, and tells you to go on and protect the two women.

You find Kasmeer hiding herself and Marjory with an illusion, while fighting a bad case of hiccups. You drive off the attackers and kill their krait priest. Kasmeer explains how she dropped the veil. Marjory says a tower that looks this much like a fortress must be guarding something precious, but the base is thick with toxic spores. Marjory knows poisons, though. Bring her samples of the spores, and she can make an antitoxin.`,
        },
        {
          id: 'lw1-e4c2', title: 'Making the Antitoxin',
          where: 'Open world: Kessex Hills',
          why: `Nobody can get into the tower without protection from the spores. You gather spore samples so Marjory can make an antitoxin, and cut back the poison plants spreading across the land.`,
          story: `The tower is spreading poison across the whole region. Toxic offshoots, smaller poisonous plants, keep sprouting across Kessex Hills, sickening wildlife and people alike. The Vigil, the Order of Whispers and the Seraph have set up a base at Thunder Ridge.

Marjory needs clean samples of the toxic spores to make her antitoxin. You gather them across the area, and cut down the offshoots before they poison everyone.

Meanwhile, scholars try to understand the strange alliance. Why would krait and Nightmare Courtiers work together? The krait seem to believe their long-lost prophets are about to return, and someone has been encouraging that belief. The courtiers involved seem to be a fringe group, not the whole Court.

With enough samples, Marjory makes an antitoxin that works, and the orders build air purifiers. The way into the tower is open.`,
        },
        {
          id: 'lw1-e4c3', title: 'The Tower of Nightmares',
          where: 'Inside the Tower of Nightmares (public instance)',
          why: `With the antitoxin ready, the Vigil flies an assault force into the tower. Your job is to help push the alliance back level by level.`,
          story: `The Vigil has borrowed a Pact aircraft to ferry troops straight into the tower. You go in with them, carrying antitoxin spray to clear the poison from yourself and others.

The tower turns out not to be a fortress at all, but a living wall wrapped around the giant toxic plant at its heart, protecting it until it can do whatever it was grown to do. The toxin inside is stronger, and the hallucinations get worse the higher you climb: soldiers see old fears and painful memories.

It is not only the Toxic Alliance defending it. As the orders chart the tower's defences, they also find Aetherblades, Molten Alliance fighters and clockwork creations. Every strange alliance you have fought this year is here. Marjory starts to say out loud what everyone is thinking: this has Scarlet's fingerprints all over it.`,
        },
        {
          id: 'lw1-e4c4', title: 'The Nightmare Incarnate',
          where: 'The heart of the tower',
          why: `You, Marjory and Kasmeer climb to the heart of the tower to inject the antitoxin straight into the plant and kill it.`,
          story: `The moment you enter the heart of the tower, Scarlet's voice is in your head, telling you not to turn around, telling you your friends are dead. Kasmeer recognises it as illusion magic and keeps you all grounded. You fight through hallucinations, twisted clockwork and fake Aetherblades. At one point Kasmeer is stabbed by a thorn; she says it is nothing and keeps going.

You overhear Nightmare Court nobles chatting. The krait believe they are helping to bring one of their true prophets into the world, and as long as they believe that, they will die protecting it. The courtiers find this very convenient.

At the top, krait and courtiers are squabbling over whether outsiders should be allowed near the prophet. Then Scarlet teleports in, and she is in a mood to brag. Nobody even noticed the strings on her Flame Legion and dredge puppets. She got a bit carried away with her pirate crew and her Inquest krewe, and Lion's Arch will be talking about that for generations. But her favourite show was the Queen's Jubilee. So now it is confirmed: the Molten Alliance, the Aetherblades, the Jubilee and this tower were all her. She tells you she is finished here, and that you will see her again, but not before she sees you. Then she is gone.

The great pod at the tower's heart splits open. Out comes a krait, but wrong: covered in sylvari-like leaves and thorns, a hybrid of krait and plant, and growing to full size in minutes. The krait think this is their prophet. Its name is Ensolyss. It even seems to learn as it fights. When you bring it down, it cries out that it cannot be the last of its kind.

Marjory injects the antitoxin into the plant. She and Kasmeer will stay to keep dosing it. Nobody knows yet how much it will take.`,
          ahead: `Ensolyss comes back years later as the final boss of the Nightmare fractal.`,
        },
        {
          id: 'lw1-e4c5', title: 'The Nightmare Ends',
          where: 'The heart of the tower, weeks later',
          why: `The plant will not die: every time the antitoxin gets close, something blocks it. You search the chamber for whatever Scarlet left behind to protect it.`,
          story: `Weeks later, the plant is still alive. Every time Marjory's antitoxin gets close to finishing it, something interferes. She is exhausted and asks you to look around. Scarlet would never pass up one last chance to test you.

Behind a wall of vines you find Scarlet's hidden laboratory. There is a recording of her voice. She is disappointed with the Molten Alliance; the Toxic Alliance was far more successful. She also talks about Faolain, the leader of the Nightmare Court, calling her fascinating and vile, almost within reach of some truth she cannot quite grasp.

The lab is a museum of all her alliances. You find a Molten Alliance coolant box, an Inquest console with data on the air magic and asura alchemy behind the Aetherblades' weapons, a deactivated watchknight with its list of spoken command phrases, which explains how she hijacked them at the Jubilee, and a tougher, heat-resistant spore pod she was experimenting on. You pull a piece out of each and throw them into Scarlet's own forge. What comes out is exactly what Marjory needed to break the plant's last defence.

As the improved antitoxin goes in, the tower groans as if it knows what is happening. Marjory decides to pump every last drop in. It works. As the plant's heart dies, the Toxic Alliance makes a final attack, and you defend Kasmeer while she opens an emergency portal. You get out as the tower collapses.`,
        },
        {
          id: 'lw1-e4c6', title: 'Awake and Allied',
          where: 'Kessex Hills',
          why: `The tower is gone. This short chapter is the moment Rox, Braham, Marjory and Kasmeer meet, and everyone agrees to work together against Scarlet.`,
          story: `Rox and Braham were part of the assault force on the tower, and now, for the first time, they meet Marjory and Kasmeer. Braham congratulates Marjory on solving the councillor's murder. Marjory remarks on how very large he is. Rox and Marjory trade dry jokes and take to each other immediately. Kasmeer introduces herself as Marjory's assistant.

Everyone is thinking the same thing. Braham is tired of chasing Scarlet like a puppy after a squirrel; to hunt your prey, you have to understand how it thinks. He has heard a rumour that Scarlet killed her last mentor. Rox warns that the danger is not over: the toxic spores are still spreading through root runners in the ground. Marjory thinks Scarlet wanted the toxin the plant produced, and that she has a plan, and it must be stopped whatever the cost.

Kasmeer invites you to celebrate Wintersday with them at the Dead End. For the first time, the people Scarlet has hurt are standing together. They have not got a name yet, but this is the start of your little team.`,
          ahead: `This group, plus Taimi, whom you meet next, is the core of what later becomes Dragon's Watch.`,
        },
      ],
    },

    // ───────────────────────────── GAP: THAUMANOVA ─────────────────────────────
    {
      kind: 'gap', id: 'lw1-g-thaumanova', title: 'Meanwhile: what really happened at Thaumanova',
      note: `Played in 2013 as "Fractured!". The Thaumanova Reactor fractal still exists in Fractals of the Mists, so you can see this one for yourself.`,
      story: `While the tower was dying, Captain Kiel kept one of her election promises. The Thaumanova Reactor was an Inquest research facility in the far north that exploded years ago, leaving a scar of wild, unstable magic. Using the Mistlock Observatory, the gateway to the Fractals of the Mists, Kiel had a fractal tuned to the final minutes before the explosion, and sent a team in to see what happened.

The asura who runs the observatory, Dessa, insisted no such disaster ever took place, and seemed almost frightened at the idea of leaving her post. That is a mystery of its own.

Inside the fractal, the team relived the reactor's last minutes as Inquest staff. And there, among the scientists, was Scarlet. She was lecturing them. "Chaos magic", she said, was the wrong name for what they were studying. She had discovered a network of magical channels running all around the world, and the reactor had been built right on top of a place where those channels crossed. The Inquest had been claiming a link between this energy and the energy of the Elder Dragons, and pushed the reactor well past safe limits. It melted down.

Kiel's conclusion, back in Lion's Arch: Scarlet had been involved at Thaumanova as a kind of consultant, and she had been researching these magical channels for a long time.`,
      ahead: `Those "magical channels" are ley lines, and they are the key to everything Scarlet is doing.`,
    },

    // ───────────────────────────── EPISODE 5 ─────────────────────────────
    {
      kind: 'episode', id: 'lw1-e5', n: 5, title: 'Battle for Lion\'s Arch',
      blurb: `Scarlet stops hiding. Strange probes appear across Tyria, a giant war machine stomps through the mountains, and your team finally works out what she wants. Then she comes for Lion's Arch with everything she has.`,
      chapters: [
        {
          id: 'lw1-e5c1', title: 'The Twisted Marionette',
          where: 'Lornar\'s Pass',
          why: `Scarlet has been spotted in Lornar's Pass moving something huge. The Durmand Priory calls for every fighter it can get. You and your friends go to stop her weapons test.`,
          story: `It is a new year, and across Tyria the Vigil keeps finding mysterious devices half-buried in the ground. Nobody knows what they are for. Then Scarlet is seen in Lornar's Pass with something big, and the Durmand Priory, whose headquarters is in that very pass, calls for backup. Rox, Braham, Marjory and Kasmeer all answer.

So does someone new: a tiny asura girl with a golem, absolutely thrilled. This is Taimi. She has been studying Scarlet for months and thinks she is an absolute genius. When you point out that Scarlet is a terrorist, Taimi says she never claimed Scarlet was a good person, just a brilliant engineer, and wonders aloud whether Scarlet could teach her from prison.

Taimi correctly works out what is happening. Scarlet's weapon is a gigantic twisted marionette, a war machine shaped like a watchknight and hung from chains below a flying platform. Its cannon needs power, so Scarlet's clockwork minions are rushing to sacrifice their energy cells at power stations around it. If it fires, it could wipe out the whole area. Taimi shows you the energy fields that can teleport you up to the platforms, where you fight off the minions and break the chains holding the marionette, one by one, while a hologram of Scarlet makes fun of you. When the last chain snaps, the marionette goes down.

Afterwards, Rox says something that unsettles everyone. Scarlet does not fight like she wants to win. She throws away her weapons as long as she takes some of Tyria's defenders with them. It is like she is culling the herd. Taimi tries to tell everyone the devices are probes, searching for something, but nobody listens to her. There is also news that giant jungle wurms are erupting from the ground in Bloodtide Coast.

Logan Thackeray turns up, finds a child alone on a battlefield, and asks where her parents are. "Dead," says Taimi. Logan insists on escorting her to Lion's Arch, and then home.`,
          ahead: `Those wurms are Triple Trouble, a three-headed wurm that became a world boss in Bloodtide Coast. The probes woke it.`,
        },
        {
          id: 'lw1-e5c2', title: 'Connecting the Pieces',
          where: 'Scarlet\'s secret lair, Lion\'s Arch, Fort Marriner, the Edge of the Mists, and the Dead End',
          why: `This is the big investigation chapter. Everyone agrees that to stop Scarlet you have to understand her, so you gather every scrap of evidence: her hidden lab, the Priory's research, a prison break, and finally a night in the Dead End working out what she is planning.`,
          story: `The Priory has found one of Scarlet's labs, hidden right underneath the Durmand Priory itself. Inside, a console is locked with a password. The password is the name of her old mentor: Omadd. It opens onto her maps and plans.

In Lion's Arch, a Priory scholar briefs everyone on what is known about Scarlet. She went from mentor to mentor soaking up knowledge, and then something she saw beyond our world broke her mind. She murdered her mentor and began her attacks. Her pattern is always the same: she steals what other people know and twists it. Her alliances even cover the elements: fire and earth with the Molten Alliance, air with the Aetherblades, water with the krait. Nobody knows her goal. Some think it is a game to her, some that she is hunting the dragons, some that she is working for them.

Then a lot of personal things happen at once.

Rytlock finally shows up to see Rox, who has been carrying around a piece of Tequatl's tail for weeks as a trophy for him. He does not want the rotting meat. He wants Scarlet dead, and tells Rox that if she kills Scarlet, she is in the Stone warband. Braham is hurt rather than happy. Why does she need a warband of strangers who never have time for her, when she already has a team of her own? Rox says it is a charr thing he would not understand, and he walks off.

Logan arrives with Taimi and hands her to Braham, convinced he is her guardian. Braham has never met her before in his life, and is now stuck with her.

Kasmeer is unusually quiet. It is her late father's birthday. She tells Marjory the whole story: her brother Kyle gambled away a fortune and her father spent everything to save Kyle's life, then was thrown into debtor's prison, where he died. When the Ministry Guard took her family home, she was allowed to keep one item, and she chose the stuffed bear her father gave her. Marjory, who hired her when she had nothing, asks her to stay the night so she will not be alone.

Marjory also quietly asks Logan if he knows anyone called just "E". He does not.

Then the news: the Aetherblades have broken Mai Trin out of prison at Fort Marriner. A message in Scarlet's voice told her the holiday was over and there was work for her in the Mists. The pirates escaped through a portal to the Edge of the Mists, a battlefield between worlds, and Taimi chased right after them, with Braham chasing her. In the cells, you speak with Canach. He was not invited to escape and would not have gone anyway. He intends to serve his sentence and walk out free. He once met Scarlet, back when she was Ceara, and they did not get along. And out in the harbour, the probe Scarlet planted under Lion's Arch has started glowing green.

In the Mists, you find Braham babysitting Taimi. Her golem Scruffy broke down after getting too close to one of Scarlet's probes. She cannot just walk out, she explains, because her legs do not work properly. She has a degenerative illness that may spread to the rest of her body as she gets older, and she hates being pitied. You collect the parts to fix Scruffy, and she explains the probes. They are mapping ley lines: invisible rivers of magic that run across the whole world, the paths magic naturally follows. The probes are hunting for the biggest and strongest ones. By the time Scruffy is fixed, Taimi and Braham have decided they are friends, as long as he stops calling her Tiny.

Finally, at the Dead End, Marjory spreads out everything the Priory has lent her, with Vorpp joining by hologram. You go through it piece by piece.

There are recordings of Scarlet. As a newly awakened sylvari, she was impatient to be left alone. At the asura colleges she was fascinated by the Eternal Alchemy, and joined the Inquest because they got results fastest. Then the day she was excited about: with Headmaster Omadd's help, she was going to see past this world into the Eternal Alchemy itself. Later recordings show her making deals: the dredge get magic, the Flame Legion get gear, she gets weapons; the krait will get sacred obelisk shards and a path to their prophets. Every ally was promised something. And in the last recording, she is shouting at someone who is not there, saying the ideas are hers, nobody tells her what to do, and to get out of her head.

You examine Omadd's machine. It was built to open the mind like a door so the truths of the Eternal Alchemy could come in. A sylvari called Ceara went in, and Scarlet came out. Vorpp thinks it exposed a part of her mind that had been walled off for her own protection.

Her journal is worse. Over two years she writes about nightmares, an entity calling her into a sea of darkness, whispers from the forest. She stares into the abyss and it stares back. Then she stops being afraid. It speaks to her in images of death, destruction and destiny.

The other evidence falls into place. The Thaumanova reactor sat on a ley line crossing, and Scarlet called its energy dragon energy. The poison from the tower has been improved so that Marjory's antitoxin no longer works; by forcing an antidote, you taught Scarlet to make something stronger. The steam creatures that have roamed Tyria for years turn out to share parts with her clockwork designs, which explains how she took over the watchknights. The council murder was meant to put Mai Trin on the Captain's Council as her puppet, to weaken Lion's Arch from the inside. And the Molten Alliance's dredge sonic technology is exactly what you would use to probe deep underground.

Marjory and Kasmeer say it at the same moment. She is after the ley line under Lion's Arch. Everything has been building to one attack. Marjory sends a warning to Captain Kiel.

Later, Rox asks how Marjory and Kasmeer met: six months ago, a help-wanted sign. Are they a couple? They are "in negotiations". When Kasmeer asks Rox if she has anyone special, Rox says there was someone once, and he was killed. His name was Nonus, nicknamed Pickflea, her best friend since childhood. He died in the cave-in with the rest of her warband.`,
          ahead: `What spoke to Scarlet through her nightmares is the real enemy behind this whole season. Season 2 and Heart of Thorns tell you exactly who it was.`,
        },
        {
          id: 'lw1-e5c3', title: 'Escape from Lion\'s Arch',
          where: 'Open world: Lion\'s Arch under attack',
          why: `Scarlet is attacking Lion's Arch, exactly as you predicted, and the council did not listen. You cannot win this fight yet. The job is to get as many people out of the city alive as possible.`,
          story: `Kiel tried to get the Captain's Council to strengthen the city's defences against an attack from the air. The other captains refused; they had beaten Scarlet's schemes before and expected to do it again.

Then Scarlet's voice rings out over the whole city. Aetherblade airships come out of the sky. The Molten Alliance bursts up out of the ground. The Toxic Alliance comes in from the sea. The Grand Piazza is destroyed, Trader's Forum burns, and a huge flying drilling platform descends into Sanctum Harbor, right on top of the green probe. Worst of all, her forces release a poisonous miasma, a toxic gas that slowly fills the city.

Her troops are not well organised, but there are a lot of them, and their real job is to keep everyone busy while the drill works. Rox and Braham hold Trader's Forum so civilians can escape. Marjory and Kasmeer fight to keep exits open in the Postern Ward. Across the city, you pull survivors out of the rubble and send them to the gates.

Some moments stick. Evon Gnashblade asks you to escort his dolyak caravan full of goods to the last working gate, and then somehow closes the gate behind himself, trapping the captain and the citizens still waiting to use it. At the lighthouse, Priest Graidy refuses to leave, because ships still need to be warned away from the harbour. He sends his daughter, Ellyna, to safety. At Fort Marriner, Captain Magnus is badly wounded and blinded. Kiel arrives in her airship and orders everyone aboard. Magnus refuses to abandon a fort that has never fallen in his lifetime. Kiel, now his equal on the council, overrules him and gets him onto the ship.

As the miasma gets thicker, staying becomes impossible. Lion's Arch is evacuated.`,
        },
        {
          id: 'lw1-e5c4', title: 'The Battle for Lion\'s Arch',
          where: 'The refugee camp at Vigil Keep, then Lion\'s Arch (public instance)',
          why: `Everyone is waiting for the wind to blow the poison gas out to sea so they can go back in. When it does, Lion's Arch fights to retake the city and reach Scarlet's drill.`,
          story: `The survivors are in refugee camps around the city. At the camp near Vigil Keep, Rox and Braham are desperate to go back in, but the miasma has to clear first. Marjory's antitoxin does not work on it; Scarlet improved her recipe.

Taimi has hooked Scruffy up to recordings from the other camps, and they paint a picture of the aftermath. Marjory and Kasmeer agree that even saving one more person is worth going back for, and talk about their families: Marjory joined the Ministry Guard as soon as she could, to get away from a father who was not kind. Kiel sits with Magnus as he wakes up. He has lost an eye, the fort has fallen, and he wishes he had pushed the council harder to listen to her. Priory scholars find that the gas is far worse than the tower's pollen: corrosive and often lethal, though the hylek have found that small doses can work their way out of the body. And Order of Whispers spies, disguised as aid workers, are hearing about a drilling platform in the harbour.

At the field hospital, a hovering golem has volunteered as a medic, calling itself Heal-o-Tron. It is the same golem that was a street performer's sidekick at the Jubilee. The Seraph arrive to arrest it for helping Scarlet. It says it was captured and forced into her service, and has already paid its debt by raising money for Divinity's Reach at Wintersday. It slips away to ask Evon Gnashblade to build it a tougher body: armour and an energy amplifier, but no weapons. It wants to help in the fight against Scarlet, to prove once and for all that it is not her minion.

Evon, meanwhile, is loudly blaming Magnus and Kiel for everything, when a Lionguard officer informs him that, under emergency law, he has been drafted as a quartermaster to supply the troops. If he deserts, his goods are confiscated and he is shot. It was Kiel's idea.

Then the wind changes. The miasma drifts out to sea, and the Lionguard and the Pact orders storm back in. You fight through the ruins against Scarlet's assault knights, enormous clockwork soldiers, with Magnus leading the charge despite his wound. You take the city back street by street until the way to the Breachmaker, Scarlet's drill platform, is open. With Scarlet still alive, Magnus knows this will become a stalemate. A strike team has to go up and finish her.`,
        },
        {
          id: 'lw1-e5c5', title: 'Battle on the Breachmaker',
          where: 'The Breachmaker',
          why: `You are on Scarlet's drill platform. She is up at the controls, and the drill is still working. Get to her and stop it.`,
          story: `The strike team uses Scarlet's own teleporters to get aboard the Breachmaker. Kiel holds the way behind you so nothing follows, and Heal-o-Tron is here too, patching up the wounded with no weapons at all.

Scarlet is pacing at her control panels, talking to herself. She orders her Molten troops around, then snaps at someone to shut up because she cannot hear herself think. The voice in her head is still there.

She has no time left for tricks. She summons a giant hologram of herself armed with an energy cannon and sends it at you. When it starts to lose, she joins the fight in person, teleporting around and throwing bombs. She splits the hologram into three coloured copies, reroutes power away from the drill to keep them going, and finally throws everything into one last attack. It is not enough. Her hologram is torn apart, and Scarlet, injured, screams that she did not account for so many factors, that the drilling must not stop, and flees into the lower decks.

Kiel has been hurt and goes back through the portal. Before she goes, she tells Heal-o-Tron that after today, he is clear in her eyes. The golem wonders aloud if this is what joy feels like.`,
        },
        {
          id: 'lw1-e5c6', title: 'Scarlet\'s End',
          where: 'Deep inside the Breachmaker',
          why: `Scarlet is wounded and cornered at the heart of her drill. This is the end of the hunt.`,
          story: `Rox, Braham, Marjory, Kasmeer and you go down after her. Braham tells Rox the Stone warband is within her grasp. Kasmeer has a bad feeling.

You find Scarlet on the floor, breathing hard, surrounded by heroes. She asks if none of you are even curious why she did it, all this chaos and destruction. Braham tells her it does not matter. Marjory tells her she has failed. Scarlet says they are wrong: Tyria will bow before a new master. Then she asks what happens now. Is she going to jail? Marjory draws her dagger and walks toward her to finish it.

Scarlet sets off an explosion. Everyone is thrown back. Braham's leg is broken. He tells Rox to go, to kill Scarlet and earn her place in the warband. Rox refuses to leave him lying there. Marjory took the worst of the blast, and she is not moving. Kasmeer believes she is dead.

Kasmeer turns on Scarlet in fury. Scarlet is protected by a shield, but Kasmeer keeps her busy with illusions and taunts, calling her by her old name: Ceara. Ceara, Ceara, Ceara. Scarlet screams that that is not her name. Kasmeer notices that her shield drops whenever she attacks, and tells you to make it count. You do.

Scarlet's last words are that you are all fools if you think her death saves you. It is too late.

Marjory is alive. Rox saved her with some battlefield medicine. Braham points out it was a good thing Rox stayed behind after all, and Rox agrees.

Then the Breachmaker begins to shake. Beneath Scarlet's body, the drill breaks through into the ley line. Brilliant blue light pours up through Lion's Arch and races away across Tyria, past the Thaumanova Reactor and on far to the west, deep under the Maguuma Jungle. There, in the dark, a gigantic pair of jaws opens. A roar is heard across the entire world.

The Breachmaker tears itself apart. You all run for it as the explosion throws wreckage across the ruins, reshaping Lion's Arch for good.`,
          ahead: `Those jaws belong to Mordremoth, the Elder Dragon of the jungle. Scarlet's drill sent a jolt of magic straight to it and woke it up. Mordremoth is the enemy of Season 2 and Heart of Thorns, and it is very likely the voice that was in Scarlet's head all along.`,
        },
        {
          id: 'lw1-e5c7', title: 'After the Battle',
          where: 'The Dead End bar, Divinity\'s Reach',
          why: `A victory party, but with a shadow over it: everyone heard that roar. This chapter is about the team, and where each of them stands now.`,
          story: `The team celebrates at the Dead End. Braham's leg is broken and he pretends it does not hurt, while making a bear noise every time he sits down. Marjory's ribs are too sore for her to laugh. Everyone toasts you as the hero of the hour.

Taimi arrives and says you had all better celebrate while you can. Everyone heard that cry across Tyria. Kasmeer asks you what you think, and the theory comes together: the ley lines are like currents in an ocean of magic, and the Elder Dragons feed on magic. Scarlet threw a giant rock into that ocean, and the ripples reached a dragon. Braham says he is not afraid of any dragon. Rox tells him she will have to take him to the Brand some time, Kralkatorrik's crystal wasteland, because no single warrior can stand alone against a dragon. Taimi says that fortunately, you all have each other, and everyone bursts out laughing.

Marjory's older sister, Belinda Delaqua, a Seraph, drops by. Their mother sent her to check that Marjory still has all her limbs. Belinda teases her as "Little Miss Marjie", the bossiest child in the family even though she was the youngest. She meets Kasmeer, sees how much Marjory cares for her, and wishes them every happiness. Belinda is about to leave on a long expedition into the Brisban Wildlands, hunting a gang of black-market traders.

Rox is hiding in a human bar for a reason. She did not kill Scarlet, so she disobeyed a direct order from Rytlock, and she has been ignoring his summons. But it is more than that. When she chose to stay with Braham, she realised she did not want to join the Stone warband any more. She has found her own warband: all of you. She tells you about Nonus, her mate, who died in the cave-in with the rest of her old warband. She will never stop missing him, but she is okay now.

Kasmeer is quietly proud that she stood up to Scarlet. She notices her hiccups are gone. Braham worries his legend is ruined because he spent the final fight on the floor with a broken leg. Taimi admits Zojja punished her for wandering the camps; she thinks Zojja only cares about how Taimi reflects on her record, and would rather be building things than talking about them. Then, watching Marjory and Belinda, she says it must be nice to have a sister.`,
          ahead: `Remember Belinda. She will matter a great deal to Marjory later on.`,
        },
        {
          id: 'lw1-e5c8', title: 'Dawn of the Next Journey',
          where: 'Lion\'s Arch, weeks later',
          why: `The epilogue. The city begins to rebuild, the Zephyrites arrive to help, and the team is publicly thanked. It also points straight at the next season.`,
          story: `Weeks later, Lion's Arch is a ruin slowly coming back to life. The Zephyrites, the sky-dwelling heirs of Glint's followers, have arrived, honouring the trade agreement Kiel won from them. Their leader, the Master of Peace, brings supplies and announces the Festival of the Four Winds, with part of the money going to rebuild the city. Queen Jennah has reopened the Crown Pavilion for the same cause.

Captain Kiel introduces the city's volunteer defenders by name: Kasmeer Meade, Marjory Delaqua, Braham Eirsson, Rox, Taimi, and you, their leader. They brought down Scarlet at great cost to themselves.

Everyone is healing. Rox keeps trying to give Braham a good-luck charm for his leg, and he keeps refusing. Kasmeer will not stop fussing over Marjory's healed face. Taimi has left her official guardians behind, again, and is writing a research paper about Scarlet's whole campaign. She no longer admires Scarlet's methods, just her ingenuity. Rox has heard nothing definite from Rytlock, who is being even more distant than usual. Marjory says that after the festival, Delaqua Investigations has one thing to look into: that roar.

A Priory historian sums up what the world now calls Scarlet's War. Every attack had a purpose: gathering data from across Tyria so she could find the ley line under Lion's Arch. The heroes retook the city, but Scarlet completed her mission even in death. Her machine struck the ley line deep beneath Sanctum Harbor and sent its magic far into the Maguuma Jungle, changing the course of history.`,
          ahead: `This is where Season 2 begins. The friends you made here go on to become Dragon's Watch.`,
        },
      ],
    },

    // ───────────────────────────── AFTER ─────────────────────────────
    {
      kind: 'gap', id: 'lw1-g-after', title: 'What came next',
      note: `From the 2014 Festival of the Four Winds, the bridge into Season 2.`,
      story: `During the festival, a few loose threads were left dangling. The Zephyrites were stocking up far more supplies than usual, as if for a very long journey, and some of their cargo had strange magical properties. One of their ships was even glowing.

In Lion's Arch, a human noblewoman quietly bought Canach's billet, paying for his release from prison so that he could work for her. Evon Gnashblade, who was supposed to be ruined, turned out to be the most powerful merchant left standing, because being drafted as the Lionguard's quartermaster had kept the Black Lion's goods flowing all through the crisis.

And far to the west, under the jungle, something enormous was waking up.

Season 2 picks up from here.`,
    },
  ],
});
