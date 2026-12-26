const TIER_1_DONATION_QUESTIONS = [
  {
    id: 1,
    tier: 1,
    message: "If IShowSpeed saw that last death he would scream for three full minutes. Are you ready for that kind of energy?",
    answers: [
      { text: "Bring the noise, my focus stays sharp.", type: 'good' },
      { text: "Speed screams less than your broke self.", type: 'toxic' },
      { text: "High volume, but the pace stays normal.", type: 'neutral' }
    ]
  },
  {
    id: 2,
    tier: 1,
    message: "A billionaire sponsor would literally pay you to finish one clean run. How much is your dignity worth right now?",
    answers: [
      { text: "Clean execution is its own real prize.", type: 'good' },
      { text: "Dignity costs more than your allowance.", type: 'toxic' },
      { text: "Cash changes nothing about this jump.", type: 'neutral' }
    ]
  },
  {
    id: 3,
    tier: 1,
    message: "PewDiePie would have already called this run a big L and moved on to something else. Why are you still grinding?",
    answers: [
      { text: "Real progress takes patience and grit.", type: 'good' },
      { text: "Quitting is your specialty, not mine.", type: 'toxic' },
      { text: "Another reset, the route stays active.", type: 'neutral' }
    ]
  },
  {
    id: 4,
    tier: 1,
    message: "Would your ball survive a single day in the Soulsborne universe or get one-shot by the first hollow?",
    answers: [
      { text: "Respawning quickly is part of mastery.", type: 'good' },
      { text: "You get one-shot by basic social cues.", type: 'toxic' },
      { text: "A standard pattern, timing adjusts soon.", type: 'neutral' }
    ]
  },
  {
    id: 5,
    tier: 1,
    message: "If this was a GTA side mission the objective would just say try not to suck. How is that going so far?",
    answers: [
      { text: "Mission in progress, locked in on point.", type: 'good' },
      { text: "You would fail the tutorial in minutes.", type: 'toxic' },
      { text: "The route continues without extra panic.", type: 'neutral' }
    ]
  },
  {
    id: 6,
    tier: 1,
    message: "Real life question. Do you think most people quit too early or hold on way too long?",
    answers: [
      { text: "True persistence turns errors into gold.", type: 'good' },
      { text: "You quit every hobby after one week.", type: 'toxic' },
      { text: "Most people stop when effort gets dull.", type: 'neutral' }
    ]
  },
  {
    id: 7,
    tier: 1,
    message: "What is one piece of actual life advice you would give someone who keeps failing the same jump?",
    answers: [
      { text: "Adjust small details until things flow.", type: 'good' },
      { text: "Uninstall the game and touch some grass.", type: 'toxic' },
      { text: "Check the angle and repeat the inputs.", type: 'neutral' }
    ]
  },
  {
    id: 8,
    tier: 1,
    message: "Your ball just moved like it entered an extreme game show obstacle course and still came in last place.",
    answers: [
      { text: "Last place today, first place tomorrow.", type: 'good' },
      { text: "At least I compete instead of spectating.", type: 'toxic' },
      { text: "The placement resets on the next attempt.", type: 'neutral' }
    ]
  },
  {
    id: 9,
    tier: 1,
    message: "If xQc was watching he would already be yelling about the pathing. Do you feel that pressure?",
    answers: [
      { text: "Calm breathing keeps the lines steady.", type: 'good' },
      { text: "He yells loud, but your donation hurts.", type: 'toxic' },
      { text: "Noise happens, but inputs remain steady.", type: 'neutral' }
    ]
  },
  {
    id: 10,
    tier: 1,
    message: "That death had the exact energy of a deleted scene from a sad A24 movie. What would the title be?",
    answers: [
      { text: "Title it rising stronger from the fall.", type: 'good' },
      { text: "Title it your wasted donation dollars.", type: 'toxic' },
      { text: "A quiet scene before the next restart.", type: 'neutral' }
    ]
  },
  {
    id: 11,
    tier: 1,
    message: "Would you rather have PewDiePie narrate this run calmly or IShowSpeed scream over every single jump?",
    answers: [
      { text: "Either voice works when focus is clear.", type: 'good' },
      { text: "I would rather mute your typed garbage.", type: 'toxic' },
      { text: "Audio styles change nothing on the run.", type: 'neutral' }
    ]
  },
  {
    id: 12,
    tier: 1,
    message: "Honest question. When was the last time you did something just because it was fun and not for a record?",
    answers: [
      { text: "Every run is fun when you love grinding.", type: 'good' },
      { text: "When was your last time talking to girls?", type: 'toxic' },
      { text: "Fun and practice happen at the same time.", type: 'neutral' }
    ]
  },
  {
    id: 13,
    tier: 1,
    message: "Your ball is giving main character energy from a Christopher Nolan film but the plot is currently broken.",
    answers: [
      { text: "The plot resolves once the rhythm lands.", type: 'good' },
      { text: "Your brain plot had no budget to begin.", type: 'toxic' },
      { text: "The scene resets, momentum carries over.", type: 'neutral' }
    ]
  },
  {
    id: 14,
    tier: 1,
    message: "If Malenia saw that jump she would say I am Malenia and you are not ready. Is that fair?",
    answers: [
      { text: "Not ready yet, but getting closer daily.", type: 'good' },
      { text: "She would ignore you completely in chat.", type: 'toxic' },
      { text: "A fair assessment for the current stage.", type: 'neutral' }
    ]
  },
  {
    id: 15,
    tier: 1,
    message: "Life advice time. Is it better to look stupid while trying or look smart while quitting?",
    answers: [
      { text: "Always look clumsy while pushing ahead.", type: 'good' },
      { text: "You manage to look foolish either way.", type: 'toxic' },
      { text: "Effort gives data, quitting gives none.", type: 'neutral' }
    ]
  },
  {
    id: 16,
    tier: 1,
    message: "Ninja would have already switched games by now. Why are you still on this ball?",
    answers: [
      { text: "Mastery demands sticking to the goal.", type: 'good' },
      { text: "Unlike you, I do not fold under heat.", type: 'toxic' },
      { text: "The route remains open until completed.", type: 'neutral' }
    ]
  },
  {
    id: 17,
    tier: 1,
    message: "That recovery looked like John Wick if John Wick had never practiced a single day. Thoughts?",
    answers: [
      { text: "Form was sloppy, but the recovery counts.", type: 'good' },
      { text: "John Wick would cringe at your messages.", type: 'toxic' },
      { text: "The velocity dropped, but motion stayed.", type: 'neutral' }
    ]
  },
  {
    id: 18,
    tier: 1,
    message: "Do you think viral internet creators actually enjoy the chaos in their stunt videos or just do it for views?",
    answers: [
      { text: "Crazy video ideas are where the true fun is.", type: 'good' },
      { text: "He endures clowns like you for video views.", type: 'toxic' },
      { text: "Wild video challenges take massive effort.", type: 'neutral' }
    ]
  },
  {
    id: 19,
    tier: 1,
    message: "If your ball was a Pokémon which one would it be and why does everyone keep saying Magikarp?",
    answers: [
      { text: "Even Magikarp evolves into a monster.", type: 'good' },
      { text: "You are a Trubbish typing in my chat.", type: 'toxic' },
      { text: "Common comparison, but stats grow soon.", type: 'neutral' }
    ]
  },
  {
    id: 20,
    tier: 1,
    message: "Real world check. How many times today have you told yourself you are fine when you clearly were not?",
    answers: [
      { text: "Saying it helps regain my inner calm.", type: 'good' },
      { text: "Fewer times than you begged for notice.", type: 'toxic' },
      { text: "A normal routine during difficult runs.", type: 'neutral' }
    ]
  },
  {
    id: 21,
    tier: 1,
    message: "PewDiePie's old rage moments have nothing on the face you just made after that miss. Timestamp it.",
    answers: [
      { text: "A quick reset, then back to the grind.", type: 'good' },
      { text: "Timestamp the exact second you gave up.", type: 'toxic' },
      { text: "A minor reaction, then inputs continue.", type: 'neutral' }
    ]
  },
  {
    id: 22,
    tier: 1,
    message: "Would Sisyphus look at this run and feel understood or just tired on your behalf?",
    answers: [
      { text: "He would smile and roll the rock again.", type: 'good' },
      { text: "He would roll that rock right over you.", type: 'toxic' },
      { text: "Repetition is the basic core of trials.", type: 'neutral' }
    ]
  },
  {
    id: 24,
    tier: 1,
    message: "IShowSpeed would have broken at least one controller by now. How is yours still in one piece?",
    answers: [
      { text: "Patience protects both gear and mindset.", type: 'good' },
      { text: "My gear lasts longer than your savings.", type: 'toxic' },
      { text: "The plastic stays whole, inputs continue.", type: 'neutral' }
    ]
  },
  {
    id: 25,
    tier: 1,
    message: "That jump had the confidence of someone who just finished a full motivational speech. Did it help?",
    answers: [
      { text: "Confidence is good, execution is coming.", type: 'good' },
      { text: "Your advice has never helped anyone ever.", type: 'toxic' },
      { text: "The setup felt fine, the landing failed.", type: 'neutral' }
    ]
  },
  {
    id: 26,
    tier: 1,
    message: "If GTA NPCs could rate your driving what star rating would this current run receive?",
    answers: [
      { text: "Five stars for showing real commitment.", type: 'good' },
      { text: "Zero stars for your personality in chat.", type: 'toxic' },
      { text: "Two stars, based purely on line control.", type: 'neutral' }
    ]
  },
  {
    id: 27,
    tier: 1,
    message: "Honest life question. Do you ever feel like you are performing for an audience that does not actually care?",
    answers: [
      { text: "I play for self-mastery above all else.", type: 'good' },
      { text: "You cared enough to waste your own cash.", type: 'toxic' },
      { text: "Viewer counts shift without any impact.", type: 'neutral' }
    ]
  },
  {
    id: 28,
    tier: 1,
    message: "Your ball just died with the same energy as a Twitch streamer reading donations at four in the morning.",
    answers: [
      { text: "Late night grind always brings clarity.", type: 'good' },
      { text: "Your brain died at three in the morning.", type: 'toxic' },
      { text: "Fatigue happens, next attempt is ready.", type: 'neutral' }
    ]
  },
  {
    id: 29,
    tier: 1,
    message: "Would you take an extreme arcade challenge where every single death costs you one real dollar?",
    answers: [
      { text: "High stakes would only sharpen my focus.", type: 'good' },
      { text: "You would go bankrupt in twenty seconds.", type: 'toxic' },
      { text: "Financial stakes change run pacing here.", type: 'neutral' }
    ]
  },
  {
    id: 30,
    tier: 1,
    message: "If this was a Souls game the message on the floor would just say try jump. Is that actually helpful?",
    answers: [
      { text: "Simple advice works when executed right.", type: 'good' },
      { text: "Floor messages have higher IQ than you.", type: 'toxic' },
      { text: "The prompt gives minimal direction here.", type: 'neutral' }
    ]
  },
  {
    id: 31,
    tier: 1,
    message: "What is one real piece of advice you would give your younger self about handling repeated failure?",
    answers: [
      { text: "Treat every mistake as valuable data.", type: 'good' },
      { text: "Never read advice from online losers.", type: 'toxic' },
      { text: "Small failures build up baseline skill.", type: 'neutral' }
    ]
  },
  {
    id: 32,
    tier: 1,
    message: "Pokimane would have already switched to a cozy game by now. Why choose the suffering?",
    answers: [
      { text: "Tough obstacles make the victory sweet.", type: 'good' },
      { text: "Go watch cute cartoons if you get weak.", type: 'toxic' },
      { text: "Harder game titles offer different fun.", type: 'neutral' }
    ]
  },
  {
    id: 33,
    tier: 1,
    message: "That last attempt looked like a cutscene where the hero forgets they have powers. Reload?",
    answers: [
      { text: "Powers return once patience is restored.", type: 'good' },
      { text: "The hero has powers, you bring nothing.", type: 'toxic' },
      { text: "No reload needed, next attempt started.", type: 'neutral' }
    ]
  },
  {
    id: 34,
    tier: 1,
    message: "Do you think famous streamers still feel the same pressure or does the money make it easier?",
    answers: [
      { text: "True pressure comes from within yourself.", type: 'good' },
      { text: "Money cannot fix your tragic personality.", type: 'toxic' },
      { text: "Money changes comfort, pressure stays on.", type: 'neutral' }
    ]
  },
  {
    id: 35,
    tier: 1,
    message: "If your ball was in a Tarantino film how long until the random violence starts?",
    answers: [
      { text: "Action stays continuous, timing is key.", type: 'good' },
      { text: "Shorter than your attention span today.", type: 'toxic' },
      { text: "The pacing shifts fast between attempts.", type: 'neutral' }
    ]
  },
  {
    id: 36,
    tier: 1,
    message: "Real talk. Is the world record still the actual goal or have you shifted to just surviving the next thirty seconds?",
    answers: [
      { text: "Surviving each second builds the record.", type: 'good' },
      { text: "My goal is surviving your awful opinion.", type: 'toxic' },
      { text: "Short term survival feeds the whole run.", type: 'neutral' }
    ]
  },
  {
    id: 37,
    tier: 1,
    message: "IShowSpeed's reaction to that miss would be illegal in at least three countries. Describe it.",
    answers: [
      { text: "Pure fiery energy, channeled into work.", type: 'good' },
      { text: "Very loud, yet still sharper than you.", type: 'toxic' },
      { text: "High sound peaks, settling down shortly.", type: 'neutral' }
    ]
  },
  {
    id: 38,
    tier: 1,
    message: "If this run was a loading screen tip in a FromSoftware game what would the tip say?",
    answers: [
      { text: "Trust the inputs, mastery follows suit.", type: 'good' },
      { text: "Beware of fools donating without skill.", type: 'toxic' },
      { text: "Timing windows shrink on every mistake.", type: 'neutral' }
    ]
  },
  {
    id: 39,
    tier: 1,
    message: "What is harder right now, the next obstacle or admitting you might need a short break?",
    answers: [
      { text: "Staying sharp is easy when fully locked.", type: 'good' },
      { text: "Hardest part is reading your dumb text.", type: 'toxic' },
      { text: "Both choices exist on standard sessions.", type: 'neutral' }
    ]
  },
  {
    id: 40,
    tier: 1,
    message: "Your ball just moved like it lost a serious bet with high-stakes speedrunners and is now paying the price.",
    answers: [
      { text: "Paying the price now earns the victory.", type: 'good' },
      { text: "You lost the genetic lottery completely.", type: 'toxic' },
      { text: "Penalty assessed, a fresh attempt begins.", type: 'neutral' }
    ]
  },
  {
    id: 41,
    tier: 1,
    message: "Would PewDiePie's old brofist still apply after a death that looked like that?",
    answers: [
      { text: "Effort always deserves respect and focus.", type: 'good' },
      { text: "Brofist your monitor and touch grass now.", type: 'toxic' },
      { text: "Gestures do not change collision physics.", type: 'neutral' }
    ]
  },
  {
    id: 42,
    tier: 1,
    message: "Life question. Do you think people change because they want to or because they eventually have to?",
    answers: [
      { text: "Growth starts the second you choose it.", type: 'good' },
      { text: "You will never change despite your flaws.", type: 'toxic' },
      { text: "Necessity and desire shape every action.", type: 'neutral' }
    ]
  },
  {
    id: 43,
    tier: 1,
    message: "If the ball could leave a review of your current skills how many stars would it give?",
    answers: [
      { text: "Four stars, climbing to five very soon.", type: 'good' },
      { text: "Zero stars for your unsolicited opinion.", type: 'toxic' },
      { text: "Three stars, standard rating for today.", type: 'neutral' }
    ]
  },
  {
    id: 44,
    tier: 1,
    message: "That jump had the same success rate as most New Year's resolutions. Does that feel relatable?",
    answers: [
      { text: "Steady habits turn every failure around.", type: 'good' },
      { text: "Your entire year is an abandoned dream.", type: 'toxic' },
      { text: "Success rates fluctuate by trial count.", type: 'neutral' }
    ]
  },
  {
    id: 45,
    tier: 1,
    message: "xQc would have already blamed the game, the controls, and the weather. Who are you blaming?",
    answers: [
      { text: "Blaming only myself keeps me in control.", type: 'good' },
      { text: "I blame whoever gave you internet money.", type: 'toxic' },
      { text: "No blame needed, the mechanics are clear.", type: 'neutral' }
    ]
  },
  {
    id: 46,
    tier: 1,
    message: "If this was a Marvel post-credit scene what would the teaser for the next attempt say?",
    answers: [
      { text: "The runner returns, sharper than before.", type: 'good' },
      { text: "The chatter mutes, saving everyone time.", type: 'toxic' },
      { text: "The scene fades out, next run continues.", type: 'neutral' }
    ]
  },
  {
    id: 47,
    tier: 1,
    message: "Honest advice request. How do you stop a bad run from ruining the rest of the day?",
    answers: [
      { text: "Leave the mistakes behind on the track.", type: 'good' },
      { text: "Log off and go cry alone in your room.", type: 'toxic' },
      { text: "Separate the game session from routine.", type: 'neutral' }
    ]
  },
  {
    id: 48,
    tier: 1,
    message: "Your ball just took damage like it was the final boss of an extremely long work week.",
    answers: [
      { text: "Weekends arrive, clean runs follow soon.", type: 'good' },
      { text: "You look like Monday morning every day.", type: 'toxic' },
      { text: "Damage was taken, baseline state resets.", type: 'neutral' }
    ]
  },
  {
    id: 49,
    tier: 1,
    message: "Would you rather have IShowSpeed or a completely silent library as your only viewer?",
    answers: [
      { text: "A quiet library helps deep focus build.", type: 'good' },
      { text: "A silent viewer would suit you cleanly.", type: 'toxic' },
      { text: "Room audio changes nothing on this run.", type: 'neutral' }
    ]
  },
  {
    id: 50,
    tier: 1,
    message: "If Gwyn saw your current form he would link the fire out of pure secondhand embarrassment.",
    answers: [
      { text: "Let him link it, I rekindle on each try.", type: 'good' },
      { text: "Your existence is the true embarrassment.", type: 'toxic' },
      { text: "The cycle continues through all attempts.", type: 'neutral' }
    ]
  },
  {
    id: 51,
    tier: 1,
    message: "Real world thought. Is chasing a record any different from chasing external validation?",
    answers: [
      { text: "Personal mastery is its own true reward.", type: 'good' },
      { text: "You beg for validation with every dollar.", type: 'toxic' },
      { text: "Internal targets differ from public hype.", type: 'neutral' }
    ]
  },
  {
    id: 52,
    tier: 1,
    message: "That death felt like the exact moment in a movie where the mentor dies and the hero has to grow up.",
    answers: [
      { text: "Then the hero rises and lands the jump.", type: 'good' },
      { text: "Nobody is mentoring your clueless self.", type: 'toxic' },
      { text: "The narrative shifts into the next part.", type: 'neutral' }
    ]
  },
  {
    id: 53,
    tier: 1,
    message: "A viral sponsor would make a video titled I Paid This Guy to Finish One Clean Run. Would you be in?",
    answers: [
      { text: "The clean run is happening either way.", type: 'good' },
      { text: "He would pay you to delete your account.", type: 'toxic' },
      { text: "Sponsorship deals do not alter physics.", type: 'neutral' }
    ]
  },
  {
    id: 54,
    tier: 1,
    message: "What is one thing you wish streamers like PewDiePie talked about more honestly?",
    answers: [
      { text: "How much practice happens behind doors.", type: 'good' },
      { text: "How insufferable chat donations can get.", type: 'toxic' },
      { text: "The repetitive nature of grinding games.", type: 'neutral' }
    ]
  },
  {
    id: 55,
    tier: 1,
    message: "Your ball is currently written like a side character that only exists to motivate the hero by dying.",
    answers: [
      { text: "Every side character gets a shining arc.", type: 'good' },
      { text: "You are not even a background extra here.", type: 'toxic' },
      { text: "Role assignments do not affect this run.", type: 'neutral' }
    ]
  },
  {
    id: 56,
    tier: 1,
    message: "If you had to give one non-cheesy life tip to everyone currently watching what would it be?",
    answers: [
      { text: "Stay patient and keep building forward.", type: 'good' },
      { text: "Spend your cash on therapy, not streams.", type: 'toxic' },
      { text: "Small daily habits yield reliable data.", type: 'neutral' }
    ]
  },
  {
    id: 57,
    tier: 1,
    message: "IShowSpeed would have already blamed the ball, the game, and the entire concept of gravity.",
    answers: [
      { text: "Gravity is fair, execution just improves.", type: 'good' },
      { text: "Blame your genetics for sending messages.", type: 'toxic' },
      { text: "Environmental rules apply to every jump.", type: 'neutral' }
    ]
  },
  {
    id: 58,
    tier: 1,
    message: "That attempt had the narrative structure of a short film that ends several minutes too early.",
    answers: [
      { text: "Next attempt will be the full feature.", type: 'good' },
      { text: "Your attention span ended way earlier.", type: 'toxic' },
      { text: "Short run time, resetting the sequence.", type: 'neutral' }
    ]
  },
  {
    id: 59,
    tier: 1,
    message: "Do you think most people watching want you to succeed or just want entertaining content?",
    answers: [
      { text: "Delivering both makes the journey great.", type: 'good' },
      { text: "You clearly showed up just to complain.", type: 'toxic' },
      { text: "Audience goals do not change my angles.", type: 'neutral' }
    ]
  },
  {
    id: 60,
    tier: 1,
    message: "If this ball was a Dark Souls NPC it would give cryptic advice and then die immediately afterward.",
    answers: [
      { text: "Cryptic lessons still guide the way home.", type: 'good' },
      { text: "You chatter constantly without good loot.", type: 'toxic' },
      { text: "Dialogue ends and standard route resumes.", type: 'neutral' }
    ]
  },
  {
    id: 61,
    tier: 1,
    message: "What is the difference between a bad day and a bad run for you personally?",
    answers: [
      { text: "A bad run finishes the second you reset.", type: 'good' },
      { text: "A bad day is reading what you typed out.", type: 'toxic' },
      { text: "The run is contained, routine continues.", type: 'neutral' }
    ]
  },
  {
    id: 62,
    tier: 1,
    message: "PewDiePie's bridge would have collapsed under the weight of that particular miss.",
    answers: [
      { text: "Bridges rebuild stronger after each fall.", type: 'good' },
      { text: "Your humor collapsed ten long years ago.", type: 'toxic' },
      { text: "Structural checks fail, next cycle loads.", type: 'neutral' }
    ]
  },
  {
    id: 63,
    tier: 1,
    message: "Would you rather have infinite retries or one perfect attempt with no practice allowed?",
    answers: [
      { text: "Infinite tries build real lasting skill.", type: 'good' },
      { text: "One mute button for you would be enough.", type: 'toxic' },
      { text: "More practice attempts build solid skill.", type: 'neutral' }
    ]
  },
  {
    id: 64,
    tier: 1,
    message: "Your ball just moved like it received a participation trophy from an amateur arcade challenge.",
    answers: [
      { text: "Showing up is where every victory begins.", type: 'good' },
      { text: "You deserve a trophy for being annoying.", type: 'toxic' },
      { text: "Prizes do not change the obstacle course.", type: 'neutral' }
    ]
  },
  {
    id: 65,
    tier: 1,
    message: "If the loading screen gave you one honest sentence about this run what would it say?",
    answers: [
      { text: "Victory arrives when you master patience.", type: 'good' },
      { text: "Chat brings nothing useful to the table.", type: 'toxic' },
      { text: "Attempt count increases by one unit now.", type: 'neutral' }
    ]
  },
  {
    id: 66,
    tier: 1,
    message: "Real advice. How do you deal with the internal voice that says this is all a waste of time?",
    answers: [
      { text: "Choose your own goal and stay committed.", type: 'good' },
      { text: "That voice sounds as dull as your texts.", type: 'toxic' },
      { text: "Doubts appear during every long session.", type: 'neutral' }
    ]
  },
  {
    id: 67,
    tier: 1,
    message: "That death had main-character-dies-in-the-first-act energy written all over it.",
    answers: [
      { text: "The true climax happens on the comeback.", type: 'good' },
      { text: "You belong in the blooper reel forever.", type: 'toxic' },
      { text: "Early reset, starting the chapter over.", type: 'neutral' }
    ]
  },
  {
    id: 68,
    tier: 1,
    message: "IShowSpeed's mom would have already taken the controller away by now. How are you still playing?",
    answers: [
      { text: "Steady drive keeps the session rolling.", type: 'good' },
      { text: "Your mom needs to shut off your router.", type: 'toxic' },
      { text: "The session continues under my control.", type: 'neutral' }
    ]
  }
  ,
  {
    id: 204,
    tier: 1,
    message: "Does your cat get paid royalties for actively sabotaging your speedruns on stream?",
    answers: [
      { text: "He gets paid in premium canned tuna daily.", type: 'good' },
      { text: "The cat has more charisma than you ever will.", type: 'toxic' },
      { text: "Cats do whatever they want regardless of money.", type: 'neutral' }
    ]
  },
  {
    id: 205,
    tier: 1,
    message: "How many cups of coffee deep are you right now? Your thumbs are twitching at 140 BPM.",
    answers: [
      { text: "Just enough caffeine to fuel the world record pace.", type: 'good' },
      { text: "Zero coffee, pure biological hatred for chat.", type: 'toxic' },
      { text: "Two cups, staying hydrated with water in between.", type: 'neutral' }
    ]
  },
  {
    id: 207,
    tier: 1,
    message: "Why is your keyboard wire stretched so tight? One sneeze and it disconnects again.",
    answers: [
      { text: "Tension keeps the input delay minimal.", type: 'good' },
      { text: "My cords are fine, your eyesight is disconnected.", type: 'toxic' },
      { text: "I have to leave room on the desk for movement.", type: 'neutral' }
    ]
  },
  {
    id: 209,
    tier: 1,
    message: "Is it true speedrunners listen to the exact same looping track for six hours straight?",
    answers: [
      { text: "The rhythmic cadence locks the brain into flow state.", type: 'good' },
      { text: "Better than listening to your donation questions.", type: 'toxic' },
      { text: "Audio cues are essential for timing micro-jumps.", type: 'neutral' }
    ]
  },
  {
    id: 210,
    tier: 1,
    message: "What is your excuse going to be when the wind curtain knocks you off the leaderboard?",
    answers: [
      { text: "No excuses, we adapt to the room conditions.", type: 'good' },
      { text: "Your mom is my excuse, she distracted my screen.", type: 'toxic' },
      { text: "The wind hurdle is accounted for in the split times.", type: 'neutral' }
    ]
  },
  {
    id: 212,
    tier: 1,
    message: "If you get the world record tonight what is the very first thing you will do?",
    answers: [
      { text: "Celebrate with chat and thank the community.", type: 'good' },
      { text: "Ban every single doubter in the viewer list.", type: 'toxic' },
      { text: "Submit the verification demo to the admins.", type: 'neutral' }
    ]
  },
  {
    id: 213,
    tier: 1,
    message: "Why does the ball look red? Is it angry at your terrible movement inputs?",
    answers: [
      { text: "Red represents raw passion and velocity.", type: 'good' },
      { text: "It is red from the blood of your failed comments.", type: 'toxic' },
      { text: "High contrast red provides maximum visibility on canvas.", type: 'neutral' }
    ]
  },
  {
    id: 214,
    tier: 1,
    message: "Would you rather have a 1ms monitor or a cat that never jumps on the computer case?",
    answers: [
      { text: "I will take the loving cat every single day.", type: 'good' },
      { text: "I would rather have viewers with higher IQ.", type: 'toxic' },
      { text: "Low input lag is critical for frame-one jumps.", type: 'neutral' }
    ]
  },
  {
    id: 215,
    tier: 1,
    message: "Your stream title promised world record pace. Currently looking like tutorial pace.",
    answers: [
      { text: "Patience in the opening sectors guarantees clean finish.", type: 'good' },
      { text: "Your comments are stuck at kindergarten reading level.", type: 'toxic' },
      { text: "Opening pace is conservative to build momentum.", type: 'neutral' }
    ]
  },
  {
    id: 216,
    tier: 1,
    message: "Did you warm up your hands before starting or did you dive straight in cold?",
    answers: [
      { text: "Ten minutes of finger stretches and posture prep.", type: 'good' },
      { text: "Cold hands, cold heart, burning your donations.", type: 'toxic' },
      { text: "A couple casual warm up runs before the WR push.", type: 'neutral' }
    ]
  },
  {
    id: 217,
    tier: 1,
    message: "Can you beat this game blindfolded just by listening to the jump sfx?",
    answers: [
      { text: "Audio cues are precise enough that it is possible.", type: 'good' },
      { text: "I would rather play deaf so I cannot hear chat.", type: 'toxic' },
      { text: "Obstacle randomizer makes purely blind runs impossible.", type: 'neutral' }
    ]
  },
  {
    id: 218,
    tier: 1,
    message: "What is harder: speedrunning Ball Climb or explaining what you do to your parents?",
    answers: [
      { text: "Both require relentless dedication and persistence.", type: 'good' },
      { text: "Explaining basic arithmetic to you is way harder.", type: 'toxic' },
      { text: "Parental comprehension of esports has steadily improved.", type: 'neutral' }
    ]
  },
  {
    id: 220,
    tier: 1,
    message: "How much power does your setup draw every time the AC struggles at 16 degrees?",
    answers: [
      { text: "Power is cheap compared to world record glory.", type: 'good' },
      { text: "Less power than your mom uses for her hairdryer.", type: 'toxic' },
      { text: "Default is 1.5 dollars per min plus thermal surges.", type: 'neutral' }
    ]
  },
  {
    id: 222,
    tier: 1,
    message: "Your donor alert audio sounded like an old microwave beep. Upgrade your sfx?",
    answers: [
      { text: "Classic synth audio keeps the nostalgia alive.", type: 'good' },
      { text: "It beeps because your message is microwaved trash.", type: 'toxic' },
      { text: "Web Audio oscillator generates pure sine frequencies.", type: 'neutral' }
    ]
  },
  {
    id: 223,
    tier: 1,
    message: "Why do speedrunners drink energy drinks when water is clearly superior?",
    answers: [
      { text: "Hydration is always the true secret to long runs.", type: 'good' },
      { text: "Energy drinks fuel the rage needed to ban you.", type: 'toxic' },
      { text: "Caffeine stimulates central nervous system response.", type: 'neutral' }
    ]
  },
  {
    id: 224,
    tier: 1,
    message: "What is your favorite platformer of all time besides Ball Climb?",
    answers: [
      { text: "Celeste and Super Meat Boy have legendary physics.", type: 'good' },
      { text: "Anything that does not have you in the audience.", type: 'toxic' },
      { text: "Original Super Mario World defined momentum design.", type: 'neutral' }
    ]
  },
  {
    id: 225,
    tier: 1,
    message: "Did you know that blinking causes you to lose up to 12 frames of visual data?",
    answers: [
      { text: "I time my blinks during long floating block arcs.", type: 'good' },
      { text: "Blinking helps me not look at your donation.", type: 'toxic' },
      { text: "Human blink duration is roughly 100 to 150 milliseconds.", type: 'neutral' }
    ]
  },
  {
    id: 226,
    tier: 1,
    message: "If you lose this run will you promise to take the cat on a nice walk?",
    answers: [
      { text: "The cat gets treats whether we win or reset.", type: 'good' },
      { text: "I will take you for a walk off a high cliff.", type: 'toxic' },
      { text: "Indoor cats generally do not enjoy outdoor leashes.", type: 'neutral' }
    ]
  },
  {
    id: 227,
    tier: 1,
    message: "How many times have you thrown a controller across the bedroom in your life?",
    answers: [
      { text: "Zero, equipment respect is gamer discipline number one.", type: 'good' },
      { text: "Never thrown one, but thinking about throwing you.", type: 'toxic' },
      { text: "Throwing peripherals creates unwanted repair costs.", type: 'neutral' }
    ]
  },
  {
    id: 228,
    tier: 1,
    message: "Does the sound of the rain outside help your concentration or ruin it?",
    answers: [
      { text: "Rain audio creates peaceful focus inside the room.", type: 'good' },
      { text: "The rain is fine, your donation noise ruins it.", type: 'toxic' },
      { text: "As long as water does not reach the multiplug cords.", type: 'neutral' }
    ]
  },
  {
    id: 229,
    tier: 1,
    message: "Are you planning on streaming for ten more hours if this run fails?",
    answers: [
      { text: "I stream until the goal is accomplished, no matter what.", type: 'good' },
      { text: "I will stream until you run out of allowance money.", type: 'toxic' },
      { text: "Session duration is determined by sanity and focus reserves.", type: 'neutral' }
    ]
  },
  {
    id: 230,
    tier: 1,
    message: "Do you believe in lucky charms or gamer socks for personal best attempts?",
    answers: [
      { text: "Positive mindset and ritual definitely sharpen focus.", type: 'good' },
      { text: "I believe your brain is made of wet cardboard.", type: 'toxic' },
      { text: "Placebo effects can measurably reduce performance anxiety.", type: 'neutral' }
    ]
  },
  {
    id: 231,
    tier: 1,
    message: "What is the secret to avoiding thumb fatigue after four hours of speedrunning?",
    answers: [
      { text: "Light grip pressure and regular ergonomic stretching.", type: 'good' },
      { text: "Secret is not reading stupid questions like this.", type: 'toxic' },
      { text: "Switching between controller and mechanical keyboard helps.", type: 'neutral' }
    ]
  },
  {
    id: 232,
    tier: 1,
    message: "If a viewer donates one hundred dollars will you do twenty pushups on stream?",
    answers: [
      { text: "Fitness and gaming go hand in hand, deal.", type: 'good' },
      { text: "Donate first or stop begging for free workouts.", type: 'toxic' },
      { text: "Physical activity between runs improves blood circulation.", type: 'neutral' }
    ]
  },
  {
    id: 234,
    tier: 1,
    message: "Why do chatters spam W when you clearly missed the gold split time?",
    answers: [
      { text: "Community encouragement keeps the stream spirit strong.", type: 'good' },
      { text: "Because unlike you, chat actually wants me to succeed.", type: 'toxic' },
      { text: "Chat momentum lags behind the split timer by 3 seconds.", type: 'neutral' }
    ]
  },
  {
    id: 237,
    tier: 1,
    message: "Final question for Tier 1: Are you ready to claim that world record tonight?",
    answers: [
      { text: "I have never been more ready in my entire life.", type: 'good' },
      { text: "Ready to take the record and leave you behind in the dust.", type: 'toxic' },
      { text: "The RNG seed is viable and technique is dialed in.", type: 'neutral' }
    ]
  }
];

const TIER_2_DONATION_QUESTIONS = [
  {
    id: 69,
    tier: 2,
    message: "If this was a GTA wanted level how many stars would the course be putting on you right now?",
    answers: [
      { text: "Five stars, but staying calm behind the wheel.", type: 'good' },
      { text: "One star, same as your bank account balance.", type: 'toxic' },
      { text: "Three stars, normal traffic and steady pace.", type: 'neutral' }
    ]
  },
  {
    id: 70,
    tier: 2,
    message: "What is one thing you hope people take away from watching someone fail this much in public?",
    answers: [
      { text: "That staying patient beats giving up early.", type: 'good' },
      { text: "That some people pay to watch better players.", type: 'toxic' },
      { text: "That repetition is part of any real attempt.", type: 'neutral' }
    ]
  },
  {
    id: 71,
    tier: 2,
    message: "Your ball is currently the comic relief character that accidentally becomes the hero later.",
    answers: [
      { text: "Comic relief still finishes the story strong.", type: 'good' },
      { text: "You sound like an NPC with zero useful lines.", type: 'toxic' },
      { text: "Character roles change as the attempts roll.", type: 'neutral' }
    ]
  },
  {
    id: 72,
    tier: 2,
    message: "Would Malenia's second phase be easier or harder than reading these donations while playing?",
    answers: [
      { text: "Malenia is tough, but timing stays consistent.", type: 'good' },
      { text: "Malenia has better mechanics than your chat.", type: 'toxic' },
      { text: "Both require steady hands and zero blinking.", type: 'neutral' }
    ]
  },
  {
    id: 73,
    tier: 2,
    message: "Honest question. Do you ever watch your own old runs and cringe or do you feel proud?",
    answers: [
      { text: "Proud of the climb and steady progress made.", type: 'good' },
      { text: "I cringe harder reading your donation text.", type: 'toxic' },
      { text: "Old clips just show how the routing changed.", type: 'neutral' }
    ]
  },
  {
    id: 74,
    tier: 2,
    message: "If a tech billionaire offered you a million dollars to never play this specific game again would you take it?",
    answers: [
      { text: "Keep the cash, I finish what I started here.", type: 'good' },
      { text: "I would take it just to ban you from stream.", type: 'toxic' },
      { text: "Money is fine, but the run remains unsolved.", type: 'neutral' }
    ]
  },
  {
    id: 75,
    tier: 2,
    message: "That jump looked like it was directed by someone who only watched the official trailer.",
    answers: [
      { text: "Trailers cut corners, the full clear is next.", type: 'good' },
      { text: "Direct yourself to the unsubscribe button now.", type: 'toxic' },
      { text: "Visuals look messy, but the inputs were okay.", type: 'neutral' }
    ]
  },
  {
    id: 76,
    tier: 2,
    message: "PewDiePie would have already started an entirely new series by now. Is this loyalty or stubbornness?",
    answers: [
      { text: "Dedication looks like stubbornness to tourists.", type: 'good' },
      { text: "You would quit before the title screen loaded.", type: 'toxic' },
      { text: "Labels matter less than another clean attempt.", type: 'neutral' }
    ]
  },
  {
    id: 77,
    tier: 2,
    message: "Life tip. What is the smallest change that actually improved your runs over a longer period?",
    answers: [
      { text: "Taking calm breaths between tough sections.", type: 'good' },
      { text: "Muting viewers who give unsolicited advice.", type: 'toxic' },
      { text: "Adjusting camera angles before every drop.", type: 'neutral' }
    ]
  },
  {
    id: 78,
    tier: 2,
    message: "Your ball just took a hit like it owed the entire course a significant amount of money.",
    answers: [
      { text: "Absorbed the hit and resetting for the leap.", type: 'good' },
      { text: "Still owes less than your student loan debt.", type: 'toxic' },
      { text: "Heavy hit recorded, trajectory resets flat.", type: 'neutral' }
    ]
  },
  {
    id: 79,
    tier: 2,
    message: "If this run was a Netflix series would it get cancelled after the first season?",
    answers: [
      { text: "It gets renewed for the clean season finale.", type: 'good' },
      { text: "Chat gets cancelled first for awful reviews.", type: 'toxic' },
      { text: "Season one keeps airing until credits roll.", type: 'neutral' }
    ]
  },
  {
    id: 80,
    tier: 2,
    message: "Do you think famous streamers ever get tired of being expected to entertain every single second?",
    answers: [
      { text: "Real progress takes quiet focus over noise.", type: 'good' },
      { text: "They get tired of reading takes like yours.", type: 'toxic' },
      { text: "Pacing shifts between silence and gameplay.", type: 'neutral' }
    ]
  },
  {
    id: 81,
    tier: 2,
    message: "That recovery had the same odds as a random street performer actually becoming famous later.",
    answers: [
      { text: "Low odds mean nothing if you keep executing.", type: 'good' },
      { text: "Better odds than your jokes landing in chat.", type: 'toxic' },
      { text: "Unusual angle, but the bounce still counted.", type: 'neutral' }
    ]
  },
  {
    id: 82,
    tier: 2,
    message: "Would you rather have the chaotic energy of IShowSpeed or the long-term longevity of PewDiePie?",
    answers: [
      { text: "Calm longevity builds consistency every run.", type: 'good' },
      { text: "Neither, I just want you to stop typing here.", type: 'toxic' },
      { text: "Different styles suit different stream goals.", type: 'neutral' }
    ]
  },
  {
    id: 83,
    tier: 2,
    message: "If the ball could send one message back to you what do you honestly think it would say?",
    answers: [
      { text: "Trust the momentum and jump with confidence.", type: 'good' },
      { text: "Please stop letting chat talk during my run.", type: 'toxic' },
      { text: "Check the alignment and reset the next drop.", type: 'neutral' }
    ]
  },
  {
    id: 84,
    tier: 2,
    message: "Real world parallel. This run feels like trying to have a deep conversation in a very noisy restaurant.",
    answers: [
      { text: "Tune out the background and hear the rhythm.", type: 'good' },
      { text: "You are the loudest complaining kid in here.", type: 'toxic' },
      { text: "Room is loud, but the table remains steady.", type: 'neutral' }
    ]
  },
  {
    id: 85,
    tier: 2,
    message: "Your ball is currently giving final boss of a low-budget game energy.",
    answers: [
      { text: "Budget does not matter when the skill shows.", type: 'good' },
      { text: "Your wallet is giving broke spectator energy.", type: 'toxic' },
      { text: "Visual assets are low, hitboxes remain real.", type: 'neutral' }
    ]
  },
  {
    id: 86,
    tier: 2,
    message: "What is one habit you notice in streamers who have lasted more than five years that seems healthy?",
    answers: [
      { text: "Protecting personal focus and pacing tries.", type: 'good' },
      { text: "Ignoring dollar tips that beg for attention.", type: 'toxic' },
      { text: "Setting regular hours and stopping on time.", type: 'neutral' }
    ]
  },
  {
    id: 87,
    tier: 2,
    message: "That miss felt like the exact moment the protagonist realizes the mentor was wrong about something important.",
    answers: [
      { text: "Then we forge our own clean path on the gap.", type: 'good' },
      { text: "The mentor told you to log off two hours ago.", type: 'toxic' },
      { text: "The route was wrong, so the angle shifts now.", type: 'neutral' }
    ]
  },
  {
    id: 88,
    tier: 2,
    message: "If GTA radio was playing during this run which station would match the current mood?",
    answers: [
      { text: "Smooth jazz, keeping pulse calm and steady.", type: 'good' },
      { text: "Static noise, matching your brain activity.", type: 'toxic' },
      { text: "Talk radio playing quietly in the distance.", type: 'neutral' }
    ]
  },
  {
    id: 89,
    tier: 2,
    message: "Honest check. How often do you pretend a run does not bother you when it actually does?",
    answers: [
      { text: "Frustration fades fast when you reset focus.", type: 'good' },
      { text: "Less than you pretend people like your vibe.", type: 'toxic' },
      { text: "Feelings rise briefly, then inputs normalize.", type: 'neutral' }
    ]
  },
  {
    id: 90,
    tier: 2,
    message: "A reality TV show producer would turn this single difficult jump into a twenty-minute episode with multiple plot twists.",
    answers: [
      { text: "Clean execution does not need dramatic edits.", type: 'good' },
      { text: "He would pay you five bucks to close stream.", type: 'toxic' },
      { text: "Production value cannot replace clean timing.", type: 'neutral' }
    ]
  },
  {
    id: 91,
    tier: 2,
    message: "If this ball was an NPC in Elden Ring it would sit under a tree and say something quietly depressing.",
    answers: [
      { text: "Even quiet NPCs give wisdom to those who ask.", type: 'good' },
      { text: "You would be a basic mob defeated in one hit.", type: 'toxic' },
      { text: "Dialogue loops twice before the quest starts.", type: 'neutral' }
    ]
  },
  {
    id: 92,
    tier: 2,
    message: "What is the most useful thing that repeated failure has actually taught you?",
    answers: [
      { text: "To spot the small errors before they cascade.", type: 'good' },
      { text: "That some chatters never learn when to hush.", type: 'toxic' },
      { text: "Mechanical breakdown helps refine each input.", type: 'neutral' }
    ]
  },
  {
    id: 93,
    tier: 2,
    message: "Your ball just died like it completely forgot the controller was plugged in.",
    answers: [
      { text: "Misread the gap, adjusting my grip right now.", type: 'good' },
      { text: "You forgot to engage your brain before typing.", type: 'toxic' },
      { text: "Input delay registered, respawning at center.", type: 'neutral' }
    ]
  },
  {
    id: 94,
    tier: 2,
    message: "Would you rather be known for one perfect run or for a hundred honest attempts?",
    answers: [
      { text: "A hundred attempts proves genuine resilience.", type: 'good' },
      { text: "I prefer being known for muting toxic donors.", type: 'toxic' },
      { text: "Both metrics describe the exact same outcome.", type: 'neutral' }
    ]
  },
  {
    id: 95,
    tier: 2,
    message: "IShowSpeed would have already opened a second monitor just to argue with chat in real time.",
    answers: [
      { text: "One screen is enough when focus stays locked.", type: 'good' },
      { text: "Arguing with you would lower my IQ instantly.", type: 'toxic' },
      { text: "Extra monitors only add unnecessary clutter.", type: 'neutral' }
    ]
  },
  {
    id: 96,
    tier: 2,
    message: "That attempt had the pacing of a song that never quite reaches the expected drop.",
    answers: [
      { text: "The build up is steady, the drop lands soon.", type: 'good' },
      { text: "Your commentary sounds like a broken record.", type: 'toxic' },
      { text: "Tempo stayed flat without any dramatic shift.", type: 'neutral' }
    ]
  },
  {
    id: 97,
    tier: 2,
    message: "If you could send one sentence of advice to every new speedrunner what would it be?",
    answers: [
      { text: "Embrace the repetition and study every loss.", type: 'good' },
      { text: "Close chat instantly so you avoid bad takes.", type: 'toxic' },
      { text: "Record every split cleanly after every run.", type: 'neutral' }
    ]
  },
  {
    id: 98,
    tier: 2,
    message: "Your ball is currently the character that exists only to make the actual hero look better by comparison.",
    answers: [
      { text: "Supporting roles pave the road to greatness.", type: 'good' },
      { text: "You exist solely to lower stream average IQ.", type: 'toxic' },
      { text: "Side roles still receive steady screen time.", type: 'neutral' }
    ]
  },
  {
    id: 99,
    tier: 2,
    message: "PewDiePie's old outro music would have started playing over that death by pure accident.",
    answers: [
      { text: "Outro music just means the next intro begins.", type: 'good' },
      { text: "Old outro tracks sound much better than you.", type: 'toxic' },
      { text: "Audio cues mark the standard stage reset now.", type: 'neutral' }
    ]
  },
  {
    id: 100,
    tier: 2,
    message: "Real life parallel. This feels exactly like trying to parallel park while a group of people watches and comments.",
    answers: [
      { text: "Ignore the crowd and check your side mirrors.", type: 'good' },
      { text: "Most spectators here do not even drive a car.", type: 'toxic' },
      { text: "Parking takes patience when space is limited.", type: 'neutral' }
    ]
  },
  {
    id: 101,
    tier: 2,
    message: "If the course was a FromSoftware boss what would its official name be after that last phase?",
    answers: [
      { text: "The Patient Trial, waiting to be conquered.", type: 'good' },
      { text: "The Donation Screen, destroyer of good runs.", type: 'toxic' },
      { text: "Guardian of the Platform, second encounter.", type: 'neutral' }
    ]
  },
  {
    id: 102,
    tier: 2,
    message: "Would you take a deal where every clean run earned you one full day without reading any donations?",
    answers: [
      { text: "The silence of mastery is its own reward here.", type: 'good' },
      { text: "I would take that deal just to mute you today.", type: 'toxic' },
      { text: "One quiet day sounds like normal practice time.", type: 'neutral' }
    ]
  },
  {
    id: 103,
    tier: 2,
    message: "That jump looked like it was approved by a committee that had never actually played the game.",
    answers: [
      { text: "Committees debate, but the runner executes.", type: 'good' },
      { text: "Your review was approved by zero braincells.", type: 'toxic' },
      { text: "Platform layout follows standard parameters.", type: 'neutral' }
    ]
  },
  {
    id: 104,
    tier: 2,
    message: "What is one quiet truth about this kind of grinding that most casual viewers probably miss?",
    answers: [
      { text: "Breakthroughs happen when nobody is clipping.", type: 'good' },
      { text: "Reading pointless questions drains my energy.", type: 'toxic' },
      { text: "Muscle memory develops during the quiet reps.", type: 'neutral' }
    ]
  },
  {
    id: 105,
    tier: 2,
    message: "IShowSpeed would have already challenged the obstacles themselves to a boxing match.",
    answers: [
      { text: "Study the obstacle instead of yelling at it.", type: 'good' },
      { text: "He would fight your logic and win round one.", type: 'toxic' },
      { text: "Fighting game assets changes zero mechanics.", type: 'neutral' }
    ]
  },
  {
    id: 106,
    tier: 2,
    message: "That attempt felt like the part in a story where the hero loses their primary weapon and has to improvise.",
    answers: [
      { text: "Improvising under pressure sharpens reflexes.", type: 'good' },
      { text: "You lost your common sense before logging on.", type: 'toxic' },
      { text: "Alternative routes demand different momentum.", type: 'neutral' }
    ]
  },
  {
    id: 107,
    tier: 2,
    message: "If the ball could vote on whether to keep going or stop what do you think the vote would be?",
    answers: [
      { text: "It votes to push forward and take the summit.", type: 'good' },
      { text: "It votes to mute your chat before next frame.", type: 'toxic' },
      { text: "Digital objects do not participate in voting.", type: 'neutral' }
    ]
  },
  {
    id: 108,
    tier: 2,
    message: "Real world thought. Is public failure more useful or more damaging than private failure?",
    answers: [
      { text: "Public failure builds accountability and grit.", type: 'good' },
      { text: "Watching you fail in chat is pure comedy gold.", type: 'toxic' },
      { text: "Visible mistakes generate faster data points.", type: 'neutral' }
    ]
  },
  {
    id: 109,
    tier: 2,
    message: "Your ball is currently written by someone who only knows how to write tragedy.",
    answers: [
      { text: "Tragedy sets the stage for a cleaner finish.", type: 'good' },
      { text: "Your comments read like absolute illiteracy.", type: 'toxic' },
      { text: "The narrative arc resets whenever runs fail.", type: 'neutral' }
    ]
  },
  {
    id: 110,
    tier: 2,
    message: "An arcade developer would put two buttons on screen. One says end the run and the other says one more try.",
    answers: [
      { text: "Smashing retry button until the record falls.", type: 'good' },
      { text: "Adding a third button to delete your message.", type: 'toxic' },
      { text: "The retry button remains the only active pick.", type: 'neutral' }
    ]
  },
  {
    id: 111,
    tier: 2,
    message: "If Gwyn offered to link your fire right now would you accept or keep struggling?",
    answers: [
      { text: "Keep struggling until I light my own bonfire.", type: 'good' },
      { text: "I would toss your comment straight into ash.", type: 'toxic' },
      { text: "Linking the flame ends the current run early.", type: 'neutral' }
    ]
  },
  {
    id: 112,
    tier: 2,
    message: "What is the most unexpected skill that this kind of grinding has given you in ordinary life?",
    answers: [
      { text: "Remaining calm while strange chaos unfolds.", type: 'good' },
      { text: "Spotting foolish takes from a mile distance.", type: 'toxic' },
      { text: "Recognizing patterns inside simple routines.", type: 'neutral' }
    ]
  },
  {
    id: 113,
    tier: 2,
    message: "That death had the timing of a joke that lands three full seconds too late.",
    answers: [
      { text: "Bad timing fades, clean rhythm arrives next.", type: 'good' },
      { text: "Still funnier than anything you typed today.", type: 'toxic' },
      { text: "Delayed impacts disrupt normal rhythm cycles.", type: 'neutral' }
    ]
  },
  {
    id: 114,
    tier: 2,
    message: "PewDiePie would have already started talking about the weather just to change the subject.",
    answers: [
      { text: "No need to hide the slip, we reset and climb.", type: 'good' },
      { text: "Even cloudy weather forecasts beat your text.", type: 'toxic' },
      { text: "Changing topics shifts viewer attention away.", type: 'neutral' }
    ]
  },
  {
    id: 115,
    tier: 2,
    message: "Would you rather have one viewer who actually understands the grind or a thousand who only want chaos?",
    answers: [
      { text: "One real viewer who respects the honest work.", type: 'good' },
      { text: "Zero viewers is better than keeping you here.", type: 'toxic' },
      { text: "Audience makeup shapes the whole chat dynamic.", type: 'neutral' }
    ]
  },
  {
    id: 116,
    tier: 2,
    message: "Your ball just took a loss like it was already late for something more important than the run.",
    answers: [
      { text: "Nothing matters more than the upcoming clear.", type: 'good' },
      { text: "Late for what, watching you waste your funds?", type: 'toxic' },
      { text: "Collision momentum triggered an instant drop.", type: 'neutral' }
    ]
  },
  {
    id: 117,
    tier: 2,
    message: "If this was a loading tip in a Souls game it would simply say the ball is not the problem.",
    answers: [
      { text: "The hands and the timing control everything.", type: 'good' },
      { text: "The tip would advise you to log offline now.", type: 'toxic' },
      { text: "Game mechanics function as coded every time.", type: 'neutral' }
    ]
  },
  {
    id: 118,
    tier: 2,
    message: "Honest question. How much of this is still about the record and how much is just not knowing what else to do with the time?",
    answers: [
      { text: "The record is the goal, every minute counts.", type: 'good' },
      { text: "What else would I do, read your tragic life?", type: 'toxic' },
      { text: "Habit and competition both drive the session.", type: 'neutral' }
    ]
  },
  {
    id: 119,
    tier: 2,
    message: "IShowSpeed would have already blamed the chair, the desk, and the basic laws of physics.",
    answers: [
      { text: "No excuses needed, only sharper adjustments.", type: 'good' },
      { text: "I blame your router for sending that message.", type: 'toxic' },
      { text: "Physics engine operates on identical values.", type: 'neutral' }
    ]
  },
  {
    id: 120,
    tier: 2,
    message: "That recovery looked like a character who was written out of the story and then brought back by fan demand.",
    answers: [
      { text: "Survival keeps the plot moving forward clean.", type: 'good' },
      { text: "Nobody in this chat demanded your return here.", type: 'toxic' },
      { text: "Unlikely trajectories still register legally.", type: 'neutral' }
    ]
  },
  {
    id: 121,
    tier: 2,
    message: "What is one thing you hope you never lose no matter how many times this exact situation repeats?",
    answers: [
      { text: "The quiet hunger to solve the problem clean.", type: 'good' },
      { text: "The reflex to ban annoying people right away.", type: 'toxic' },
      { text: "The baseline patience required for grinding.", type: 'neutral' }
    ]
  },
  {
    id: 122,
    tier: 2,
    message: "Your ball is currently giving tutorial boss that somehow still defeats people energy.",
    answers: [
      { text: "Every boss teaches lessons before it falls.", type: 'good' },
      { text: "You look like someone who failed tutorials.", type: 'toxic' },
      { text: "Basic encounters still demand steady inputs.", type: 'neutral' }
    ]
  },
  {
    id: 123,
    tier: 2,
    message: "If someone made a documentary about the most patient speedrunner on the internet would you apply for it?",
    answers: [
      { text: "Patience is sharpened right here on the line.", type: 'good' },
      { text: "Dealing with your comments proves I qualify.", type: 'toxic' },
      { text: "Patience belongs inside the practice session.", type: 'neutral' }
    ]
  },
  {
    id: 124,
    tier: 2,
    message: "That miss felt like the universe briefly forgetting that you were in the middle of trying.",
    answers: [
      { text: "The universe notices when you keep grinding.", type: 'good' },
      { text: "The universe wishes you forgot your password.", type: 'toxic' },
      { text: "Momentum dropped suddenly at the ledge edge.", type: 'neutral' }
    ]
  },
  {
    id: 125,
    tier: 2,
    message: "Would you rather have the audience size of a PewDiePie video or the quiet of a completely private practice session?",
    answers: [
      { text: "Quiet practice allows deep mental immersion.", type: 'good' },
      { text: "Private sessions mean never seeing you again.", type: 'toxic' },
      { text: "Both settings create unique playing pressures.", type: 'neutral' }
    ]
  },
  {
    id: 126,
    tier: 2,
    message: "If the ball could leave a short note for the next attempt what do you think it would write?",
    answers: [
      { text: "Hit the ramp cleanly and trust the momentum.", type: 'good' },
      { text: "Tell that annoying chatter to close the tab.", type: 'toxic' },
      { text: "Offset left by two pixels on the next bounce.", type: 'neutral' }
    ]
  },
  {
    id: 127,
    tier: 2,
    message: "Real life parallel. This is what attempting to meditate in a crowded noisy room actually feels like.",
    answers: [
      { text: "Deep focus exists regardless of surroundings.", type: 'good' },
      { text: "You are the loud mosquito buzzing in my ear.", type: 'toxic' },
      { text: "External noise raises difficulty of the task.", type: 'neutral' }
    ]
  },
  {
    id: 128,
    tier: 2,
    message: "Your ball just took a fall like it was auditioning for a stunt role and significantly overdid the performance.",
    answers: [
      { text: "Dramatic falls make the final clear sweeter.", type: 'good' },
      { text: "You overdid the act of trying to seem smart.", type: 'toxic' },
      { text: "Excessive velocity created an awkward drop.", type: 'neutral' }
    ]
  },
  {
    id: 129,
    tier: 2,
    message: "If Gwyn's final words were somehow about this specific run what would they be?",
    answers: [
      { text: "Stand back up and conquer your own kingdom.", type: 'good' },
      { text: "Log off this stream and go touch some grass.", type: 'toxic' },
      { text: "The cycle repeats until the challenge ends.", type: 'neutral' }
    ]
  },
  {
    id: 130,
    tier: 2,
    message: "What is the practical difference between stubbornness and dedication when the failures keep arriving?",
    answers: [
      { text: "Dedication keeps learning from every misstep.", type: 'good' },
      { text: "Dedication plays, stubbornness whines in chat.", type: 'toxic' },
      { text: "Both look identical until a clean run lands.", type: 'neutral' }
    ]
  },
  {
    id: 131,
    tier: 2,
    message: "IShowSpeed would have already started a public petition to nerf the specific obstacles.",
    answers: [
      { text: "Better to adapt our skill than beg for nerfs.", type: 'good' },
      { text: "I am launching a petition to ban you forever.", type: 'toxic' },
      { text: "Obstacle physics remain completely unchanged.", type: 'neutral' }
    ]
  },
  {
    id: 132,
    tier: 2,
    message: "That attempt had the narrative coherence of a dream that disappears the moment you wake up.",
    answers: [
      { text: "Now we wake up and execute the proper route.", type: 'good' },
      { text: "Your take vanished the second you hit enter.", type: 'toxic' },
      { text: "Chaotic runs leave very little useful data.", type: 'neutral' }
    ]
  },
  {
    id: 133,
    tier: 2,
    message: "Would you rather be remembered for one legendary clear or for the simple fact of never quitting the grind?",
    answers: [
      { text: "Never quitting shows the real character here.", type: 'good' },
      { text: "I want to be remembered for clowning you out.", type: 'toxic' },
      { text: "One makes clips, the other builds true skill.", type: 'neutral' }
    ]
  },
  {
    id: 134,
    tier: 2,
    message: "Your ball is currently the character that receives a full tragic backstory in episode seven.",
    answers: [
      { text: "Tragic heroes rebound before the season ends.", type: 'good' },
      { text: "Your backstory is sitting alone in chat today.", type: 'toxic' },
      { text: "Character depth expands before the final run.", type: 'neutral' }
    ]
  },
  {
    id: 135,
    tier: 2,
    message: "If PewDiePie narrated the internal monologue during that exact death what would he say?",
    answers: [
      { text: "Stay composed, the floor is lava, jump again.", type: 'good' },
      { text: "Big mistake, but chat is still way dumber now.", type: 'toxic' },
      { text: "Minor timing error, reset to standard split.", type: 'neutral' }
    ]
  },
  {
    id: 136,
    tier: 2,
    message: "Real advice. How do you protect your overall mood when a session starts going clearly sideways?",
    answers: [
      { text: "Step back, breathe deep, and reset your mind.", type: 'good' },
      { text: "Mute the clowns who take pixels so seriously.", type: 'toxic' },
      { text: "Sessions fluctuate, steady inputs win overall.", type: 'neutral' }
    ]
  }  ,
  {
    id: 238,
    tier: 2,
    message: "Analysis shows your micro-taps have five milliseconds of jitter. Hardware or human error?",
    answers: [
      { text: "Human factor, sharpening my input consistency now.", type: 'good' },
      { text: "Your brain has 500 milliseconds of cognitive jitter.", type: 'toxic' },
      { text: "Mechanical switch debounce time accounts for variance.", type: 'neutral' }
    ]
  },
  {
    id: 239,
    tier: 2,
    message: "If the room hits thirty-five degrees the game slows down twelve percent. How do you adapt?",
    answers: [
      { text: "I recalculate the takeoff arcs for the delayed velocity.", type: 'good' },
      { text: "I adapt by sweating pure disrespect toward your message.", type: 'toxic' },
      { text: "Adjusting button press timing backward by two frames.", type: 'neutral' }
    ]
  },
  {
    id: 240,
    tier: 2,
    message: "Speedrun leaderboard admins rejected a run yesterday for audio desync. Are your tracks synced?",
    answers: [
      { text: "Zero delay audio monitoring running on discrete line.", type: 'good' },
      { text: "The only thing desynced here is your self-awareness.", type: 'toxic' },
      { text: "Audio buffer is clocked at 48000Hz PCM standard.", type: 'neutral' }
    ]
  },
  {
    id: 241,
    tier: 2,
    message: "Would you switch from gamepad to fight stick if it gave you frame-perfect jump consistency?",
    answers: [
      { text: "Whatever input method delivers peak execution is welcome.", type: 'good' },
      { text: "I would switch to a baseball bat to smash your PC.", type: 'toxic' },
      { text: "Fight stick microswitches offer 1mm shorter actuation.", type: 'neutral' }
    ]
  },
  {
    id: 242,
    tier: 2,
    message: "Your sanity gauge is sitting at forty percent. What happens if it hits zero on stream?",
    answers: [
      { text: "We breathe and rebuild sanity with positive answers.", type: 'good' },
      { text: "If it hits zero I unleash pure chaos on this room.", type: 'toxic' },
      { text: "Zero sanity triggers an immediate streamer breakdown game over.", type: 'neutral' }
    ]
  },
  {
    id: 243,
    tier: 2,
    message: "Why do so many runners reset on Sector 1 instead of finishing the run for practice?",
    answers: [
      { text: "Marathons finish runs, but world record attempts demand gold splits.", type: 'good' },
      { text: "Because unlike you, runners value their actual time.", type: 'toxic' },
      { text: "Sub-optimal sector 1 pace makes sub 1:10 mathematically impossible.", type: 'neutral' }
    ]
  },
  {
    id: 247,
    tier: 2,
    message: "Your casing fans sound like a jet engine preparing for takeoff. Are the thermal pads fried?",
    answers: [
      { text: "Airflow is steady as long as the cat stays off the mesh.", type: 'good' },
      { text: "The fans are loud to drown out your whining.", type: 'toxic' },
      { text: "GPU core temperature is stabilized at 68 degrees Celsius.", type: 'neutral' }
    ]
  },
  {
    id: 248,
    tier: 2,
    message: "Would you rather have a run with perfect RNG but terrible commentary or great commentary and chokes?",
    answers: [
      { text: "Gameplay comes first on world record night, talk later.", type: 'good' },
      { text: "I would rather have neither and stream in total silence.", type: 'toxic' },
      { text: "Speedrun archives prioritize gameplay verification integrity.", type: 'neutral' }
    ]
  },
  {
    id: 249,
    tier: 2,
    message: "How much of your speedrun success is muscle memory versus conscious active reading?",
    answers: [
      { text: "Eighty percent muscle memory, twenty percent adaptive reading.", type: 'good' },
      { text: "One hundred percent pure genius that you cannot comprehend.", type: 'toxic' },
      { text: "Reflex arcs bypass cognitive delay through spinal pathways.", type: 'neutral' }
    ]
  },
  {
    id: 250,
    tier: 2,
    message: "If a viewer offers to pay your electric bill for a month will you stream in a cat costume?",
    answers: [
      { text: "For free electricity and happy chat, absolutely.", type: 'good' },
      { text: "Pay your own rent before offering to pay my bills.", type: 'toxic' },
      { text: "Electricity consumption is 1.5 dollars per minute baseline.", type: 'neutral' }
    ]
  },
  {
    id: 251,
    tier: 2,
    message: "Why did you choose Ball Climb over other platformers like Super Mario 64 or Portal?",
    answers: [
      { text: "The pure 2D momentum physics are unmatched in responsiveness.", type: 'good' },
      { text: "Because I wanted a game difficult enough to filter you out.", type: 'toxic' },
      { text: "Deterministic physics engines allow tighter routing execution.", type: 'neutral' }
    ]
  },
  {
    id: 253,
    tier: 2,
    message: "What is your target time for the Sector 2 split? Are you ahead of the delta?",
    answers: [
      { text: "Target is 24.2 seconds and we are currently 0.4 ahead.", type: 'good' },
      { text: "Target is making you look foolish, which is achieved.", type: 'toxic' },
      { text: "Delta indicator in the monitor HUD shows green split.", type: 'neutral' }
    ]
  },
  {
    id: 254,
    tier: 2,
    message: "Do you listen to game audio through studio monitors or in-ear monitors for precision?",
    answers: [
      { text: "Desk studio monitors give accurate positional audio cues.", type: 'good' },
      { text: "I listen through speakers so the neighbors hear me win.", type: 'toxic' },
      { text: "Latency over wired desk monitors is less than 2 milliseconds.", type: 'neutral' }
    ]
  },
  {
    id: 255,
    tier: 2,
    message: "If the cat knocks your monitor flat during a gold split what is the immediate recovery protocol?",
    answers: [
      { text: "Keep calm, lift the monitor upright, sit back down in the chair.", type: 'good' },
      { text: "Lift monitor, finish the split, send cat to adoption center.", type: 'toxic' },
      { text: "The run stays frozen until that screen is upright again.", type: 'neutral' }
    ]
  },
  {
    id: 256,
    tier: 2,
    message: "Why do speedrunners drink ice water during heated attempts instead of room temp?",
    answers: [
      { text: "Cold water triggers the mammalian dive reflex to drop heart rate.", type: 'good' },
      { text: "Because ice water is as cold as my tolerance for chat.", type: 'toxic' },
      { text: "Thermoregulation prevents core temperature from accelerating fatigue.", type: 'neutral' }
    ]
  },
  {
    id: 258,
    tier: 2,
    message: "If you had a sponsor banner on screen would you put it over the chat or over the game?",
    answers: [
      { text: "Never over the gameplay, viewer visibility is paramount.", type: 'good' },
      { text: "I would put the sponsor banner directly over your comments.", type: 'toxic' },
      { text: "Secondary monitor feed maintains dedicated broadcast space.", type: 'neutral' }
    ]
  },
  {
    id: 259,
    tier: 2,
    message: "What is your response to critics who say speedrunning games is a waste of human potential?",
    answers: [
      { text: "Mastering any discipline to its absolute limit is art.", type: 'good' },
      { text: "My response is: show me your world record or be quiet.", type: 'toxic' },
      { text: "High execution gaming trains neuroplasticity and rapid decision making.", type: 'neutral' }
    ]
  },
  {
    id: 261,
    tier: 2,
    message: "Did you remap the jump button to bumper or are you using the standard face button?",
    answers: [
      { text: "Face button with thumb roll gives the fastest micro-taps.", type: 'good' },
      { text: "I remapped the jump button to your forehead.", type: 'toxic' },
      { text: "Button travel on A/Cross is 1.2mm on standard controllers.", type: 'neutral' }
    ]
  },
  {
    id: 262,
    tier: 2,
    message: "What is the most devastating choke you have ever witnessed in speedrun history?",
    answers: [
      { text: "Choking on the final star in Mario 64 after a WR pace run.", type: 'good' },
      { text: "The most devastating choke was your parents raising you.", type: 'toxic' },
      { text: "Last-frame damage on final boss transitions is historically common.", type: 'neutral' }
    ]
  },
  {
    id: 263,
    tier: 2,
    message: "If the window starts rattling from thunder do you close it immediately or risk the run?",
    answers: [
      { text: "Safety first, close the window before rain reaches the plugs.", type: 'good' },
      { text: "I let the thunder roar, it matches my inner fury.", type: 'toxic' },
      { text: "Puddle accumulation reaches the multiplug in roughly 15 seconds.", type: 'neutral' }
    ]
  },
  {
    id: 264,
    tier: 2,
    message: "How many frames do you save by doing a coyote hop off the crumbling bridge?",
    answers: [
      { text: "Four frames of air time that bypass the collision deceleration.", type: 'good' },
      { text: "I save enough frames to edit out your silly donation.", type: 'toxic' },
      { text: "Coyote time provides a 6-frame window after leaving the edge.", type: 'neutral' }
    ]
  },
  {
    id: 265,
    tier: 2,
    message: "Do you think streaming with a face cam improves your viewer retention during long grinds?",
    answers: [
      { text: "Direct eye contact and genuine reactions build real community.", type: 'good' },
      { text: "My handsome face is too powerful for your screen to handle.", type: 'toxic' },
      { text: "Face cams increase viewer engagement metrics by roughly 35%.", type: 'neutral' }
    ]
  },
  {
    id: 266,
    tier: 2,
    message: "What separates a top ten speedrunner from the undisputed world champion?",
    answers: [
      { text: "Mental resilience when everything goes wrong on Sector 4.", type: 'good' },
      { text: "Unmatched talent, which I have and you clearly lack.", type: 'toxic' },
      { text: "Error recovery micro-optimizations and split-second rerouting.", type: 'neutral' }
    ]
  },
  {
    id: 267,
    tier: 2,
    message: "If your mouse or keyboard gets disconnected mid-run do you have backup cords ready?",
    answers: [
      { text: "Backup cords organized neatly right beside the mousepad.", type: 'good' },
      { text: "I do not need backups, my hands are wired into the machine.", type: 'toxic' },
      { text: "A dead keyboard just halves your TTS reply time, the run survives.", type: 'neutral' }
    ]
  },
  {
    id: 268,
    tier: 2,
    message: "How do you keep your chat moderators from going insane during ten hour resets?",
    answers: [
      { text: "Treat them like royalty with VIP badges and gratitude.", type: 'good' },
      { text: "My mods are fueled by the same hatred for trolls that I have.", type: 'toxic' },
      { text: "Mod rotation shifts prevent moderator fatigue during marathons.", type: 'neutral' }
    ]
  },
  {
    id: 269,
    tier: 2,
    message: "Your total donation display shows two hundred dollars raised today. Where does the cash go?",
    answers: [
      { text: "Straight into upgrading stream hardware and electric bills.", type: 'good' },
      { text: "Going toward buying a giant billboard that roasts you.", type: 'toxic' },
      { text: "Funds are allocated to electricity deposit and server fees.", type: 'neutral' }
    ]
  },
  {
    id: 270,
    tier: 2,
    message: "Last Tier 2 question: If you hit a personal best will you do a victory lap around the bed?",
    answers: [
      { text: "Two victory laps and high-fives for the cat.", type: 'good' },
      { text: "I will do a victory lap while typing a ban command for you.", type: 'toxic' },
      { text: "Celebrations are saved for after the run verification is signed.", type: 'neutral' }
    ]
  }

];

const TIER_3_DONATION_QUESTIONS = [
  {
    id: 137,
    tier: 3,
    message: "A high-stakes tournament organizer would make a challenge testing if you can survive ten difficult jumps in a row.",
    answers: [
      { text: "Staying calm and letting my gameplay speak.", type: 'good' },
      { text: "He would cut your embarrassing face in edit.", type: 'toxic' },
      { text: "Ten jumps in a row takes consistent rhythm.", type: 'neutral' }
    ]
  },
  {
    id: 138,
    tier: 3,
    message: "That jump looked like it was calculated by someone who had only studied the theory and never the practice.",
    answers: [
      { text: "Building the muscle memory one jump away.", type: 'good' },
      { text: "Go calculate yourself a real social life.", type: 'toxic' },
      { text: "The angle was fine but the landing was off.", type: 'neutral' }
    ]
  },
  {
    id: 139,
    tier: 3,
    message: "If the course itself could speak do you think it would encourage you or mock the current attempts?",
    answers: [
      { text: "It teaches patience with every new try.", type: 'good' },
      { text: "It would tell you to shut up and leave.", type: 'toxic' },
      { text: "It is just geometry waiting on inputs.", type: 'neutral' }
    ]
  },
  {
    id: 140,
    tier: 3,
    message: "Your ball just failed with the same energy as a New Year's resolution that is already dead in February.",
    answers: [
      { text: "Every reset brings sharper muscle focus.", type: 'good' },
      { text: "Your whole year has been dead on arrival.", type: 'toxic' },
      { text: "Just another restart in a long practice.", type: 'neutral' }
    ]
  },
  {
    id: 141,
    tier: 3,
    message: "Would you take a deal where IShowSpeed is required to sit in complete silence for the entire next attempt?",
    answers: [
      { text: "Quiet focus always brings cleaner lines.", type: 'good' },
      { text: "I would pay good money to mute you both.", type: 'toxic' },
      { text: "Silence or chat noise changes very little.", type: 'neutral' }
    ]
  },
  {
    id: 142,
    tier: 3,
    message: "If this was the final episode of a long series what would the closing slide actually say?",
    answers: [
      { text: "Progress was earned through pure patience.", type: 'good' },
      { text: "Unsubscribe and find a hobby that matters.", type: 'toxic' },
      { text: "The session ends whenever the counter stops.", type: 'neutral' }
    ]
  },
  {
    id: 143,
    tier: 3,
    message: "What is one quiet truth about this grind that most people watching from the outside probably miss?",
    answers: [
      { text: "Patience and small habits build the run.", type: 'good' },
      { text: "You wasted hours just watching me fail.", type: 'toxic' },
      { text: "Most attempts look identical from outside.", type: 'neutral' }
    ]
  },
  {
    id: 144,
    tier: 3,
    message: "That death felt like the universe briefly deciding to change the rules without any announcement.",
    answers: [
      { text: "Adapting to the bounce is what matters.", type: 'good' },
      { text: "Blame physics because your brain crashed.", type: 'toxic' },
      { text: "Random physics happen during every run.", type: 'neutral' }
    ]
  },
  {
    id: 145,
    tier: 3,
    message: "If you could only keep one single thing from all of these accumulated hours what would it be?",
    answers: [
      { text: "The steady focus when under pressure.", type: 'good' },
      { text: "The refund button for dealing with you.", type: 'toxic' },
      { text: "The muscle memory built on each attempt.", type: 'neutral' }
    ]
  },
  {
    id: 146,
    tier: 3,
    message: "Your ball is currently the character that the writers keep around only because the fans complain when it is gone.",
    answers: [
      { text: "Staying in the game until we clear it.", type: 'good' },
      { text: "You are the filler episode nobody wanted.", type: 'toxic' },
      { text: "The character stays until the run ends.", type: 'neutral' }
    ]
  },
  {
    id: 147,
    tier: 3,
    message: "Would you rather receive honest criticism from one experienced player or endless encouragement from a large casual audience?",
    answers: [
      { text: "Honest feedback keeps the timing sharp.", type: 'good' },
      { text: "Neither of them helps with your spam.", type: 'toxic' },
      { text: "Feedback is fine but execution matters.", type: 'neutral' }
    ]
  },
  {
    id: 148,
    tier: 3,
    message: "That last section looked like it was designed by someone who wanted the player to learn patience the hard way.",
    answers: [
      { text: "Hard lessons always make clean victories.", type: 'good' },
      { text: "Go cry to the developer about difficulty.", type: 'toxic' },
      { text: "The timing window is simply very narrow.", type: 'neutral' }
    ]
  },
  {
    id: 149,
    tier: 3,
    message: "If a famous YouTuber offered to collab on a video about this exact struggle would you accept?",
    answers: [
      { text: "Staying focused on clearing the route.", type: 'good' },
      { text: "I do not need your favorite clout beggar.", type: 'toxic' },
      { text: "Collabs do not change the required jump.", type: 'neutral' }
    ]
  },
  {
    id: 150,
    tier: 3,
    message: "Your ball just moved like it had read every motivational quote on the internet and still did not believe any of them.",
    answers: [
      { text: "Belief comes naturally after good practice.", type: 'good' },
      { text: "Motivational quotes cannot save your IQ.", type: 'toxic' },
      { text: "Action matters more than reading quotes.", type: 'neutral' }
    ]
  },
  {
    id: 151,
    tier: 3,
    message: "What is the most common mistake you see new players make when they start taking a section this seriously?",
    answers: [
      { text: "Rushing the inputs instead of finding pace.", type: 'good' },
      { text: "Assuming that their useless opinions matter.", type: 'toxic' },
      { text: "Changing too many input variables in panic.", type: 'neutral' }
    ]
  },
  {
    id: 152,
    tier: 3,
    message: "That recovery had the same energy as a character who was supposed to stay dead for the rest of the season.",
    answers: [
      { text: "Finding rhythm when the run looks lost.", type: 'good' },
      { text: "Too bad your chat messages keep returning.", type: 'toxic' },
      { text: "Sometimes the physics keep the run alive.", type: 'neutral' }
    ]
  },
  {
    id: 153,
    tier: 3,
    message: "If you had to describe the current mental state as a weather report what would the forecast be?",
    answers: [
      { text: "Clear skies and locked in on execution.", type: 'good' },
      { text: "Heavy salt raining directly onto chat.", type: 'toxic' },
      { text: "Partly cloudy with steady inputs ahead.", type: 'neutral' }
    ]
  },
  {
    id: 154,
    tier: 3,
    message: "Would you rather have a perfect practice environment with no audience or a live audience that actually understands the difficulty?",
    answers: [
      { text: "Quiet practice lets the technique grow.", type: 'good' },
      { text: "I just want an audience with brain cells.", type: 'toxic' },
      { text: "Practice works with or without viewers.", type: 'neutral' }
    ]
  },
  {
    id: 155,
    tier: 3,
    message: "Your ball just failed like it was following a map that had been drawn from memory several years ago.",
    answers: [
      { text: "Refining the line until the route is clear.", type: 'good' },
      { text: "Your memory must be completely wiped out.", type: 'toxic' },
      { text: "The route was close but needed adjustment.", type: 'neutral' }
    ]
  },
  {
    id: 156,
    tier: 3,
    message: "What is one thing you would tell a version of yourself from six months ago about this grind?",
    answers: [
      { text: "Trust the slow progress and stay steady.", type: 'good' },
      { text: "Turn off the stream and mute the chat.", type: 'toxic' },
      { text: "The grind takes longer than anticipated.", type: 'neutral' }
    ]
  },
  {
    id: 157,
    tier: 3,
    message: "That jump had the confidence of a presentation that was rehearsed once at three in the morning.",
    answers: [
      { text: "Execution gets cleaner on every pass.", type: 'good' },
      { text: "Still higher effort than your comments.", type: 'toxic' },
      { text: "The timing was tested and missed early.", type: 'neutral' }
    ]
  },
  {
    id: 158,
    tier: 3,
    message: "If a Soulsborne message on the floor simply said you can do it would that help or feel insulting?",
    answers: [
      { text: "Any quiet reminder keeps the focus sharp.", type: 'good' },
      { text: "Floor messages are smarter than you are.", type: 'toxic' },
      { text: "Floor text changes nothing about the jump.", type: 'neutral' }
    ]
  },
  {
    id: 159,
    tier: 3,
    message: "Your ball is giving the energy of a side quest that the player keeps forgetting to finish.",
    answers: [
      { text: "Main quest or side quest, we grind both.", type: 'good' },
      { text: "You are the NPC that never gets visited.", type: 'toxic' },
      { text: "Every section requires the same patience.", type: 'neutral' }
    ]
  },
  {
    id: 160,
    tier: 3,
    message: "Would you rather receive one detailed technical breakdown of a fail or fifty short encouraging messages?",
    answers: [
      { text: "Clear technical data builds the groove.", type: 'good' },
      { text: "Fifty less notifications from you today.", type: 'toxic' },
      { text: "Accurate feedback is what matters most.", type: 'neutral' }
    ]
  },
  {
    id: 161,
    tier: 3,
    message: "That death looked like the exact point where the protagonist in a movie decides the plan has to change.",
    answers: [
      { text: "Adapting the timing and staying focused.", type: 'good' },
      { text: "Movie stars get paid, you just watch me.", type: 'toxic' },
      { text: "The approach changed after that mistake.", type: 'neutral' }
    ]
  },
  {
    id: 162,
    tier: 3,
    message: "If you could remove one external factor from these sessions what would it be?",
    answers: [
      { text: "Keeping distractions down keeps lines pure.", type: 'good' },
      { text: "Your obnoxious donations every two minutes.", type: 'toxic' },
      { text: "External factors fade when focus settles.", type: 'neutral' }
    ]
  },
  {
    id: 163,
    tier: 3,
    message: "Your ball just moved like it had been given a motivational speech by someone who has never played the game.",
    answers: [
      { text: "Internal drive is what clears each jump.", type: 'good' },
      { text: "Backseat advice with zero game knowledge.", type: 'toxic' },
      { text: "Speeches do not adjust the stick inputs.", type: 'neutral' }
    ]
  },
  {
    id: 164,
    tier: 3,
    message: "What is the smallest sign that tells you an attempt is actually better than the previous ones?",
    answers: [
      { text: "Inputs feel smoother and without tension.", type: 'good' },
      { text: "Chat stays quiet for ten seconds straight.", type: 'toxic' },
      { text: "The landing window opens up much wider.", type: 'neutral' }
    ]
  },
  {
    id: 165,
    tier: 3,
    message: "That recovery had the same odds as successfully parallel parking on the first try in a new city.",
    answers: [
      { text: "Confidence and instincts paid off there.", type: 'good' },
      { text: "You cannot even park a small grocery cart.", type: 'toxic' },
      { text: "A lucky bounce that kept the run going.", type: 'neutral' }
    ]
  },
  {
    id: 166,
    tier: 3,
    message: "If a famous streamer publicly said they respected the persistence would that change anything?",
    answers: [
      { text: "Respect is great but practice clears runs.", type: 'good' },
      { text: "I might care about them, never about you.", type: 'toxic' },
      { text: "Praise changes nothing about the mechanics.", type: 'neutral' }
    ]
  },
  {
    id: 167,
    tier: 3,
    message: "Your ball is currently the tutorial character that the player is supposed to outgrow quickly.",
    answers: [
      { text: "Building the mastery step by clean step.", type: 'good' },
      { text: "You failed the tutorial of common sense.", type: 'toxic' },
      { text: "Every veteran starts on the basics first.", type: 'neutral' }
    ]
  },
  {
    id: 168,
    tier: 3,
    message: "Would you rather know the exact frame window for every jump or keep discovering them through repetition?",
    answers: [
      { text: "The discovery builds real muscle memory.", type: 'good' },
      { text: "Knowing frames will not fix your hands.", type: 'toxic' },
      { text: "Repetition reveals the window over time.", type: 'neutral' }
    ]
  },
  {
    id: 169,
    tier: 3,
    message: "That miss felt like the universe testing whether you would still start the next attempt.",
    answers: [
      { text: "Always ready to reset and push forward.", type: 'good' },
      { text: "The universe is testing my patience here.", type: 'toxic' },
      { text: "Another try begins without any hesitation.", type: 'neutral' }
    ]
  },
  {
    id: 170,
    tier: 3,
    message: "What is one thing you have stopped caring about that used to bother you during these sessions?",
    answers: [
      { text: "Letting go of misses and holding rhythm.", type: 'good' },
      { text: "Reading opinions from bronze rank clowns.", type: 'toxic' },
      { text: "Ignoring viewer counts during heavy grind.", type: 'neutral' }
    ]
  },
  {
    id: 171,
    tier: 3,
    message: "Your ball just failed like it was reading the instructions for a completely different game.",
    answers: [
      { text: "Adapting the approach on the very next run.", type: 'good' },
      { text: "You must be playing with a broken screen.", type: 'toxic' },
      { text: "The inputs did not match the jump timing.", type: 'neutral' }
    ]
  },
  {
    id: 172,
    tier: 3,
    message: "If you had to give the current run a movie genre what would it be?",
    answers: [
      { text: "A triumph story written attempt by attempt.", type: 'good' },
      { text: "A comedy starring your irrelevant comments.", type: 'toxic' },
      { text: "A documentary about grinding the same jump.", type: 'neutral' }
    ]
  },
  {
    id: 173,
    tier: 3,
    message: "That last attempt had the emotional arc of a song that fades out instead of ending properly.",
    answers: [
      { text: "We finish the rhythm on the next pass.", type: 'good' },
      { text: "Your playlist is probably just as tragic.", type: 'toxic' },
      { text: "The run drifted away before the climax.", type: 'neutral' }
    ]
  },
  {
    id: 174,
    tier: 3,
    message: "Would you rather have a coach who is extremely strict or one who is endlessly patient?",
    answers: [
      { text: "Patience and discipline work best together.", type: 'good' },
      { text: "A coach that tells you to log off today.", type: 'toxic' },
      { text: "Discipline matters more than coaching style.", type: 'neutral' }
    ]
  },
  {
    id: 175,
    tier: 3,
    message: "Your ball is giving the energy of a character who was only added because the marketing team requested it.",
    answers: [
      { text: "Focusing on performance over stream hype.", type: 'good' },
      { text: "Nobody bought tickets to hear you complain.", type: 'toxic' },
      { text: "The character still has a run to finish.", type: 'neutral' }
    ]
  },
  {
    id: 176,
    tier: 3,
    message: "What is the most accurate way to describe the feeling right after a long session of near-misses?",
    answers: [
      { text: "Hungry for the clean run and fully dialed.", type: 'good' },
      { text: "Eager to ban half of you from the chat.", type: 'toxic' },
      { text: "Tired muscles but steady mental clarity.", type: 'neutral' }
    ]
  },
  {
    id: 177,
    tier: 3,
    message: "That jump looked like it was performed by someone who had memorized the wrong version of the route.",
    answers: [
      { text: "Correcting the line with steady practice.", type: 'good' },
      { text: "You have memorized zero things in life.", type: 'toxic' },
      { text: "The muscle memory drifted slightly off.", type: 'neutral' }
    ]
  },
  {
    id: 178,
    tier: 3,
    message: "If a YouTuber known for long-form analysis made a video about this exact grind would you watch it?",
    answers: [
      { text: "Reviewing the footage always brings polish.", type: 'good' },
      { text: "They would roast your donation message.", type: 'toxic' },
      { text: "Analysis is interesting but play matters.", type: 'neutral' }
    ]
  },
  {
    id: 179,
    tier: 3,
    message: "Your ball just moved like it was late for an appointment that it never actually wanted to attend.",
    answers: [
      { text: "Patience brings the ball right into place.", type: 'good' },
      { text: "Be late to my stream next time instead.", type: 'toxic' },
      { text: "Rushing the approach caused the stumble.", type: 'neutral' }
    ]
  },
  {
    id: 180,
    tier: 3,
    message: "What is one boundary you have learned to set during these sessions that you did not used to have?",
    answers: [
      { text: "Protecting the zone from noisy distractions.", type: 'good' },
      { text: "Muting backseat gamers the second they talk.", type: 'toxic' },
      { text: "Ending the session before exhaustion hits.", type: 'neutral' }
    ]
  },
  {
    id: 181,
    tier: 3,
    message: "That death had the same energy as a group project where everyone else disappeared before the deadline.",
    answers: [
      { text: "Carrying the run across the line alone.", type: 'good' },
      { text: "You are the slacker who vanished early.", type: 'toxic' },
      { text: "Solo practice means owning each mistake.", type: 'neutral' }
    ]
  },
  {
    id: 182,
    tier: 3,
    message: "Would you rather know that a clean run is possible today or keep the uncertainty and just attempt it?",
    answers: [
      { text: "Uncertainty makes the victory feel earned.", type: 'good' },
      { text: "I know for certain you need to touch grass.", type: 'toxic' },
      { text: "Knowing the outcome takes away the thrill.", type: 'neutral' }
    ]
  },
  {
    id: 183,
    tier: 3,
    message: "Your ball is currently the character that gets a redemption arc only in the director's cut.",
    answers: [
      { text: "The redemption happens on this very screen.", type: 'good' },
      { text: "Your redemption arc is permanently canceled.", type: 'toxic' },
      { text: "Cut scenes do not matter until we land it.", type: 'neutral' }
    ]
  },
  {
    id: 184,
    tier: 3,
    message: "If you could add one rule to the way donations work during serious attempts what would it be?",
    answers: [
      { text: "Muting all alerts during difficult jumps.", type: 'good' },
      { text: "Taxing stupid questions five extra bucks.", type: 'toxic' },
      { text: "Queuing donations until the run concludes.", type: 'neutral' }
    ]
  },
  {
    id: 185,
    tier: 3,
    message: "That attempt felt like the universe briefly putting the difficulty on a higher setting without notice.",
    answers: [
      { text: "Higher challenges make the victory sweeter.", type: 'good' },
      { text: "Difficulty is high, your skill is lowest.", type: 'toxic' },
      { text: "The timing window felt narrower this try.", type: 'neutral' }
    ]
  },
  {
    id: 186,
    tier: 3,
    message: "What is the most honest way to describe your relationship with this particular section right now?",
    answers: [
      { text: "A respectful duel that is almost solved.", type: 'good' },
      { text: "Better than your nonexistent dating life.", type: 'toxic' },
      { text: "A technical problem waiting on execution.", type: 'neutral' }
    ]
  },
  {
    id: 187,
    tier: 3,
    message: "Your ball just failed like it had been given the correct instructions in the wrong language.",
    answers: [
      { text: "Turning good practice into clean inputs.", type: 'good' },
      { text: "Do I need to explain this with crayons?", type: 'toxic' },
      { text: "The visual cue was misread on that jump.", type: 'neutral' }
    ]
  },
  {
    id: 188,
    tier: 3,
    message: "Would you rather have a short session that ends cleanly or a long session that contains one good attempt?",
    answers: [
      { text: "Ending cleanly keeps the mindset sharp.", type: 'good' },
      { text: "I just want a session without your spam.", type: 'toxic' },
      { text: "Both sessions yield useful attempt data.", type: 'neutral' }
    ]
  },
  {
    id: 189,
    tier: 3,
    message: "That jump had the visual confidence of a trailer and the practical success rate of an early beta.",
    answers: [
      { text: "Refining the beta into a gold standard.", type: 'good' },
      { text: "You have been in early access forever.", type: 'toxic' },
      { text: "The setup looked right before the slip.", type: 'neutral' }
    ]
  },
  {
    id: 190,
    tier: 3,
    message: "If a streamer you respect said they had the same exact problem with this section would that help?",
    answers: [
      { text: "Shared challenges prove the grind is real.", type: 'good' },
      { text: "They struggle with it, you just struggle.", type: 'toxic' },
      { text: "Knowing the difficulty does not change it.", type: 'neutral' }
    ]
  },
  {
    id: 191,
    tier: 3,
    message: "Your ball is giving the energy of a download that has been stuck at ninety-nine percent for too long.",
    answers: [
      { text: "The final one percent is almost locked.", type: 'good' },
      { text: "Your Wi-Fi speed matches your brain power.", type: 'toxic' },
      { text: "Progress sits right near the finish line.", type: 'neutral' }
    ]
  },
  {
    id: 192,
    tier: 3,
    message: "What is one thing you wish the average viewer understood about the difference between a good attempt and a successful one?",
    answers: [
      { text: "Good attempts build the future victory.", type: 'good' },
      { text: "Casual viewers could never spot nuance.", type: 'toxic' },
      { text: "Execution quality matters more than luck.", type: 'neutral' }
    ]
  },
  {
    id: 193,
    tier: 3,
    message: "That death looked like the moment a character realizes the map they have been following is outdated.",
    answers: [
      { text: "Mapping out the route with fresh focus.", type: 'good' },
      { text: "Buy a GPS because your brain is lost.", type: 'toxic' },
      { text: "The path required a slightly new angle.", type: 'neutral' }
    ]
  },
  {
    id: 194,
    tier: 3,
    message: "Would you rather receive criticism that is accurate but harsh or encouragement that is kind but vague?",
    answers: [
      { text: "Accurate notes sharpen the muscle memory.", type: 'good' },
      { text: "Harsh truth for you, mute button ready.", type: 'toxic' },
      { text: "Precision counts for more than politeness.", type: 'neutral' }
    ]
  },
  {
    id: 195,
    tier: 3,
    message: "Your ball just moved like it was carrying a much heavier weight than the game actually assigned.",
    answers: [
      { text: "Dropping tension brings back the speed.", type: 'good' },
      { text: "Carrying this entire stream on my back.", type: 'toxic' },
      { text: "Extra momentum made the turn feel heavy.", type: 'neutral' }
    ]
  },
  {
    id: 196,
    tier: 3,
    message: "If you could only improve one single aspect of these sessions starting tomorrow what would you choose?",
    answers: [
      { text: "Recovering pure focus after every slip.", type: 'good' },
      { text: "A button that deletes your commentary.", type: 'toxic' },
      { text: "Moving cleanly through each hard section.", type: 'neutral' }
    ]
  },
  {
    id: 197,
    tier: 3,
    message: "That attempt had the structure of a sentence that was interrupted before it could reach the period.",
    answers: [
      { text: "We finish the thought on this next run.", type: 'good' },
      { text: "Your sentence should have ended at hello.", type: 'toxic' },
      { text: "The run was cut short by early timing.", type: 'neutral' }
    ]
  },
  {
    id: 198,
    tier: 3,
    message: "Your ball is currently the loading screen tip that players eventually learn to ignore.",
    answers: [
      { text: "Fundamentals stay valuable on every try.", type: 'good' },
      { text: "People learned to ignore you years ago.", type: 'toxic' },
      { text: "Basic mechanics always matter in the end.", type: 'neutral' }
    ]
  },
  {
    id: 199,
    tier: 3,
    message: "What is the most realistic expectation you currently have for the next serious session?",
    answers: [
      { text: "Locking down the rhythm on tight turns.", type: 'good' },
      { text: "Getting fewer jokes from backseat clowns.", type: 'toxic' },
      { text: "Slightly tighter consistency on each jump.", type: 'neutral' }
    ]
  },
  {
    id: 200,
    tier: 3,
    message: "That miss felt like the game briefly deciding to teach a lesson that had already been learned.",
    answers: [
      { text: "Practicing until the timing feels natural.", type: 'good' },
      { text: "Clearly you have never learned a lesson.", type: 'toxic' },
      { text: "Repetition helps reinforce the right timing.", type: 'neutral' }
    ]
  },
  {
    id: 201,
    tier: 3,
    message: "Would you rather have a perfect recording of a clean run or the quiet satisfaction of knowing you can reproduce it?",
    answers: [
      { text: "Repeatable skill beats any single clip.", type: 'good' },
      { text: "I would rather record you logging out.", type: 'toxic' },
      { text: "Repeatability matters far more than clips.", type: 'neutral' }
    ]
  },
  {
    id: 202,
    tier: 3,
    message: "Your ball just failed like it had been given a deadline that was never realistic to begin with.",
    answers: [
      { text: "Patience and steady pacing win the run.", type: 'good' },
      { text: "Your deadline to get funny has passed.", type: 'toxic' },
      { text: "Rushing against the clock ruins inputs.", type: 'neutral' }
    ]
  },
  {
    id: 203,
    tier: 3,
    message: "If you had to summarize the entire current relationship with this game in one honest sentence what would it be?",
    answers: [
      { text: "Challenging every day and deeply rewarding.", type: 'good' },
      { text: "Still much more entertaining than chat.", type: 'toxic' },
      { text: "A steady test of patience and technique.", type: 'neutral' }
    ]
  }  ,
  {
    id: 271,
    tier: 3,
    message: "VIP DONOR SPEAKS: A tech venture fund is watching your broadcast right now. What is your pitch?",
    answers: [
      { text: "Peak performance under pressure, dedicated work ethic every day.", type: 'good' },
      { text: "My pitch is: wire the money and get out of my chat.", type: 'toxic' },
      { text: "Demonstrated audience retention and high execution skill ceiling.", type: 'neutral' }
    ]
  },
  {
    id: 272,
    tier: 3,
    message: "VIP DONOR SPEAKS: If you could sacrifice one second of input delay for one extra life would you take it?",
    answers: [
      { text: "Never sacrifice input precision; low latency is the foundation.", type: 'good' },
      { text: "I would sacrifice you to a volcano for zero latency.", type: 'toxic' },
      { text: "Input delay exceeding 50ms makes micro-hops impossible.", type: 'neutral' }
    ]
  },
  {
    id: 273,
    tier: 3,
    message: "VIP DONOR SPEAKS: History only remembers the runners with the number one spot. Does second place exist?",
    answers: [
      { text: "Second place pushes the champion to reach higher frontiers.", type: 'good' },
      { text: "Second place is first loser, and you are not even on the board.", type: 'toxic' },
      { text: "Top three runners consistently share routing discoveries.", type: 'neutral' }
    ]
  },
  {
    id: 274,
    tier: 3,
    message: "VIP DONOR SPEAKS: Is speedrunning an escape from reality or the purest confrontation of limits?",
    answers: [
      { text: "It is the purest confrontation: self-mastery against the clock.", type: 'good' },
      { text: "It is an escape from having to talk to people like you.", type: 'toxic' },
      { text: "It provides clear feedback loops absent in ambiguous real world tasks.", type: 'neutral' }
    ]
  },
  {
    id: 276,
    tier: 3,
    message: "VIP DONOR SPEAKS: If this run claims the world record will you retire on top or defend the throne?",
    answers: [
      { text: "A true champion defends the throne against all contenders.", type: 'good' },
      { text: "I will retire for five minutes just to celebrate your defeat.", type: 'toxic' },
      { text: "Retirement decisions depend on whether the route has unoptimized frames.", type: 'neutral' }
    ]
  },
  {
    id: 277,
    tier: 3,
    message: "VIP DONOR SPEAKS: What is the emotional cost of resetting nine hundred times on the same obstacle?",
    answers: [
      { text: "Every reset burns away hesitation and builds immortal focus.", type: 'good' },
      { text: "Zero cost to me, infinite psychic damage to the haters.", type: 'toxic' },
      { text: "Dopamine resets normalize failure into standard data iteration.", type: 'neutral' }
    ]
  },
  {
    id: 278,
    tier: 3,
    message: "VIP DONOR SPEAKS: If an AI was programmed to play Ball Climb perfectly would you challenge it to a match?",
    answers: [
      { text: "Human spirit and creative adaptation will always challenge algorithms.", type: 'good' },
      { text: "I would beat the AI and unplug its power cord just like my mouse.", type: 'toxic' },
      { text: "TAS tool-assisted runs establish the theoretical frame limit.", type: 'neutral' }
    ]
  },
  {
    id: 280,
    tier: 3,
    message: "VIP DONOR SPEAKS: Is the cat on the computer case a deliberate handicap or an act of God?",
    answers: [
      { text: "The cat is my spiritual trainer testing my patience.", type: 'good' },
      { text: "The cat is smarter than your entire ancestry combined.", type: 'toxic' },
      { text: "Five boops resets the casing interaction sequence cleanly.", type: 'neutral' }
    ]
  },
  {
    id: 281,
    tier: 3,
    message: "VIP DONOR SPEAKS: What will you tell the moderators when the chat inevitably explodes into chaos?",
    answers: [
      { text: "Let the joy flow, celebrate the victory with everyone.", type: 'good' },
      { text: "Tell them to ban every single person who doubted the splits.", type: 'toxic' },
      { text: "Enable slow mode to maintain server stability during peak traffic.", type: 'neutral' }
    ]
  },
  {
    id: 282,
    tier: 3,
    message: "VIP DONOR SPEAKS: If you miss the world record by two frames will you smash the desk or laugh?",
    answers: [
      { text: "I will smile because two frames proves the goal is right there.", type: 'good' },
      { text: "I will smash the desk and blame you personally.", type: 'toxic' },
      { text: "Two frames is 33 milliseconds, easily reclaimed on sector 2.", type: 'neutral' }
    ]
  },
  {
    id: 283,
    tier: 3,
    message: "VIP DONOR SPEAKS: Do you respect the runner who held the previous world record before today?",
    answers: [
      { text: "Immensely; their route paved the way for this run.", type: 'good' },
      { text: "I respect no one who stands between me and the top.", type: 'toxic' },
      { text: "Their sector 3 skip innovation saved 1.4 seconds across the board.", type: 'neutral' }
    ]
  },
  {
    id: 285,
    tier: 3,
    message: "VIP DONOR SPEAKS: What is your message to the kids watching your stream who want to be speedrunners?",
    answers: [
      { text: "Never let failure stop you; practice with patience and heart.", type: 'good' },
      { text: "Message to kids: stay in school so you do not donate like this guy.", type: 'toxic' },
      { text: "Focus on fundamentals and input discipline before advanced skips.", type: 'neutral' }
    ]
  },
  {
    id: 286,
    tier: 3,
    message: "VIP DONOR SPEAKS: If a Hollywood studio offered to buy your speedrun story would you let them cast an actor?",
    answers: [
      { text: "Only if the actor learns how to do frame-perfect micro-taps.", type: 'good' },
      { text: "I would play myself, no actor is handsome enough.", type: 'toxic' },
      { text: "Documentaries capture the raw grind better than scripted films.", type: 'neutral' }
    ]
  },
  {
    id: 287,
    tier: 3,
    message: "VIP DONOR SPEAKS: The thunderstorm outside is intensifying. Are you afraid of the power cutting out?",
    answers: [
      { text: "If the power dies we restart and do it even faster next time.", type: 'good' },
      { text: "The only thing cutting out is my patience for your voice.", type: 'toxic' },
      { text: "Keeping the window closed isolates the surge protection line.", type: 'neutral' }
    ]
  },
  {
    id: 289,
    tier: 3,
    message: "VIP DONOR SPEAKS: How do you stay humble when thousands of viewers worship your inputs in chat?",
    answers: [
      { text: "I stay humble because one missed jump reminds me I am human.", type: 'good' },
      { text: "I do not stay humble, I embrace my godhood completely.", type: 'toxic' },
      { text: "High leaderboard variance keeps any runner grounded in reality.", type: 'neutral' }
    ]
  },
  {
    id: 291,
    tier: 3,
    message: "VIP DONOR SPEAKS: Your focus is locked at maximum. Can you feel the room disappearing around you?",
    answers: [
      { text: "Pure tunnel vision: only the red ball and the next jump.", type: 'good' },
      { text: "The room is gone, but unfortunately your text is still here.", type: 'toxic' },
      { text: "Hyperfocus suppresses peripheral visual and auditory stimuli.", type: 'neutral' }
    ]
  },
  {
    id: 293,
    tier: 3,
    message: "VIP DONOR SPEAKS: What is the single most important lesson speedrunning has taught you about existence?",
    answers: [
      { text: "Failure is not the opposite of success; it is the path to it.", type: 'good' },
      { text: "Lesson is: the world is full of annoying donors with microphones.", type: 'toxic' },
      { text: "Incremental optimization compounds into exponential performance gains.", type: 'neutral' }
    ]
  },
  {
    id: 294,
    tier: 3,
    message: "VIP DONOR SPEAKS: The chat is calling you the GOAT. Do you accept the title or reject the glaze?",
    answers: [
      { text: "I accept the love and share it back with the community.", type: 'good' },
      { text: "I accept the glaze, now pour more syrup on the pancakes.", type: 'toxic' },
      { text: "GOAT titles are determined by longevity and competitive record margins.", type: 'neutral' }
    ]
  },
  {
    id: 295,
    tier: 3,
    message: "VIP DONOR SPEAKS: What will you eat for your celebratory meal when the verification is official?",
    answers: [
      { text: "A massive bowl of ramen and a good night of restful sleep.", type: 'good' },
      { text: "I will eat the tears of every single doubter in this stream.", type: 'toxic' },
      { text: "High protein meal aids muscular recovery after prolonged sessions.", type: 'neutral' }
    ]
  },
  {
    id: 296,
    tier: 3,
    message: "VIP DONOR SPEAKS: Would you compete in an in-person esports arena with ten thousand live screaming fans?",
    answers: [
      { text: "The energy of a live arena would only elevate my performance.", type: 'good' },
      { text: "I would compete and make sure you are banned from buying tickets.", type: 'toxic' },
      { text: "Acoustic isolation headsets are mandatory in live esports venues.", type: 'neutral' }
    ]
  },
  {
    id: 297,
    tier: 3,
    message: "VIP DONOR SPEAKS: If you could talk to yourself when you started this grind what would you say?",
    answers: [
      { text: "Trust the process, every single death screen is building your mastery.", type: 'good' },
      { text: "I would say: turn off donation TTS before you lose your mind.", type: 'toxic' },
      { text: "Invest in an ergonomic chair and proper wrist support early.", type: 'neutral' }
    ]
  },
  {
    id: 298,
    tier: 3,
    message: "VIP DONOR SPEAKS: The leaderboard server updates in three minutes. Are your splits synced?",
    answers: [
      { text: "Synced, verified, and locked in with server timestamps.", type: 'good' },
      { text: "Synced and ready to wipe your favorite runner off the podium.", type: 'toxic' },
      { text: "WebSocket telemetry uploads split intervals directly to the database.", type: 'neutral' }
    ]
  },
  {
    id: 299,
    tier: 3,
    message: "VIP DONOR SPEAKS: Do you think video games can be as culturally significant as classical music or cinema?",
    answers: [
      { text: "Interactive art engages human agency in ways cinema never could.", type: 'good' },
      { text: "Yes, and your comments are as culturally significant as trash cans.", type: 'toxic' },
      { text: "Interactive media combines music, visual design, and cognitive challenge.", type: 'neutral' }
    ]
  },
  {
    id: 300,
    tier: 3,
    message: "VIP DONOR SPEAKS: Look at the scoreboard. One more clean jump sequence seals the victory. Feel that?",
    answers: [
      { text: "I feel calm, focused, and ready to bring it across the line.", type: 'good' },
      { text: "I feel like gloating in your face for the next three hours.", type: 'toxic' },
      { text: "Heart rate monitor reads 132 BPM, within optimal clutch range.", type: 'neutral' }
    ]
  },
  {
    id: 302,
    tier: 3,
    message: "VIP DONOR SPEAKS: If you fail this jump right here, will you look chat in the eye and apologize?",
    answers: [
      { text: "Never apologize for giving one hundred percent on the line.", type: 'good' },
      { text: "I will look chat in the eye and tell you all to get lost.", type: 'toxic' },
      { text: "Accountability is demonstrated through immediate analytical reset.", type: 'neutral' }
    ]
  }

];

const BALL_CLIMB_DONATION_QUESTIONS = [
  {
    id: 304,
    tier: 1,
    trigger: 'overcharge',
    message: "Bro held Spacebar for three business days just to bonk his head on the platform directly above him.",
    answers: [
      { text: "It is called testing the ceiling physics, chat.", type: 'good' },
      { text: "Hold your breath for three business days and see what happens.", type: 'toxic' },
      { text: "Overcharging the launch angle caused an early vertical collision.", type: 'neutral' }
    ]
  },
  {
    id: 305,
    tier: 1,
    trigger: 'fall',
    message: "Watching you fall 200 meters past four Save Areas just to land back at 0m is better than Netflix.",
    answers: [
      { text: "Glad I could provide free Midnight Arc entertainment.", type: 'good' },
      { text: "Cancel your Netflix and your internet while you are at it.", type: 'toxic' },
      { text: "Skipping the restore prompt preserves a life at the cost of altitude.", type: 'neutral' }
    ]
  },
  {
    id: 306,
    tier: 1,
    trigger: 'bank',
    message: "Why did you bank a 40-point pot at Sector 1? Are you saving up to buy a single grain of rice?",
    answers: [
      { text: "A banked point and a free heart keep the run alive.", type: 'good' },
      { text: "I am saving up to buy you a better personality.", type: 'toxic' },
      { text: "Banking secures unbanked pot and restores one lost life.", type: 'neutral' }
    ]
  },
  {
    id: 307,
    tier: 1,
    trigger: 'climb',
    message: "My grandma aims her shopping cart better than you aim that dotted line in Ball Climb.",
    answers: [
      { text: "Tell grandma she is welcome to sub in for Sector 2.", type: 'good' },
      { text: "Your grandma probably carries you in every game you play.", type: 'toxic' },
      { text: "Trajectory preview shows initial launch arc before wall bounce.", type: 'neutral' }
    ]
  },
  {
    id: 308,
    tier: 1,
    trigger: 'doubledown',
    message: "You doubled down at Sector Clear and fell off the very next platform in 1.4 seconds. Respect the greed.",
    answers: [
      { text: "Live by the Double Down, fall by the Double Down.", type: 'good' },
      { text: "At least I have the spine to double down, unlike your wallet.", type: 'toxic' },
      { text: "Double Down adds 1.0x Flow multiplier while keeping the pot at risk.", type: 'neutral' }
    ]
  },
  {
    id: 309,
    tier: 1,
    trigger: 'overcharge',
    message: "The ball literally has a glowing aiming guide and you STILL missed a platform the size of a parking lot.",
    answers: [
      { text: "The parking lot was clearly iced over, chat.", type: 'good' },
      { text: "Your brain has a glowing guide and you still typed that.", type: 'toxic' },
      { text: "Charge duration determines velocity independently of aim angle.", type: 'neutral' }
    ]
  },
  {
    id: 310,
    tier: 1,
    trigger: 'flowReset',
    message: "Every time your Flow resets to 1.0x a tiny violin plays in my head. How is your ego holding up?",
    answers: [
      { text: "My ego is fine, we build the Flow right back up.", type: 'good' },
      { text: "Play that violin somewhere else before I mute you.", type: 'toxic' },
      { text: "Flow multiplier resets when a fall or miss breaks the climb streak.", type: 'neutral' }
    ]
  },
  {
    id: 311,
    tier: 1,
    trigger: 'climb',
    message: "Imagine getting humbled by a glowing red marble in a dark shaft at three in the morning.",
    answers: [
      { text: "The Midnight Arc shaft humbles everyone eventually.", type: 'good' },
      { text: "Imagine paying three dollars to watch me play a marble game.", type: 'toxic' },
      { text: "Gravity and restitution physics demand precise arc control.", type: 'neutral' }
    ]
  },
  {
    id: 312,
    tier: 1,
    trigger: 'wallBounce',
    message: "Did you just try to bounce off the side wall like it is Trickshot Simulator and plunge straight into the void?",
    answers: [
      { text: "Calculated bank shot, just miscalculated the gravity part.", type: 'good' },
      { text: "Plunge yourself into a job application.", type: 'toxic' },
      { text: "Wall rebounds invert horizontal velocity while conserving momentum.", type: 'neutral' }
    ]
  },
  {
    id: 313,
    tier: 1,
    trigger: 'lifeLost',
    message: "Chat says if you lose all five hearts in Ball Climb before reaching 500m you owe everyone pizza.",
    answers: [
      { text: "Challenge accepted, watch me climb past 500m.", type: 'good' },
      { text: "You owe yourself a salad and a reality check.", type: 'toxic' },
      { text: "Five lives allow four checkpoint restorations before Game Over.", type: 'neutral' }
    ]
  },
  {
    id: 314,
    tier: 2,
    trigger: 'boss',
    message: "The Phantom boss literally has two attacks and you still jumped directly into its spikes like a magnet.",
    answers: [
      { text: "I was trying to hug The Phantom for moral support.", type: 'good' },
      { text: "You are a magnet for bad takes in chat.", type: 'toxic' },
      { text: "Boss arena hazards deal one life of damage on contact.", type: 'neutral' }
    ]
  },
  {
    id: 315,
    tier: 2,
    trigger: 'boss',
    message: "How does it feel knowing a digital cat boss asks harder questions than your college professors?",
    answers: [
      { text: "Honestly the cat boss grades much fairer.", type: 'good' },
      { text: "Still smarter than whatever school rejected you.", type: 'toxic' },
      { text: "The Cat Boss Q&A phase pauses combat until answered.", type: 'neutral' }
    ]
  },
  {
    id: 316,
    tier: 2,
    trigger: 'wind',
    message: "You hit the wind zone and flew sideways like a plastic bag in a hurricane. Was that part of the route?",
    answers: [
      { text: "Do you ever feel like a plastic bag? Because I sure did.", type: 'good' },
      { text: "Only thing blowing harder than that wind is your chat.", type: 'toxic' },
      { text: "Wind zones apply lateral acceleration every 250 meters.", type: 'neutral' }
    ]
  },
  {
    id: 317,
    tier: 2,
    trigger: 'fall',
    message: "I blinked for two seconds and your altitude went from 640m to 12m. Did you discover fast travel?",
    answers: [
      { text: "Fast travel unlocked, one-way ticket to the bottom.", type: 'good' },
      { text: "Keep your eyes closed for the rest of the stream too.", type: 'toxic' },
      { text: "Declining a checkpoint save lets gravity carry the ball down.", type: 'neutral' }
    ]
  },
  {
    id: 318,
    tier: 2,
    trigger: 'bank',
    message: "Your unbanked pot is bigger than your actual score. Are you allergic to pressing A at Sector Clear?",
    answers: [
      { text: "Scared money does not climb the Midnight Arc.", type: 'good' },
      { text: "I am allergic to backseat gamers with two-dollar tips.", type: 'toxic' },
      { text: "High unbanked pots increase potential reward but remain vulnerable.", type: 'neutral' }
    ]
  },
  {
    id: 319,
    tier: 2,
    trigger: 'overcharge',
    message: "That tiny tap jump barely cleared three pixels. Did your finger slip or are you playing on 1 HP irl?",
    answers: [
      { text: "Micro-spacing at its finest, totally intentional.", type: 'good' },
      { text: "My finger slipped less than your parents' standards.", type: 'toxic' },
      { text: "Short charge inputs produce low-arc precision hops.", type: 'neutral' }
    ]
  },
  {
    id: 320,
    tier: 2,
    trigger: 'highFlow',
    message: "Why is the ball glowing brighter than your future every time your Flow hits 3.0x?",
    answers: [
      { text: "Because 3.0x Flow IS my future, baby.", type: 'good' },
      { text: "Dimmer than your future is mathematically impossible.", type: 'toxic' },
      { text: "Higher Flow tiers amplify trail luminescence and pot scaling.", type: 'neutral' }
    ]
  },
  {
    id: 321,
    tier: 2,
    trigger: 'playLock',
    message: "You locked movement with E to play Ball Climb, then immediately forgot how A and D work.",
    answers: [
      { text: "Brain takes a second to switch from walking to aiming.", type: 'good' },
      { text: "You forgot how silence works the second you opened Twitch.", type: 'toxic' },
      { text: "Play lock remaps A and D from strafing to launch aim angle.", type: 'neutral' }
    ]
  },
  {
    id: 322,
    tier: 2,
    trigger: 'fragile',
    message: "That crumbling platform gave you a whole second of warning and you stood on it like a tourist.",
    answers: [
      { text: "The view of the night city skyline was too good to leave.", type: 'good' },
      { text: "You stand in chat like a tourist who never buys anything.", type: 'toxic' },
      { text: "Fragile platforms collapse shortly after initial ball contact.", type: 'neutral' }
    ]
  },
  {
    id: 323,
    tier: 2,
    trigger: 'boss',
    message: "Do you even look at the boss HP bar or do you just pray the ball hits something important?",
    answers: [
      { text: "Pure faith and ricochet physics, works every time.", type: 'good' },
      { text: "I pray you find a different stream to annoy.", type: 'toxic' },
      { text: "Striking the boss core reduces its HP bar per hit.", type: 'neutral' }
    ]
  },
  {
    id: 324,
    tier: 3,
    trigger: 'fall',
    message: "VIP DONOR: Five lives, zero excuses, and you still managed to fall onto the starting floor. Explain yourself.",
    answers: [
      { text: "Just wanted to say hello to the city skyline at 0m again.", type: 'good' },
      { text: "Explain why a VIP donor still has zero chill.", type: 'toxic' },
      { text: "Returning to the base floor resets altitude without ending the run.", type: 'neutral' }
    ]
  },
  {
    id: 325,
    tier: 3,
    trigger: 'boss',
    message: "VIP DONOR: If you beat the next boss without losing a single heart I will double my respect for you.",
    answers: [
      { text: "Locking in now, watch a flawless boss clear.", type: 'good' },
      { text: "Keep your respect, just keep the donations coming.", type: 'toxic' },
      { text: "Avoiding boss projectiles preserves all five lives for later sectors.", type: 'neutral' }
    ]
  },
  {
    id: 326,
    tier: 3,
    trigger: 'wallBounce',
    message: "VIP DONOR: That 360-degree wall ricochet into a Save Area looked accidental, admit it.",
    answers: [
      { text: "Ninety percent luck, ten percent Midnight Arc intuition.", type: 'good' },
      { text: "Your birth was accidental too, stop projecting.", type: 'toxic' },
      { text: "Unintended wall bounces occasionally align with lower Save Areas.", type: 'neutral' }
    ]
  },
  {
    id: 327,
    tier: 3,
    trigger: 'climb',
    message: "VIP DONOR: Why does your Ball Climb stream look more peaceful than your actual room right now?",
    answers: [
      { text: "Night skyline is calm, my room is pure survival horror.", type: 'good' },
      { text: "Because you are not physically inside my room yet.", type: 'toxic' },
      { text: "External room hazards operate independently of the monitor simulation.", type: 'neutral' }
    ]
  },
  {
    id: 328,
    tier: 3,
    trigger: 'boss',
    message: "VIP DONOR: One thousand meters up and you are still gripping the controller like it owes you rent.",
    answers: [
      { text: "At 1000m every millimeter of aim angle matters!", type: 'good' },
      { text: "It owes me less rent than you owe your mom.", type: 'toxic' },
      { text: "Higher sectors feature narrower platforms and boss arenas.", type: 'neutral' }
    ]
  },
  {
    id: 329,
    tier: 3,
    trigger: 'fall',
    message: "VIP DONOR: Press SPACE to restore costs 1 heart, pressing S keeps falling. Which one hurts your soul more?",
    answers: [
      { text: "Watching the altitude counter plummet with S hurts way more.", type: 'good' },
      { text: "Reading your messages hurts my soul the most.", type: 'toxic' },
      { text: "Checkpoint restoration trades one life to prevent altitude loss.", type: 'neutral' }
    ]
  },
  {
    id: 330,
    tier: 3,
    trigger: 'climb',
    message: "VIP DONOR: Ball Climb: Midnight Arc is literally a test of human patience. How much sanity do you have left?",
    answers: [
      { text: "Enough sanity to reach the top and still smile at chat.", type: 'good' },
      { text: "Less sanity every single time you hit send.", type: 'toxic' },
      { text: "Sanity and climb altitude are tracked as separate metrics.", type: 'neutral' }
    ]
  },
  {
    id: 331,
    tier: 3,
    trigger: 'climb',
    message: "VIP DONOR: Real talk, is the glowing moon in Ball Climb judging your missed jumps?",
    answers: [
      { text: "That moon has seen things no moon should ever see.", type: 'good' },
      { text: "Even the moon is judging your weak roast.", type: 'toxic' },
      { text: "The moon is a static parallax backdrop element in the skybox.", type: 'neutral' }
    ]
  },
  {
    id: 332,
    tier: 3,
    trigger: 'bank',
    message: "VIP DONOR: You banked right before a boss instead of risking it for 4.0x Flow. Smart or coward?",
    answers: [
      { text: "Smart! You cannot spend unbanked pot at zero lives.", type: 'good' },
      { text: "Call me a coward again and see how fast I ban you.", type: 'toxic' },
      { text: "Banking before boss encounters secures accumulated pot safely.", type: 'neutral' }
    ]
  },
  {
    id: 333,
    tier: 3,
    trigger: 'climb',
    message: "VIP DONOR: If you ever reach the top of Midnight Arc, what is the first thing you will say?",
    answers: [
      { text: "Thank you to every single viewer who stayed for the climb.", type: 'good' },
      { text: "Told you doubters to sit down and shut up.", type: 'toxic' },
      { text: "Completion metrics will be logged upon reaching the summit.", type: 'neutral' }
    ]
  }
];

// Unified deck of random donation questions (Ball Climb questions are trigger-based)
const ALL_DONATION_QUESTIONS = [
  ...TIER_1_DONATION_QUESTIONS,
  ...TIER_2_DONATION_QUESTIONS,
  ...TIER_3_DONATION_QUESTIONS
];
window.BALL_CLIMB_DONATION_QUESTIONS = BALL_CLIMB_DONATION_QUESTIONS;
window.ALL_DONATION_QUESTIONS = ALL_DONATION_QUESTIONS;
// ========================================================
// SOUND FX
// ========================================================