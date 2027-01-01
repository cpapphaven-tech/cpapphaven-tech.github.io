/* Learn Daily lessons (original text).
   A card is [heading, text, picture]. Pictures: flow, cycle, stack, grid, vs, bars, big.
   A quiz question is [question, right answer, wrong answer, wrong answer]; the app mixes the order. */
window.COURSES = [
{ id: 'money', icon: '💰', title: 'Money Basics', about: 'Saving, growth and prices, in plain words.', lessons: [
  { title: 'Where your money goes', cards: [
    ['Money has three jobs', 'Every rupee you receive can do one of three things: pay for today, protect you from surprises, or grow for later. A plan simply decides how much goes to each.', ['flow', 'Income', 'Spend', 'Protect', 'Grow']],
    ['Needs and wants', 'A need is something that causes real trouble if you skip it. A want makes life nicer. Both are fine, but it helps to know which is which before you pay.', ['vs', ['Needs', 'Rent', 'Food', 'Medicine'], ['Wants', 'New phone', 'Eating out', 'Extra clothes']]],
    ['Save first', 'Waiting to save what is left over often leaves nothing. Moving a fixed amount aside on the day you are paid makes saving happen without daily willpower.', ['flow', 'Pay day', 'Save', 'Spend the rest']],
    ['Small leaks add up', 'A small daily spend is easy to miss. ₹60 a day comes to about ₹1,800 a month and ₹21,900 a year. Noticing it lets you choose whether it is worth it.', ['big', '₹21,900', 'a year from ₹60 a day']]],
    quiz: [['Which is usually a need?', 'Medicine', 'A new phone', 'Eating out'], ['When is it easiest to save?', 'As soon as you are paid', 'At the end of the month', 'Only after a big purchase']] },
  { title: 'The power of compounding', cards: [
    ['Growth on growth', 'With compound interest you earn on your money and also on the earnings already added. Each year the base is a little bigger, so the next step is bigger too.', ['cycle', 'Money', 'Earns return', 'Return is added', 'Bigger base']],
    ['Time does the heavy work', 'At an example rate of 10% a year, ₹10,000 becomes about ₹25,900 in 10 years, ₹67,300 in 20 and ₹1,74,500 in 30. Real returns vary and are never guaranteed.', ['bars', ['10 years', 25937, '₹25,900'], ['20 years', 67275, '₹67,300'], ['30 years', 174494, '₹1,74,500']]],
    ['The rule of 72', 'Divide 72 by the yearly rate to estimate how long money takes to double. At 8% a year, that is about 9 years.', ['big', '72 ÷ 8 = 9', 'years to double at 8%']],
    ['It works against you too', 'Unpaid debt also compounds. High-interest borrowing, such as an unpaid credit card bill, can grow quickly, so clearing it is often a priority.', ['vs', ['Savings', 'Growth adds to you'], ['Debt', 'Growth adds to what you owe']]]],
    quiz: [['What does compounding earn on?', 'Your money and earlier earnings', 'Only your first deposit', 'Only your salary'], ['At 12% a year, money doubles in about…', '6 years', '12 years', '2 years']] },
  { title: 'Prices and safety', cards: [
    ['Inflation', 'Inflation means prices rise over time, so the same note buys less. At 6% a year, something costing ₹100 today would cost about ₹179 in ten years.', ['bars', ['Today', 100, '₹100'], ['In 5 years', 134, '₹134'], ['In 10 years', 179, '₹179']]],
    ['Real growth', 'If savings earn 4% while prices rise 6%, you have more rupees but can buy less. What matters is the return after inflation.', ['vs', ['Savings earn', '4% a year'], ['Prices rise', '6% a year']]],
    ['An emergency fund', 'Money kept aside for job loss, illness or repairs stops a bad month from becoming debt. A common guide is three to six months of essential expenses, kept easy to reach.', ['big', '3–6', 'months of essential costs']],
    ['Risk and return', 'Investments offering higher returns usually carry a higher chance of loss. Be very careful of anyone who promises high returns with no risk.', ['stack', 'Higher risk, higher possible return', 'Medium', 'Lower risk, lower return']]],
    quiz: [['Prices rise 6% and your savings earn 4%. Your buying power…', 'Falls', 'Rises', 'Stays exactly the same'], ['“High returns, no risk” is…', 'A warning sign', 'A normal bank offer', 'Always true for new schemes']] }]},

{ id: 'memory', icon: '🧠', title: 'Learn and Remember', about: 'Study methods that research supports.', lessons: [
  { title: 'Why we forget', cards: [
    ['The forgetting curve', 'Hermann Ebbinghaus tested his own memory in the 1880s. He found that much new material slips away quickly at first, and then more slowly.', ['bars', ['At once', 100, 'Most'], ['Later', 55, 'Less'], ['Much later', 30, 'Little']]],
    ['Three stages', 'To remember something you need to take it in, keep it, and bring it back. A problem at any stage feels like forgetting.', ['flow', 'Take in', 'Store', 'Recall']],
    ['A small workbench', 'Working memory holds only a few items at once, often estimated at about four. Too much at one time and some of it drops off.', ['big', '≈ 4', 'chunks held in mind at once']],
    ['Chunking', 'Grouping pieces into meaningful units makes them easier to hold. 1-9-4-7 is four digits, but 1947 is one year.', ['vs', ['Separate', '1, 9, 4, 7'], ['Chunked', '1947']]]],
    quiz: [['When is new material usually lost fastest?', 'Soon after learning it', 'Years later', 'At a steady rate always'], ['Chunking means…', 'Grouping items into meaningful units', 'Reading very fast', 'Studying all night']] },
  { title: 'Test yourself', cards: [
    ['Recall beats rereading', 'Closing the book and trying to remember strengthens memory more than reading the page again. The effort is what helps.', ['vs', ['Rereading', 'Feels easy', 'Fades sooner'], ['Recalling', 'Feels harder', 'Lasts longer']]],
    ['Space it out', 'Several short reviews spread over days work better than one long session. Review just as the memory starts to fade.', ['flow', 'Day 1', 'Day 2', 'Day 7', 'Day 30']],
    ['Mix it up', 'Mixing different kinds of problems, called interleaving, helps you learn which method fits which question.', ['vs', ['Blocked', 'AAA BBB CCC'], ['Mixed', 'ABC BCA CAB']]],
    ['A simple loop', 'Learn a little, close the source, write what you remember, then check. Repeat the parts you missed.', ['cycle', 'Learn', 'Close', 'Recall', 'Check']]],
    quiz: [['Which usually helps memory most?', 'Trying to recall without looking', 'Highlighting every line', 'Rereading many times in one sitting'], ['Spacing means…', 'Reviewing on separate days', 'Leaving wide margins', 'Studying one topic for ten hours']] },
  { title: 'Explain and rest', cards: [
    ['Teach it simply', 'Explain an idea as if to a ten-year-old. The places where you get stuck show what you do not yet understand. This is often called the Feynman technique.', ['flow', 'Explain', 'Find gaps', 'Study', 'Simplify']],
    ['Link new to known', 'New facts stick better when tied to something you already know. Ask why it is true and where you have seen it.', ['grid', 'Why?', 'How?', 'Example?', 'Like what?']],
    ['Sleep helps memory', 'During sleep the brain strengthens much of what was learned that day. Giving up sleep to cram often costs more than it gains.', ['flow', 'Learn', 'Sleep', 'Remember']],
    ['One thing at a time', 'Switching between a lesson and messages has a cost each time. Even a short stretch with the phone away helps.', ['vs', ['Multitasking', 'Many restarts'], ['Focus', 'One clear thread']]]],
    quiz: [['Why explain an idea simply?', 'It shows the gaps in your understanding', 'It makes the idea longer', 'It replaces all practice'], ['Cramming instead of sleeping usually…', 'Hurts memory', 'Doubles memory', 'Has no effect']] }]},

{ id: 'habits', icon: '🔁', title: 'Better Habits', about: 'Start small and keep going.', lessons: [
  { title: 'How habits work', cards: [
    ['The habit loop', 'A cue starts the behaviour, the routine is what you do, and the reward teaches your brain to repeat it.', ['cycle', 'Cue', 'Routine', 'Reward', 'Craving']],
    ['Change the cue', 'Habits often follow places and times. Moving the phone charger out of the bedroom changes the cue without a daily battle.', ['flow', 'Notice cue', 'Change it', 'New routine']],
    ['How long it takes', 'A 2010 study found a middle value of about 66 days for a new action to feel automatic, with a very wide range: 18 to 254 days.', ['big', '18–254', 'days, depending on person and habit']],
    ['Missing once is normal', 'In the same study, missing a single day did not noticeably harm progress. What matters is returning.', ['vs', ['One miss', 'Carry on tomorrow'], ['Giving up', 'The habit fades']]]],
    quiz: [['What starts a habit loop?', 'A cue', 'A reward', 'A certificate'], ['If you miss one day, it is best to…', 'Simply continue', 'Start again from zero', 'Stop for a month']] },
  { title: 'Start tiny', cards: [
    ['Make it very small', '“Read one page” is easier to start than “read more”. A tiny version keeps the habit alive on busy days.', ['stack', 'One chapter later', 'Five pages next', 'One page first']],
    ['If, then', 'Deciding when and where helps follow-through: “After my morning tea, I will walk for five minutes.”', ['flow', 'After tea', 'Walk 5 minutes']],
    ['Remove friction', 'Make the good action easy and the unwanted one slightly harder. Keep the book on the pillow and the remote in a drawer.', ['vs', ['Easier', 'Book on pillow'], ['Harder', 'Remote in drawer']]],
    ['Track it', 'A tick on a calendar shows progress you cannot feel yet, and gives a small reward each day.', ['grid', 'Mon ✓', 'Tue ✓', 'Wed ✓', 'Thu ✓']]],
    quiz: [['Which plan is clearest?', 'After lunch I will read one page', 'I will read more', 'I should be better'], ['To do something more often, you can…', 'Make it easier to start', 'Hide what you need for it', 'Make the first step huge']] },
  { title: 'Rest well', cards: [
    ['Enough sleep', 'Health bodies generally advise adults to get at least seven hours of sleep a night. Children and teenagers need more.', ['big', '7+', 'hours for most adults']],
    ['Sleep comes in cycles', 'The night moves through light, deep and dream sleep in cycles of roughly 90 minutes.', ['cycle', 'Light', 'Deep', 'Light', 'Dream (REM)']],
    ['Caffeine lingers', 'About half the caffeine from a cup can still be in your body around five hours later, and it differs between people.', ['bars', ['At first', 100, 'All'], ['~5 hours', 50, 'Half'], ['~10 hours', 25, 'Quarter']]],
    ['A calm routine', 'Regular sleep and wake times, a dim and quiet room, and less screen use before bed all help. See a doctor if sleep trouble continues.', ['flow', 'Dim lights', 'Screen off', 'Same bedtime']]],
    quiz: [['Adults are generally advised to sleep at least…', '7 hours', '4 hours', '12 hours'], ['One sleep cycle lasts roughly…', '90 minutes', '10 minutes', '6 hours']] }]},

{ id: 'talk', icon: '💬', title: 'Clear Communication', about: 'Listen better and say it well.', lessons: [
  { title: 'Listen first', cards: [
    ['Listening is active', 'Give your attention, let the person finish, and show you are following. Planning your reply while they speak means you miss things.', ['flow', 'Attend', 'Reflect', 'Then reply']],
    ['Say it back', '“So the deadline moved and you feel rushed?” Repeating the point in your own words catches mistakes early.', ['cycle', 'They speak', 'You restate', 'They correct', 'Both agree']],
    ['Ask open questions', 'Questions starting with what or how invite more than yes-or-no questions.', ['vs', ['Closed', 'Did it go well?'], ['Open', 'How did it go?']]],
    ['Pause', 'A few seconds of quiet gives the other person room to add what really matters.', ['big', '3 sec', 'a short pause before replying']]],
    quiz: [['Which is an open question?', 'What happened next?', 'Did you finish?', 'Are you sure?'], ['Restating someone’s point helps…', 'Check that you understood', 'End the talk quickly', 'Win the argument']] },
  { title: 'Speak clearly', cards: [
    ['Main point first', 'Busy people may read only the first line. Put your request or conclusion there, then give the reasons.', ['stack', 'Main point', 'Key reasons', 'Details']],
    ['Use “I” statements', '“I was worried when I did not hear from you” invites less defence than “You never call”.', ['vs', ['You…', 'You never call'], ['I…', 'I was worried']]],
    ['Be specific', '“Send the report by 4 pm on Friday” leaves less to guess than “send it soon”.', ['grid', 'What', 'Who', 'By when', 'Why']],
    ['Match the channel', 'Quick facts suit a message. Sensitive topics are usually better by voice or face to face.', ['flow', 'Text: facts', 'Call: nuance', 'Meet: sensitive']]],
    quiz: [['What should a work message start with?', 'The main point', 'A long history', 'Every detail'], ['Which is most specific?', 'Reply by 5 pm today', 'Reply soon', 'Reply when you can']] },
  { title: 'Handle disagreement', cards: [
    ['Problem, not person', 'Talk about what happened and what is needed, not about someone’s character.', ['vs', ['Person', 'You are careless'], ['Problem', 'Two figures are wrong']]],
    ['Find the interest', 'Two people may argue over a window: one wants fresh air, the other wants no draught. Opening a window in the next room can satisfy both.', ['flow', 'Position', 'Ask why', 'New options']],
    ['Feedback that helps', 'Describe the situation, the behaviour you saw and its effect. Then ask for their view.', ['flow', 'Situation', 'Behaviour', 'Impact']],
    ['Take a break', 'If voices rise, agree to return at a set time. A pause is not giving up.', ['cycle', 'Notice heat', 'Pause', 'Cool down', 'Return']]],
    quiz: [['Good feedback describes…', 'What was done and its effect', 'The person’s personality', 'Old unrelated mistakes'], ['When a talk gets heated, you can…', 'Agree a time to continue', 'Speak louder', 'Send a long angry text']] }]},

{ id: 'think', icon: '🔍', title: 'Think Straight', about: 'Spot common traps in reasoning.', lessons: [
  { title: 'Cause or coincidence', cards: [
    ['Together is not cause', 'Ice cream sales and drowning both rise in summer. Ice cream does not cause drowning; hot weather affects both.', ['stack', 'Hot weather', 'More ice cream  |  More swimming']],
    ['Ask what else', 'When two things move together, consider a hidden third factor, reverse cause, or plain chance.', ['grid', 'A causes B', 'B causes A', 'C causes both', 'Chance']],
    ['Fair tests', 'Experiments that assign people to groups at random help separate cause from other differences.', ['flow', 'Random groups', 'One change', 'Compare']],
    ['Small samples mislead', 'Three happy reviews tell you little. Larger and fairly chosen samples are more reliable.', ['vs', ['3 people', 'Could be luck'], ['3,000 people', 'Steadier picture']]]],
    quiz: [['Two things rise together. This shows…', 'They are linked, but not necessarily as cause', 'The first causes the second', 'The second causes the first'], ['Random assignment helps to…', 'Make groups comparable', 'Make results bigger', 'Avoid measuring']] },
  { title: 'Mind traps', cards: [
    ['Confirmation bias', 'We notice evidence that agrees with us and skim past the rest. Try asking what would show you are wrong.', ['vs', ['Easy to see', 'What agrees'], ['Easy to miss', 'What disagrees']]],
    ['Anchoring', 'The first number you hear can pull your estimate towards it, such as a high “original price” beside a discount.', ['flow', 'First number', 'Small adjustment', 'Your guess']],
    ['Sunk cost', 'Money or time already spent cannot be recovered. Decide from what happens next, not from what is gone.', ['vs', ['Past', 'Already spent'], ['Future', 'Still your choice']]],
    ['Survivor bias', 'Hearing only from those who succeeded hides those who tried the same thing and failed.', ['stack', 'Stories you hear', 'Many you never hear']]],
    quiz: [['“I paid for it, so I must sit through it.” This is…', 'Sunk cost', 'Anchoring', 'Survivor bias'], ['To fight confirmation bias…', 'Look for evidence against your view', 'Read only sources you like', 'Decide first, check never']] },
  { title: 'Numbers that fool us', cards: [
    ['Ask “of what?”', '“Risk doubled” may mean a change from 1 in 10,000 to 2 in 10,000. Look for the actual numbers.', ['vs', ['Relative', 'Doubled!'], ['Actual', '1 → 2 in 10,000']]],
    ['A rare condition', 'Suppose 1 in 1,000 people have it. A test finds all true cases but also wrongly flags 5% of healthy people.', ['flow', '1,000 people', '1 real case', '≈ 50 false alarms']],
    ['What a positive means', 'Of about 51 positive results only 1 is real, which is about 2%. This is why doctors often confirm with another test.', ['big', '≈ 2%', 'chance it is real in this example']],
    ['Averages hide things', 'If one person earns far more than the rest, the average rises although most are unchanged. The middle value, or median, can say more.', ['bars', ['A', 20, '20'], ['B', 25, '25'], ['C', 200, '200']]]],
    quiz: [['Which is less affected by one huge value?', 'Median', 'Average', 'Total'], ['“50% more risk” is hard to judge without…', 'The starting number', 'A brighter chart', 'A longer headline']] }]},

{ id: 'ai', icon: '🤖', title: 'Understanding AI', about: 'What it does and where it fails.', lessons: [
  { title: 'How machines learn', cards: [
    ['Rules or examples', 'Older programs follow rules people write. Machine learning finds patterns from many examples.', ['vs', ['Rules', 'A person writes them'], ['Learning', 'Found in examples']]],
    ['Training', 'A model makes a guess, measures how wrong it was, and adjusts itself slightly. This repeats a very large number of times.', ['cycle', 'Guess', 'Compare', 'Adjust', 'Repeat']],
    ['Data matters', 'A model learns from what it is shown. If the examples are narrow or unfair, its results can be too.', ['flow', 'Biased data', 'Biased model', 'Biased results']],
    ['Everyday uses', 'Spam filters, maps, photo search and recommendations all commonly use machine learning.', ['grid', 'Spam filter', 'Maps', 'Photo search', 'Suggestions']]],
    quiz: [['Machine learning mainly learns from…', 'Examples', 'Guesses by the user only', 'Printed manuals'], ['Unfair training data can lead to…', 'Unfair results', 'Faster electricity', 'Perfect answers']] },
  { title: 'Chatbots', cards: [
    ['Predicting text', 'A large language model is trained on huge amounts of text to predict what comes next, a small piece at a time.', ['flow', 'The sun rises in the', 'likely next word', 'east']],
    ['Confident and wrong', 'Such a model can state false things smoothly. Check important facts with a reliable source.', ['vs', ['Sounds sure', 'Smooth wording'], ['Is it true?', 'Check the source']]],
    ['Ask well', 'Say what you want, who it is for, and give an example. Then refine the answer in follow-up messages.', ['stack', 'Goal', 'Audience and context', 'Example and format']],
    ['Protect privacy', 'Avoid typing passwords, bank details or other people’s private information into tools you do not fully trust.', ['grid', 'Passwords ✕', 'Bank details ✕', 'Private files ✕', 'Think first ✓']]],
    quiz: [['A confident chatbot answer is…', 'Still worth checking', 'Always correct', 'Always wrong'], ['What should you not type into an unknown tool?', 'Your bank password', 'A recipe question', 'A grammar question']] },
  { title: 'Use it wisely', cards: [
    ['A helper', 'AI can draft, summarise and suggest. You remain responsible for what you send or decide.', ['flow', 'AI drafts', 'You check', 'You decide']],
    ['Keep learning yourself', 'If a tool does all the thinking, you may learn less. Try first, then ask for feedback.', ['cycle', 'Try', 'Ask', 'Compare', 'Improve']],
    ['Fake media', 'Pictures, voices and video can be generated. Pause before sharing surprising clips.', ['flow', 'Who posted?', 'Other sources?', 'Then share']],
    ['Scam calls', 'A familiar voice asking urgently for money can be faked. Hang up and call back on a number you already know.', ['vs', ['Urgent request', 'Do not pay yet'], ['Verify', 'Call a known number']]]],
    quiz: [['An urgent call in a relative’s voice asks for money. You should…', 'Call them back on a known number', 'Pay at once', 'Share your OTP'], ['Who is responsible for AI-written text you send?', 'You', 'Nobody', 'The phone maker']] }]},

{ id: 'science', icon: '🔭', title: 'Everyday Science', about: 'Answers to why things happen.', lessons: [
  { title: 'Look at the sky', cards: [
    ['Why the sky is blue', 'Sunlight has many colours. Air molecules scatter blue light much more than red, so blue reaches our eyes from all over the sky.', ['flow', 'Sunlight', 'Air scatters blue', 'Blue sky']],
    ['Red sunsets', 'At sunset light travels a longer path through air. Much of the blue is scattered away, leaving more red and orange.', ['vs', ['Noon', 'Short path'], ['Sunset', 'Long path']]],
    ['Why we have seasons', 'Earth’s axis is tilted about 23.4 degrees. The half tilted towards the Sun gets more direct light and longer days.', ['big', '23.4°', 'tilt of Earth’s axis']],
    ['Moon phases', 'Half the Moon is always lit by the Sun. As it circles Earth we see different amounts of that lit half.', ['cycle', 'New', 'First quarter', 'Full', 'Last quarter']]],
    quiz: [['Seasons are mainly caused by…', 'The tilt of Earth’s axis', 'Earth’s distance from the Sun', 'The Moon'], ['The sky looks blue because air…', 'Scatters blue light more', 'Is painted by the sea', 'Absorbs all red light']] },
  { title: 'Water and heat', cards: [
    ['The water cycle', 'Sunlight evaporates water, vapour cools into clouds, rain falls and flows back to seas and soil.', ['cycle', 'Evaporate', 'Condense', 'Rain', 'Collect']],
    ['Why ice floats', 'Water expands when it freezes, so ice is less dense than liquid water. This lets lakes freeze from the top.', ['stack', 'Ice (lighter)', 'Liquid water (denser)']],
    ['How sweat cools', 'Evaporating sweat takes heat from your skin. Humid air slows evaporation, so you feel hotter.', ['flow', 'Sweat', 'Evaporates', 'Skin cools']],
    ['Pressure cookers', 'Higher pressure raises water’s boiling point, often to about 120°C, so food cooks faster.', ['vs', ['Open pot', 'About 100°C'], ['Cooker', 'About 120°C']]]],
    quiz: [['Ice floats because it is…', 'Less dense than water', 'Warmer than water', 'Heavier than water'], ['A pressure cooker cooks faster because…', 'Water boils at a higher temperature', 'It uses no water', 'Steam is cold']] },
  { title: 'Inside the body', cards: [
    ['A busy pump', 'A resting adult heart usually beats about 60 to 100 times a minute, moving blood that carries oxygen.', ['big', '60–100', 'beats a minute at rest']],
    ['The path of food', 'Digestion starts in the mouth. Most nutrients are absorbed in the small intestine.', ['flow', 'Mouth', 'Stomach', 'Small intestine', 'Large intestine']],
    ['How vaccines help', 'A vaccine shows the immune system a harmless piece or form of a germ, so it can respond faster to the real one.', ['flow', 'Vaccine', 'Body learns', 'Faster defence']],
    ['Antibiotics', 'Antibiotics act on bacteria, not on viruses such as the common cold. Use them only as prescribed.', ['vs', ['Bacteria', 'Antibiotics can work'], ['Viruses', 'Antibiotics do not']]]],
    quiz: [['Where are most nutrients absorbed?', 'Small intestine', 'Mouth', 'Lungs'], ['Antibiotics work against…', 'Bacteria', 'Cold viruses', 'Every germ']] }]},

{ id: 'wisdom', icon: '🏛️', title: 'Big Ideas in Philosophy', about: 'Old questions that still help.', lessons: [
  { title: 'Asking questions', cards: [
    ['Socrates', 'Socrates of Athens taught by asking questions until weak ideas showed themselves.', ['cycle', 'Claim', 'Question', 'Problem', 'Better claim']],
    ['Knowing you do not know', 'In Plato’s account, Socrates was wiser mainly because he did not claim knowledge he lacked.', ['vs', ['False certainty', 'Stops learning'], ['Honest doubt', 'Starts it']]],
    ['Define your words', 'Many arguments happen because two people mean different things by “success” or “fair”.', ['flow', 'What do you mean?', 'Example?', 'Agree or differ']],
    ['Plato’s cave', 'Prisoners who see only shadows take them for reality. The story asks how we know what is real.', ['stack', 'The world outside', 'The fire', 'Shadows on the wall']]],
    quiz: [['The Socratic method uses…', 'Questions', 'Long speeches only', 'Voting'], ['In Plato’s cave, prisoners mistake shadows for…', 'Reality', 'Food', 'Money']] },
  { title: 'Calm and control', cards: [
    ['The Stoics', 'Epictetus taught that some things are up to us and others are not. Peace grows from knowing which is which.', ['vs', ['Up to me', 'Effort', 'Choices'], ['Not up to me', 'Weather', 'Others’ opinions']]],
    ['Between event and reply', 'We cannot choose every event, but we can often examine our first judgement before acting.', ['flow', 'Event', 'Judgement', 'Response']],
    ['Marcus Aurelius', 'A Roman emperor, he wrote private notes reminding himself to be patient, fair and focused on the present task.', ['grid', 'Wisdom', 'Justice', 'Courage', 'Temperance']],
    ['Try it today', 'List one worry. Mark the parts you can act on, and choose one small step.', ['flow', 'Worry', 'Sort', 'One step']]],
    quiz: [['Which is up to you?', 'Your effort', 'Tomorrow’s weather', 'What strangers think'], ['The Stoics advise focusing on…', 'What you can control', 'What others have', 'Every possible disaster']] },
  { title: 'How to live', cards: [
    ['The golden mean', 'Aristotle saw many virtues as a balance. Courage lies between cowardice and recklessness.', ['flow', 'Cowardice', 'Courage', 'Recklessness']],
    ['Habit builds character', 'He argued that we become just by doing just acts, much as a musician learns by playing.', ['cycle', 'Act', 'Repeat', 'Habit', 'Character']],
    ['The greatest good', 'Utilitarians such as Bentham and Mill judged actions mainly by their effects on everyone’s happiness.', ['big', 'Most good', 'for the most people']],
    ['Duty', 'Kant asked whether you could want the rule behind your action to apply to everyone.', ['flow', 'My rule', 'Everyone does it?', 'Still acceptable?']]],
    quiz: [['For Aristotle, courage lies between…', 'Cowardice and recklessness', 'Wealth and poverty', 'Youth and age'], ['Utilitarians judge actions mainly by…', 'Their effects', 'Their age', 'Who performs them']] }]}
];
