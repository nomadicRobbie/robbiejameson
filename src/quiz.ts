// The million dollar question. Each answer leans one way; the ending is whichever you lean most.
export type Type = 'builder' | 'host' | 'explorer' | 'timekeeper'
type Answer = [label: string, leans: Type, reply: string]

export const QUESTIONS: { ask: string; answers: Answer[] }[] = [
  {
    ask: 'You’ve just won a million dollars. What’s the very first thing you do?',
    answers: [
      ['Tell someone I love before it sinks in.', 'host', 'Good news is better shared.'],
      ['Tell no one and make a plan.', 'builder', 'Cool head. Very cool.'],
      ['Book flights before I can talk myself out of it.', 'explorer', 'Bags already half packed.'],
      ['Sleep in tomorrow, with no alarm.', 'timekeeper', 'The quiet luxury.'],
    ],
  },
  {
    ask: 'It’s Monday morning. What happens with work?',
    answers: [
      ['Keep going. I like what I do.', 'builder', 'That’s a good thing to be able to say.'],
      ['Drop to a few days and get my week back.', 'timekeeper', 'Time is the real prize.'],
      ['Quit and finally try the thing I keep daydreaming about.', 'explorer', 'Now we’re talking.'],
      ['Stay, mostly for the people. And shout morning tea.', 'host', 'You’ll be very popular.'],
    ],
  },
  {
    ask: 'What has money stopped you doing until now?',
    answers: [
      ['Feeling like I’d be okay if something went wrong.', 'builder', 'That one matters more than people admit.'],
      ['Looking after the people close to me.', 'host', 'You’ve been carrying that for a while.'],
      ['Seeing places I’ve only seen on a screen.', 'explorer', 'The map’s wide open now.'],
      ['Having a slow day without feeling guilty.', 'timekeeper', 'Rest is allowed.'],
    ],
  },
  {
    ask: 'What’s the first thing you actually buy?',
    answers: [
      ['A home, or paying off the one I’ve got.', 'builder', 'Solid ground.'],
      ['Something that fixes a worry for someone I love.', 'host', 'They won’t forget that.'],
      ['A trip with no return date.', 'explorer', 'Send a postcard.'],
      ['Help with the chores I never want to do again.', 'timekeeper', 'Buying back your Saturdays. Clever.'],
    ],
  },
  {
    ask: 'A friend asks to borrow fifty thousand. What do you say?',
    answers: [
      ['Yes, and I don’t expect it back.', 'host', 'Generous, and honest about it.'],
      ['Let’s talk it through and write it down.', 'builder', 'Money and friendship, both protected.'],
      ['Come in on this adventure with me instead.', 'explorer', 'A counter offer. Bold.'],
      ['I’d rather give them my time and help sort it out.', 'timekeeper', 'Sometimes that’s worth more.'],
    ],
  },
  {
    ask: 'What do you do with the rest?',
    answers: [
      ['Invest it. Make it work.', 'builder', 'Money as infrastructure.'],
      ['Spend half now, save half for later.', 'timekeeper', 'Balanced.'],
      ['Spend it and not worry about losing it.', 'host', 'At least it moved.'],
      ['Do something crazy with it.', 'explorer', 'Now that’s a story worth telling.'],
    ],
  },
  {
    ask: 'Which worry would you most like to never have again?',
    answers: [
      ['An unexpected bill.', 'builder', 'Sleep easy.'],
      ['Someone I love going without.', 'host', 'That says a lot about you.'],
      ['Wondering what I missed out on.', 'explorer', 'Go and find out.'],
      ['Running out of time.', 'timekeeper', 'The one thing you can’t top up.'],
    ],
  },
  {
    ask: 'You could give a hundred thousand away. Where does it go?',
    answers: [
      ['Something that lasts, like a scholarship.', 'builder', 'Still paying off in twenty years.'],
      ['People in my own community, face to face.', 'host', 'Close to home.'],
      ['Wild places that need protecting.', 'explorer', 'Keeping somewhere to wander.'],
      ['Giving a stretched family some breathing room.', 'timekeeper', 'You know what that’s worth.'],
    ],
  },
  {
    ask: 'A year on, what would make you feel you’d done it right?',
    answers: [
      ['It’s still there, and growing.', 'builder', 'Patient.'],
      ['The people around me are better off.', 'host', 'A good measure.'],
      ['I’ve got stories I couldn’t have had otherwise.', 'explorer', 'Worth every cent.'],
      ['My days actually feel like mine.', 'timekeeper', 'That’s the good stuff.'],
    ],
  },
  {
    ask: 'Last one. If the money vanished tomorrow, what would you hope you’d kept?',
    answers: [
      ['The skills and the habits I built.', 'builder', 'Nobody can take those.'],
      ['The people.', 'host', 'You’d be alright.'],
      ['The memories.', 'explorer', 'Those are yours for good.'],
      ['The calm.', 'timekeeper', 'Hard won, worth keeping.'],
    ],
  },
]

export const ENDINGS: Record<Type, { title: string; about: string; watch: string; takeaway: string }> = {
  builder: {
    title: 'The Builder',
    about: 'You see money as something to stand on. Security first, then you make it grow, and you sleep better for it.',
    watch: 'Watch out for saving so well that you forget to enjoy any of it.',
    takeaway: 'What’s one small, fun thing you’ve been putting off “until later”? Do it this month.',
  },
  host: {
    title: 'The Host',
    about: 'For you, money is mostly about people. The good part is who’s around the table and whether they’re okay.',
    watch: 'Watch out for looking after everyone and leaving yourself last.',
    takeaway: 'The best part of that night doesn’t cost a million. Who would you invite round this week?',
  },
  explorer: {
    title: 'The Explorer',
    about: 'Money is a ticket. You’d rather have the story than the thing, and you’re happy not knowing how it ends.',
    watch: 'Watch out for chasing the next thing before you’ve enjoyed this one.',
    takeaway: 'Adventure doesn’t need a million. Where could you go this weekend that you’ve never been?',
  },
  timekeeper: {
    title: 'The Timekeeper',
    about: 'What you really want to buy is time. Room to breathe, slower mornings and days that feel like your own.',
    watch: 'Watch out for waiting on a windfall before you slow down.',
    takeaway: 'Claim one hour this week that’s only yours, and guard it.',
  },
}
