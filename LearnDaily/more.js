/* More Learn Daily courses. Same format as lessons.js.
   Lesson: [title, cards, quiz]. */
(() => {
const add = (id, icon, group, title, about, lessons) =>
  window.COURSES.push({ id, icon, group, title, about, lessons: lessons.map(([t, cards, quiz]) => ({ title: t, cards, quiz })) });

add('plan', '🗓️', 'Work & Study', 'Plan Your Day', 'Decide what matters and get it done.', [
 ['Pick what matters', [
  ['Start with three', 'A list of twenty tasks gives no direction. Choose up to three that would make today worthwhile, and do the first one early.', ['flow', 'All tasks', 'Choose 3', 'Do 1 first']],
  ['Urgent or important', 'Urgent things shout. Important things move your life forward. Sort tasks by both before you start.', ['grid', 'Urgent + important: do', 'Important: schedule', 'Urgent only: delegate', 'Neither: drop']],
  ['Saying no', 'Every yes uses time that something else needed. A polite no, or “not this week”, protects your plan.', ['vs', ['Yes to all', 'Nothing finished'], ['Choose', 'Key work done']]],
  ['Plan the night before', 'Writing tomorrow’s first task tonight means you can start without deciding in the morning.', ['flow', 'Tonight: write', 'Morning: start']]],
  [['A good daily list has…', 'A few clear priorities', 'Everything you can think of', 'No order'], ['Important but not urgent work should be…', 'Scheduled', 'Dropped', 'Ignored until urgent']]],
 ['Make time for it', [
  ['Time blocks', 'Give a task a place in the day, such as 9 to 10 for the report. A task with a time is harder to skip.', ['stack', '9–10 Deep work', '10–10:30 Messages', '10:30 Meetings']],
  ['Work in sprints', 'Set a timer for about 25 minutes, work on one thing, then take a short break. This is often called the Pomodoro method.', ['cycle', 'Focus 25', 'Break 5', 'Focus 25', 'Break 5']],
  ['Leave gaps', 'Things take longer than expected. Leave some empty time so one delay does not break the whole day.', ['vs', ['Packed', 'One delay ruins it'], ['With gaps', 'Room to recover']]],
  ['Group small jobs', 'Do calls, replies and bills together instead of scattering them across the day.', ['flow', 'Collect small jobs', 'One slot', 'Finish together']]],
  [['Why leave gaps in a plan?', 'To absorb delays', 'To look busy', 'To avoid all work'], ['A focus sprint means…', 'One task for a set time', 'Many tasks at once', 'No breaks ever']]],
 ['Reach bigger goals', [
  ['Make it clear', '“Get fit” is vague. “Walk 20 minutes on weekdays this month” says what, how much and by when.', ['grid', 'What', 'How much', 'When', 'Why']],
  ['Break it down', 'A big goal becomes possible when you can name the next small action.', ['stack', 'Goal', 'Monthly steps', 'This week’s action']],
  ['Beat delay', 'When you are putting something off, commit to just two minutes. Starting is often the hardest part.', ['big', '2 min', 'just to get started']],
  ['Weekly review', 'Once a week, ask what worked, what did not and what to change. Adjust the plan without blaming yourself.', ['cycle', 'Plan', 'Do', 'Review', 'Adjust']]],
  [['Which goal is clearest?', 'Read 10 pages each weeknight', 'Read more', 'Become wise'], ['If you keep putting a task off, try…', 'Starting for two minutes', 'Waiting for the perfect mood', 'Adding more tasks']]]]);

add('sleep', '🌙', 'Health', 'Sleep Better', 'Gentle habits for a restful night.', [
 ['Set your body clock', [
  ['An inner clock', 'Your body runs on a roughly 24-hour rhythm. Light and regular times help set it.', ['cycle', 'Morning light', 'Active day', 'Dim evening', 'Sleep']],
  ['Same wake time', 'Waking at a similar time every day, weekends too, helps you feel sleepy at a steady hour.', ['flow', 'Fixed wake time', 'Steady rhythm', 'Easier sleep']],
  ['Morning daylight', 'Step outside or sit near daylight soon after waking. It signals that the day has begun.', ['vs', ['Morning', 'Bright light helps'], ['Night', 'Keep light low']]],
  ['Naps', 'A short nap of about 20 minutes early in the afternoon can refresh. Long or late naps may disturb the night.', ['big', '≈ 20', 'minutes for a short nap']]],
  [['What helps set your body clock?', 'A regular wake time and daylight', 'Random bedtimes', 'Bright screens at midnight'], ['A helpful nap is usually…', 'Short and early', 'Three hours long', 'Just before bed']]],
 ['When sleep will not come', [
  ['Wind down', 'Give yourself a quiet half hour: dim lights, a wash, light reading or calm music.', ['flow', 'Stop work', 'Dim lights', 'Quiet activity', 'Bed']],
  ['Do not force it', 'If you lie awake for a long while, get up, do something quiet in low light, and return when sleepy.', ['cycle', 'Awake', 'Get up', 'Calm activity', 'Sleepy']],
  ['Park your worries', 'Write what is on your mind and one next step for each. Then close the notebook for the night.', ['vs', ['Worry', 'Bill due'], ['Next step', 'Pay on Monday']]],
  ['Slow breathing', 'Breathe in gently and breathe out a little longer than you breathed in, for a few minutes. Stop if you feel dizzy.', ['flow', 'In: count 4', 'Out: count 6', 'Repeat gently']]],
  [['Lying awake for long, it helps to…', 'Get up and do something calm', 'Keep checking the clock', 'Start urgent work'], ['Writing worries down before bed can…', 'Help your mind set them aside', 'Remove every problem', 'Replace sleep']]],
 ['Your sleep space', [
  ['Dark, quiet, cool', 'A comfortable, dim and quiet room makes sleep easier. An eye mask or earplugs can help.', ['grid', 'Dark', 'Quiet', 'Cool', 'Comfortable']],
  ['Bed is for sleep', 'Working and scrolling in bed teaches your brain that bed means being alert.', ['vs', ['In bed', 'Sleep and rest'], ['Elsewhere', 'Work and scroll']]],
  ['Evening choices', 'Late tea or coffee, heavy meals and alcohol close to bedtime can disturb sleep.', ['stack', 'Late caffeine', 'Heavy late meal', 'Alcohol']],
  ['Get help if needed', 'See a doctor if poor sleep lasts for weeks, affects your day, or someone notices loud snoring with pauses in breathing.', ['flow', 'Lasting trouble', 'Talk to a doctor']]],
  [['Which may disturb sleep?', 'Late coffee', 'A dim room', 'A regular routine'], ['Loud snoring with breathing pauses should…', 'Be checked by a doctor', 'Be ignored', 'Be fixed with coffee']]]]);

add('clarity', '🧭', 'Mind', 'Clear the Confusion', 'Make decisions with a calmer head.', [
 ['Name the real problem', [
  ['Write it down', 'Confusion often comes from many thoughts at once. Writing the question in one sentence shows what you are deciding.', ['flow', 'Messy thoughts', 'One sentence', 'Clear question']],
  ['Facts and guesses', 'List what you know, what you assume and what you need to find out.', ['grid', 'I know', 'I assume', 'I need to learn', 'I cannot know']],
  ['Ask why', 'Asking “why?” a few times can lead from a surface problem to its cause.', ['flow', 'Late to work', 'Why? Woke late', 'Why? Slept late', 'Why? Phone in bed']],
  ['One problem at a time', 'If there are several worries, separate them and choose which to handle first.', ['stack', 'Handle now', 'Handle later', 'Let go']]],
  [['A first step when confused is to…', 'Write the question clearly', 'Decide instantly', 'Ask everyone at once'], ['“I assume” items should be…', 'Checked where possible', 'Treated as facts', 'Hidden']]],
 ['Choose well', [
  ['Set your criteria', 'Decide what matters before comparing options, such as cost, time and how much you would enjoy it.', ['flow', 'What matters?', 'Compare options', 'Choose']],
  ['Score the options', 'Give each option a score for each criterion. The totals show where your preference lies.', ['bars', ['Option A', 7, '7'], ['Option B', 9, '9'], ['Option C', 5, '5']]],
  ['Big or reversible', 'If a choice is easy to undo, decide quickly and learn. If it is hard to undo, take more time.', ['vs', ['Easy to undo', 'Try it'], ['Hard to undo', 'Check carefully']]],
  ['The future view', 'Ask how you will feel about it in ten days, ten months and ten years.', ['stack', '10 days', '10 months', '10 years']]],
  [['A hard-to-undo decision needs…', 'More care', 'A coin toss', 'No thought'], ['Criteria are best set…', 'Before comparing options', 'After choosing', 'Never']]],
 ['When you feel stuck', [
  ['Too much information', 'More research can add confusion. Set a limit, then decide with what you have.', ['vs', ['Endless search', 'More doubt'], ['Set a limit', 'Decide']]],
  ['Talk it out', 'Explain the choice to someone you trust. Ask them to question you rather than decide for you.', ['flow', 'Explain', 'They ask', 'You see it']],
  ['Sleep on it', 'A strong feeling can cloud judgement. Waiting a night often gives a calmer view.', ['flow', 'Strong emotion', 'Pause', 'Decide calmly']],
  ['Test small', 'Try a small version first: a short course before a career change.', ['cycle', 'Try small', 'Observe', 'Learn', 'Decide']]],
  [['A useful way to test a big change is…', 'Try a small version first', 'Jump with no information', 'Wait forever'], ['When very angry or excited, it helps to…', 'Wait before deciding', 'Sign at once', 'Send the message now']]]]);

add('confidence', '🌟', 'Mind', 'Grow Confidence', 'Build it through small actions.', [
 ['Action builds confidence', [
  ['It comes after', 'We often wait to feel confident before acting. Confidence usually grows after we try and see that we can cope.', ['cycle', 'Try', 'Learn', 'Cope', 'Trust yourself']],
  ['A ladder of steps', 'Break a fear into small steps, from easy to hard, and climb one at a time.', ['stack', 'Speak in a meeting', 'Ask one question', 'Greet a colleague']],
  ['Keep evidence', 'Write down things you managed, however small. Read the list on a hard day.', ['grid', 'Asked ✓', 'Finished ✓', 'Helped ✓', 'Learnt ✓']],
  ['Skill matters', 'Preparation and practice give confidence a solid base.', ['flow', 'Practise', 'Improve', 'Feel ready']]],
  [['Confidence mostly grows from…', 'Trying and practising', 'Waiting until fear is gone', 'Comparing all day'], ['A fear ladder starts with…', 'An easy step', 'The hardest step', 'No step']]],
 ['Your inner voice', [
  ['Notice it', 'Many people speak to themselves more harshly than they would to a friend.', ['vs', ['To myself', 'I am useless'], ['To a friend', 'That was hard']]],
  ['Make it fair', 'Replace “I always fail” with “This one did not work; next time I will…”.', ['flow', 'Harsh thought', 'Check facts', 'Fairer thought']],
  ['The word “yet”', '“I cannot do this yet” leaves room to learn.', ['big', 'yet', 'a small word that keeps the door open']],
  ['Compare gently', 'You see others’ best moments and your own whole day. Compare with your past self instead.', ['vs', ['Others', 'Only highlights'], ['Past you', 'Real progress']]]],
  [['A fairer thought is…', 'This did not work; I can try another way', 'I always fail', 'I can never learn'], ['The most useful comparison is often with…', 'Your past self', 'Strangers’ photos', 'Film heroes']]],
 ['Show up', [
  ['Body and voice', 'Stand or sit comfortably upright, breathe out slowly and speak a little slower.', ['grid', 'Upright', 'Breathe out', 'Slow down', 'Look up']],
  ['Ask for what you need', 'Say it simply: “Could you explain that again?” Asking is a strength.', ['flow', 'Notice need', 'Ask clearly']],
  ['Handle mistakes', 'Own it, fix what you can and move on. Most people notice far less than we fear.', ['flow', 'Own it', 'Fix', 'Learn', 'Move on']],
  ['Support helps', 'If low confidence or anxiety stops daily life, a counsellor can help.', ['vs', ['Alone', 'Heavy to carry'], ['With support', 'Easier to manage']]]],
  [['After a mistake, it helps to…', 'Own it and fix what you can', 'Hide for a week', 'Blame others'], ['Asking for help is…', 'A normal, useful act', 'Proof of failure', 'Always rude']]]]);

add('human', '🤝', 'Life', 'Be a Better Human', 'Kindness, honesty and respect.', [
 ['Everyday kindness', [
  ['Small acts count', 'Holding a door, thanking a helper or checking on a neighbour costs little and matters.', ['grid', 'Thank', 'Help', 'Share', 'Include']],
  ['Use names', 'Learn the names of guards, cleaners and delivery workers. Respect should not depend on job or status.', ['vs', ['Ignored', 'Feels invisible'], ['Greeted', 'Feels seen']]],
  ['See their side', 'Rudeness may come from a bad day you cannot see. This does not excuse harm, but it can cool your reply.', ['flow', 'Feel annoyed', 'Imagine their day', 'Respond calmly']],
  ['Gratitude', 'Telling someone exactly what you appreciated strengthens the bond.', ['flow', 'Notice', 'Name it', 'Say it']]],
  [['Respect should be given…', 'To everyone', 'Only to seniors', 'Only when it pays'], ['A good thank-you…', 'Says what you appreciated', 'Is never spoken', 'Asks for a return']]],
 ['Honesty and trust', [
  ['Keep your word', 'Trust grows when actions match words. Promise less and deliver.', ['cycle', 'Promise', 'Do it', 'Trust grows', 'More trust']],
  ['A real apology', 'Say what you did, acknowledge the harm and say what you will change. Skip the “but”.', ['flow', 'I did this', 'It hurt you', 'I will change']],
  ['Honest and kind', 'You can tell the truth without cruelty. Choose a good time and private place.', ['vs', ['Blunt', 'That was awful'], ['Kind', 'Here is what to improve']]],
  ['Forgiving', 'Forgiving can free you from carrying anger. It does not mean accepting abuse or staying unsafe.', ['flow', 'Hurt', 'Set limits', 'Let go in time']]],
  [['A good apology…', 'Accepts what you did', 'Blames the other person', 'Starts with “but”'], ['Forgiving someone means…', 'Not that you must stay unsafe', 'Accepting any harm', 'Forgetting all limits']]],
 ['Live with others', [
  ['Shared spaces', 'Queue, keep noise low and leave public places clean for the next person.', ['grid', 'Queue', 'Less noise', 'No litter', 'Give way']],
  ['Listen across differences', 'You can disagree and still stay respectful. Ask how someone came to their view.', ['flow', 'Disagree', 'Ask why', 'Listen']],
  ['Speak up safely', 'If someone is being mistreated, support them, call for help or report it. Keep your own safety in mind.', ['grid', 'Support', 'Distract', 'Get help', 'Report']],
  ['Care for nature', 'Saving water, reusing things and wasting less food helps those who come after us.', ['cycle', 'Reduce', 'Reuse', 'Repair', 'Recycle']]],
  [['If you see mistreatment, a safe choice is to…', 'Support the person or get help', 'Film and laugh', 'Join in'], ['Disagreeing well includes…', 'Listening to their reasons', 'Insulting them', 'Refusing to hear']]]]);

add('fitness', '🏃', 'Health', 'Exercise Basics', 'Move safely and keep it up.', [
 ['How much to move', [
  ['Weekly movement', 'The World Health Organization advises adults to get 150 to 300 minutes of moderate activity a week, or 75 to 150 of vigorous activity.', ['big', '150–300', 'moderate minutes a week for adults']],
  ['Strength too', 'It also advises muscle-strengthening activity on two or more days a week.', ['grid', 'Walk', 'Cycle', 'Squats', 'Push-ups']],
  ['Moderate or vigorous', 'In moderate activity you can talk but not sing. In vigorous activity you can say only a few words.', ['vs', ['Moderate', 'Can talk'], ['Vigorous', 'Few words']]],
  ['Every bit counts', 'If you are not active now, start small and build up. Ask a doctor first if you have a health condition.', ['flow', 'A short walk', 'More days', 'Longer time']]],
  [['Strength work is advised at least…', '2 days a week', 'Once a year', 'Never'], ['In moderate activity you can usually…', 'Talk but not sing', 'Sing easily', 'Not speak at all']]],
 ['Move safely', [
  ['Warm up', 'Begin with a few minutes of easy movement so muscles and joints get ready.', ['flow', 'Warm up', 'Exercise', 'Cool down']],
  ['Form before speed', 'Do movements slowly and correctly before adding speed or weight.', ['stack', 'More weight', 'More repetitions', 'Correct form']],
  ['Listen to your body', 'Mild muscle effort is normal. Sharp pain is a reason to stop.', ['vs', ['Normal', 'Tired muscles'], ['Stop', 'Sharp pain']]],
  ['Warning signs', 'Stop and get medical help for chest pain, fainting or unusual breathlessness.', ['grid', 'Chest pain', 'Fainting', 'Very breathless', 'Get help']]],
  [['What comes first?', 'Correct form', 'Heavier weight', 'Top speed'], ['Chest pain during exercise means…', 'Stop and get medical help', 'Push harder', 'Drink coffee']]],
 ['Keep it going', [
  ['Pick what you enjoy', 'Dancing, cycling, sport or walking all count. Enjoyment helps you return.', ['grid', 'Dance', 'Sport', 'Swim', 'Walk']],
  ['Tie it to your day', 'Walk after dinner or stretch after brushing your teeth.', ['flow', 'Daily cue', 'Move']],
  ['Rest days', 'Rest gives muscles time to recover and adapt.', ['cycle', 'Train', 'Rest', 'Recover', 'Grow stronger']],
  ['Sit less', 'Stand up and move for a few minutes during long periods of sitting.', ['flow', 'Sit', 'Stand up', 'Move a little']]],
  [['Rest days help muscles…', 'Recover', 'Disappear', 'Stop working'], ['The best exercise to keep doing is often…', 'One you enjoy', 'The most painful', 'One you dread']]]]);

add('yoga', '🧘', 'Health', 'Yoga for Beginners', 'Easy poses and calm breathing.', [
 ['Before you begin', [
  ['Go gently', 'Yoga is not a contest. Move only as far as is comfortable and breathe normally.', ['vs', ['Forcing', 'Risk of strain'], ['Easing', 'Steady progress']]],
  ['Check first', 'Ask a doctor first if you are pregnant, recently had surgery, or have high blood pressure, heart, eye, back, neck or joint problems.', ['grid', 'Pregnancy', 'Surgery', 'Blood pressure', 'Back or joints']],
  ['Your space', 'Use a non-slip mat, wear loose clothes and avoid practising right after a heavy meal.', ['flow', 'Mat', 'Comfortable clothes', 'Light stomach']],
  ['Learn with a teacher', 'A trained teacher can correct your posture, which text alone cannot.', ['flow', 'Try', 'Get corrected', 'Improve']]],
  [['In yoga you should…', 'Move within comfort', 'Force every pose', 'Hold your breath'], ['With a back problem, first…', 'Ask a doctor', 'Do deep bends', 'Skip breathing']]],
 ['Four gentle poses', [
  ['Mountain (Tadasana)', 'Stand with feet a little apart, weight even, shoulders relaxed and arms by your sides.', ['flow', 'Feet grounded', 'Stand tall', 'Breathe']],
  ['Tree (Vrikshasana)', 'Stand on one leg with the other foot at the ankle or calf, not against the knee. Hold a wall if needed.', ['flow', 'Fix your gaze', 'Lift one foot', 'Hold', 'Change side']],
  ['Cat and cow', 'On hands and knees, slowly round your back as you breathe out, then let it gently dip as you breathe in.', ['cycle', 'Breathe out', 'Round', 'Breathe in', 'Dip']],
  ['Child’s pose (Balasana)', 'Kneel, sit back towards your heels and rest your forehead down, arms relaxed. Skip it if your knees hurt.', ['flow', 'Kneel', 'Sit back', 'Fold and rest']]],
  [['In tree pose, avoid putting your foot…', 'Against the knee', 'On the ankle', 'On the calf'], ['Child’s pose is mainly…', 'A resting pose', 'A jumping pose', 'A headstand']]],
 ['Breathing practice', [
  ['Sit comfortably', 'Sit on a chair or the floor with your back upright but not stiff.', ['flow', 'Sit', 'Relax shoulders', 'Notice breath']],
  ['Belly breathing', 'Place a hand on your belly and feel it rise as you breathe in and fall as you breathe out.', ['cycle', 'Inhale', 'Belly rises', 'Exhale', 'Belly falls']],
  ['Alternate nostril', 'Anulom Vilom: breathe in through the left nostril, out through the right, in through the right, out through the left. Do not strain or hold the breath.', ['flow', 'In left', 'Out right', 'In right', 'Out left']],
  ['Humming bee', 'Bhramari: breathe in, then hum softly while breathing out. Stop if you feel dizzy or unwell.', ['flow', 'Breathe in', 'Hum on the way out', 'Rest']]],
  [['If you feel dizzy while breathing, you should…', 'Stop and breathe normally', 'Breathe faster', 'Hold your breath'], ['Belly breathing makes the belly rise when you…', 'Breathe in', 'Breathe out', 'Speak']]]]);

add('stress', '🌿', 'Mind', 'Calm the Stress', 'Notice it early and ease it.', [
 ['Know your stress', [
  ['A body alarm', 'Stress prepares the body to act. A little can help; too much for too long wears you down.', ['vs', ['Short', 'Helps you act'], ['Long', 'Wears you out']]],
  ['Early signs', 'Tight shoulders, poor sleep, headaches and irritability can be signals.', ['grid', 'Tense body', 'Poor sleep', 'Irritable', 'Cannot focus']],
  ['Find the source', 'Note when you feel tense and what happened just before.', ['flow', 'Feel tense', 'What happened?', 'Pattern']],
  ['Control circle', 'Act on what you can change. For the rest, practise letting it be.', ['stack', 'Cannot control', 'Can influence', 'Can control']]],
  [['A common sign of stress is…', 'Poor sleep', 'Perfect focus', 'Endless energy'], ['It helps to spend effort on…', 'What you can control', 'What nobody can change', 'Others’ thoughts']]],
 ['Calm in the moment', [
  ['Long breath out', 'A few slow breaths with a longer out-breath can settle you.', ['flow', 'In: 4', 'Out: 6', 'Repeat']],
  ['5-4-3-2-1', 'Name five things you see, four you feel, three you hear, two you smell and one you taste.', ['stack', '5 see', '4 feel', '3 hear']],
  ['Move', 'A short walk or stretch releases tension and changes your view.', ['flow', 'Stand', 'Walk', 'Return']],
  ['Talk', 'Sharing with a trusted person often makes a problem feel smaller.', ['vs', ['Bottled up', 'Builds'], ['Shared', 'Lighter']]]],
  [['The 5-4-3-2-1 method uses your…', 'Senses', 'Bank account', 'Calendar'], ['For calm breathing, make the out-breath…', 'A little longer', 'Very sharp', 'Held for minutes']]],
 ['When to get help', [
  ['Lasting low mood', 'If sadness or worry lasts more than two weeks or disrupts daily life, talk to a doctor or counsellor.', ['big', '2 weeks', 'or more: speak to a professional']],
  ['Free support in India', 'Tele-MANAS, the government mental health helpline, is available on 14416.', ['big', '14416', 'Tele-MANAS helpline']],
  ['Urgent danger', 'If you or someone else may be in immediate danger, call emergency services on 112 or go to the nearest hospital.', ['big', '112', 'emergency number in India']],
  ['Support a friend', 'Listen without judging, take it seriously and help them reach support.', ['flow', 'Listen', 'Take seriously', 'Connect to help']]],
  [['Tele-MANAS can be reached on…', '14416', '100100', '12345'], ['If a friend is struggling, you should…', 'Listen and help them get support', 'Tell them to stop it', 'Ignore it']]]]);

add('focus', '📵', 'Mind', 'Focus and Phone Balance', 'Take back your attention.', [
 ['Why we scroll', [
  ['Endless feeds', 'Feeds have no natural end, and the next item might be interesting. That keeps the thumb moving.', ['cycle', 'Open', 'Scroll', 'Small reward', 'Scroll more']],
  ['Notifications', 'Each buzz pulls you away. Turn off those that do not need you now.', ['vs', ['All on', 'Constant pulls'], ['Key ones', 'Calmer day']]],
  ['Know your use', 'Your phone’s screen-time report shows where the hours go.', ['bars', ['Video', 90, 'Most'], ['Chat', 55, 'Some'], ['Study', 20, 'Little']]],
  ['Ask why', 'Before opening an app ask, “What am I here for?”', ['flow', 'Pause', 'Purpose?', 'Open or not']]],
  [['What helps reduce interruptions?', 'Turning off unneeded alerts', 'More alerts', 'Keeping the phone in hand'], ['A feed keeps us scrolling because…', 'It has no natural end', 'It ends quickly', 'It is silent']]],
 ['Set limits', [
  ['Out of sight', 'Put the phone in another room during study or work.', ['flow', 'Phone away', 'Fewer checks', 'More focus']],
  ['Phone-free times', 'Choose meals, the first half hour after waking and bedtime.', ['grid', 'Meals', 'Waking', 'Study', 'Bedtime']],
  ['Add friction', 'Log out, remove apps from the home screen or use app timers.', ['stack', 'App timer', 'Hidden icon', 'Logged out']],
  ['Replace it', 'Keep a book, puzzle or walk ready for the moments you usually scroll.', ['vs', ['Bored', 'Scroll'], ['Bored', 'Read a page']]]],
  [['A good phone-free time is…', 'During meals', 'Never', 'Only when battery dies'], ['Adding friction means…', 'Making the app a bit harder to open', 'Buying a faster phone', 'Installing more feeds']]],
 ['Deep focus', [
  ['One task', 'Close other tabs and decide what “done” looks like.', ['flow', 'One task', 'Clear finish', 'Start']],
  ['Park ideas', 'When a stray thought arrives, note it and return to work.', ['flow', 'Thought', 'Note it', 'Continue']],
  ['Rest your eyes', 'Every 20 minutes or so, look at something about 20 feet away for 20 seconds.', ['big', '20-20-20', 'minutes, feet, seconds']],
  ['Build slowly', 'Start with 15 minutes of focus and add time as it gets easier.', ['bars', ['Week 1', 15, '15 min'], ['Week 2', 20, '20 min'], ['Week 3', 25, '25 min']]]],
  [['The 20-20-20 habit is for…', 'Resting your eyes', 'Counting money', 'Cooking'], ['A stray idea during focus should be…', 'Noted for later', 'Followed at once', 'Argued with']]]]);

add('daily', '🌞', 'Health', 'Healthy Daily Living', 'Simple care for body and home.', [
 ['Clean hands', [
  ['When to wash', 'Wash before eating or cooking, after the toilet, and after coughing or handling waste.', ['grid', 'Before food', 'After toilet', 'After cough', 'After waste']],
  ['How long', 'Rub with soap for at least 20 seconds, including backs of hands and between fingers.', ['big', '20 sec', 'of scrubbing with soap']],
  ['Cover coughs', 'Cough or sneeze into a tissue or your elbow.', ['vs', ['Hands', 'Spreads germs'], ['Elbow', 'Safer']]],
  ['Teeth', 'Brush twice a day with fluoride toothpaste and visit a dentist when advised.', ['cycle', 'Morning brush', 'Day', 'Night brush', 'Sleep']]],
  [['Wash hands with soap for at least…', '20 seconds', '2 seconds', '1 hour'], ['A better place to cough is…', 'Your elbow', 'Your palm', 'The food']]],
 ['Sitting and screens', [
  ['Screen height', 'Keep the top of the screen near eye level and about an arm’s length away.', ['flow', 'Eye level', 'Arm’s length']],
  ['Support your back', 'Sit back in the chair with feet flat. No single posture is right all day.', ['grid', 'Back supported', 'Feet flat', 'Shoulders easy', 'Change often']],
  ['Move often', 'Stand, stretch or walk for a few minutes every half hour to hour.', ['cycle', 'Work', 'Stand', 'Stretch', 'Return']],
  ['Bright, not glaring', 'Reduce reflections and match screen brightness to the room.', ['vs', ['Glare', 'Tired eyes'], ['Even light', 'Comfort']]]],
  [['The top of a screen should be near…', 'Eye level', 'Knee level', 'The ceiling'], ['The best posture habit is to…', 'Change position often', 'Freeze all day', 'Never stand']]],
 ['Food and water', [
  ['Variety', 'Include vegetables, fruit, whole grains and a source of protein across the day.', ['grid', 'Vegetables', 'Fruit', 'Whole grains', 'Protein']],
  ['Drink regularly', 'Needs vary with heat, activity and health. Thirst and pale yellow urine are useful guides. Follow any limit your doctor has set.', ['flow', 'Thirsty?', 'Drink water']],
  ['Safe food', 'Keep cooked food covered, refrigerate leftovers promptly and reheat thoroughly.', ['flow', 'Cook well', 'Cover', 'Chill soon']],
  ['Check-ups', 'Routine health checks can find some problems early. Ask a doctor which suit your age.', ['cycle', 'Check', 'Learn', 'Act', 'Follow up']]],
  [['Water needs…', 'Vary between people and days', 'Are identical for everyone', 'Are zero in summer'], ['Leftovers should be…', 'Refrigerated promptly', 'Left out overnight', 'Never covered']]]]);

add('career', '💼', 'Work & Study', 'Career and Interviews', 'Prepare, apply and grow.', [
 ['Know your direction', [
  ['Strengths and interests', 'List what you do well, what you enjoy and what people will pay for. Look where they overlap.', ['stack', 'Enjoy', 'Do well', 'Needed by others']],
  ['Ask people', 'Talk to someone doing the job about a normal day.', ['flow', 'Find a person', 'Ask questions', 'Learn']],
  ['Skill gaps', 'Compare job adverts with your skills and pick one gap to close.', ['flow', 'Read adverts', 'Spot gap', 'Learn it']],
  ['Show work', 'A small project or portfolio proves more than a claim.', ['vs', ['Claim', 'I can design'], ['Proof', 'Here are three designs']]]],
  [['A good way to learn about a job is to…', 'Talk to someone who does it', 'Guess', 'Read only its title'], ['Strong evidence of a skill is…', 'Work you can show', 'A loud claim', 'A long name']]],
 ['Resume and application', [
  ['Keep it short', 'For early careers, one page is often enough. Put the most relevant items first.', ['stack', 'Summary', 'Experience and projects', 'Education and skills']],
  ['Show results', 'Write what changed because of your work, with numbers if they are true.', ['vs', ['Weak', 'Handled stock'], ['Better', 'Cut stock errors by half']]],
  ['Match the role', 'Use the advert’s key needs where they honestly apply to you.', ['flow', 'Read advert', 'Match facts', 'Send']],
  ['Beware job scams', 'Be wary of anyone who asks you to pay for a job or interview.', ['vs', ['Pay first?', 'Warning sign'], ['Verify', 'Official website']]]],
  [['Results on a resume should be…', 'True and specific', 'Invented', 'Hidden'], ['A “job” that asks you to pay first is…', 'A warning sign', 'Normal everywhere', 'A promotion']]],
 ['The interview', [
  ['Research', 'Learn what the organisation does and prepare two questions to ask.', ['flow', 'Research', 'Practise', 'Ask']],
  ['STAR answers', 'Describe the Situation, your Task, the Action you took and the Result.', ['flow', 'Situation', 'Task', 'Action', 'Result']],
  ['Not knowing', 'Say so honestly and explain how you would find out.', ['vs', ['Bluff', 'Easy to spot'], ['Honest', 'Shows approach']]],
  ['Afterwards', 'Send a short thank-you and note what to improve.', ['cycle', 'Interview', 'Reflect', 'Improve', 'Next one']]],
  [['The A in STAR means…', 'Action', 'Age', 'Address'], ['If you do not know an answer…', 'Be honest and say how you would find out', 'Make up facts', 'Leave the room']]]]);

add('speak', '🎤', 'Work & Study', 'Public Speaking', 'Speak with less fear.', [
 ['Plan the talk', [
  ['One message', 'Decide the single idea you want people to remember.', ['big', '1', 'main message']],
  ['Three parts', 'Open with why it matters, give up to three points and close with an action.', ['flow', 'Opening', '3 points', 'Close']],
  ['Know the audience', 'Ask what they already know and what they need.', ['grid', 'Who?', 'Know what?', 'Need what?', 'How long?']],
  ['Use stories', 'A short real example helps an idea stick.', ['flow', 'Point', 'Example', 'Point again']]],
  [['A talk should have…', 'A clear main message', 'Every fact you know', 'No ending'], ['Examples help because they…', 'Make ideas easier to remember', 'Use up time only', 'Hide the point']]],
 ['Manage nerves', [
  ['Nerves are normal', 'A fast heart means your body is preparing. You can be nervous and still speak well.', ['vs', ['Panic view', 'Something is wrong'], ['Calm view', 'I am getting ready']]],
  ['Practise aloud', 'Rehearse standing up, with a timer, a few times.', ['cycle', 'Rehearse', 'Record', 'Listen', 'Fix']],
  ['Learn the opening', 'Knowing your first lines well helps you through the hardest moment.', ['flow', 'Breathe', 'First line', 'Flow']],
  ['Pause', 'A pause feels long to you and natural to listeners.', ['big', 'Pause', 'it gives everyone time']]],
  [['Rehearsal works best…', 'Aloud', 'Only in your head', 'After the talk'], ['Which part is worth knowing very well?', 'The opening', 'The page numbers', 'Nothing']]],
 ['Deliver it', [
  ['Look around', 'Speak to one person for a sentence, then another.', ['cycle', 'Left', 'Middle', 'Right', 'Back']],
  ['Slides support you', 'Use few words and large text. Do not read paragraphs aloud.', ['vs', ['Crowded', 'They read'], ['Simple', 'They listen']]],
  ['Questions', 'Listen fully, repeat the question, answer briefly.', ['flow', 'Listen', 'Repeat', 'Answer']],
  ['End clearly', 'Restate your message, say thank you and stop.', ['flow', 'Summary', 'Thank you']]],
  [['Good slides have…', 'Few, large words', 'Full paragraphs', 'Tiny text'], ['Before answering a question…', 'Listen to all of it', 'Interrupt', 'Change the topic']]]]);

add('anger', '🔥', 'Mind', 'Manage Anger', 'Feel it without causing harm.', [
 ['Notice the signal', [
  ['Anger is information', 'It may point to unfairness, hurt or a crossed limit. The feeling is allowed; harm is not.', ['vs', ['Feeling', 'Allowed'], ['Hurting others', 'Not allowed']]],
  ['Body warnings', 'Hot face, clenched jaw and a raised voice often come first.', ['grid', 'Hot face', 'Tight jaw', 'Fast heart', 'Loud voice']],
  ['Triggers', 'Hunger, tiredness and stress make sparks catch faster.', ['stack', 'Outburst', 'Trigger', 'Tired or stressed']],
  ['Name it', 'Saying “I am getting angry” creates a little space.', ['flow', 'Notice', 'Name', 'Choose']]],
  [['An early sign of anger can be…', 'A clenched jaw', 'Deep sleep', 'Calm breathing'], ['Which can make anger flare faster?', 'Tiredness', 'Good rest', 'A quiet walk']]],
 ['Cool down', [
  ['Step away', 'Say you need a few minutes and that you will return.', ['flow', 'Say it', 'Step away', 'Come back']],
  ['Breathe and move', 'Slow breaths and a walk help the body settle.', ['cycle', 'Breathe out', 'Walk', 'Settle', 'Return']],
  ['Delay messages', 'Write it if you must, but do not send it yet.', ['vs', ['Send now', 'Regret'], ['Wait', 'Edit calmly']]],
  ['Check the story', 'Ask what else could explain what happened.', ['flow', 'First story', 'Other reasons?', 'Fairer view']]],
  [['An angry message is best…', 'Held back until calm', 'Sent to everyone', 'Written in capitals'], ['When stepping away, also say…', 'That you will return', 'Nothing ever', 'An insult']]],
 ['Speak after', [
  ['Say the need', '“I need to finish speaking” is clearer than shouting.', ['flow', 'When this happens', 'I feel', 'I need']],
  ['Solve it', 'Agree one change that would help next time.', ['cycle', 'Talk', 'Agree', 'Try', 'Review']],
  ['Repair', 'If you hurt someone, apologise for your action.', ['flow', 'Own it', 'Apologise', 'Change']],
  ['Get help', 'If anger leads to threats or violence, seek professional help. If anyone is in danger, call 112.', ['big', '112', 'if someone is in danger']]],
  [['After calming down, it helps to…', 'State your need clearly', 'Restart the shouting', 'Pretend forever'], ['Anger that leads to violence…', 'Needs professional help', 'Is normal to ignore', 'Fixes problems']]]]);

add('relations', '❤️', 'Life', 'Stronger Relationships', 'Care, limits and repair.', [
 ['Give attention', [
  ['Small moments', 'Bonds are built in ordinary moments: a question, a smile, a shared tea.', ['grid', 'Ask', 'Notice', 'Share', 'Thank']],
  ['Be present', 'Put the phone down when someone is telling you something.', ['vs', ['Half listening', 'Feels ignored'], ['Present', 'Feels valued']]],
  ['Make time', 'A regular walk or call keeps friendships alive.', ['cycle', 'Plan', 'Meet', 'Enjoy', 'Repeat']],
  ['Celebrate', 'Show real interest in their good news.', ['flow', 'Good news', 'Ask more', 'Share joy']]],
  [['Bonds mostly grow through…', 'Regular small moments', 'One grand gift', 'Silence'], ['When someone shares good news…', 'Show interest', 'Change the subject', 'Compete']]],
 ['Healthy limits', [
  ['Boundaries', 'A boundary says what you will and will not accept, stated calmly.', ['flow', 'Know limit', 'Say it', 'Keep it']],
  ['Respect theirs', 'Others may say no too. Accept it without pressure.', ['vs', ['Pressure', 'Resentment'], ['Respect', 'Trust']]],
  ['Privacy', 'Closeness does not require sharing passwords or being tracked.', ['grid', 'Own space', 'Own friends', 'Own phone', 'Own choices']],
  ['Warning signs', 'Fear, control, threats or violence are not normal. Reach trusted people or call 112 if in danger.', ['big', '112', 'in immediate danger']]],
  [['A healthy boundary is…', 'Stated calmly and kept', 'A threat', 'A secret test'], ['Controlling behaviour and threats are…', 'Warning signs', 'Proof of love', 'Nothing to mention']]],
 ['Repair after conflict', [
  ['Conflict happens', 'Disagreeing does not end a relationship. How you repair it matters.', ['cycle', 'Disagree', 'Cool', 'Repair', 'Reconnect']],
  ['Start softly', 'Begin with a concern, not an attack.', ['vs', ['Harsh', 'You never care'], ['Soft', 'I miss our time']]],
  ['Team view', 'Treat it as both of you against the problem.', ['flow', 'Me against you', 'Us against the problem']],
  ['Outside help', 'A counsellor can help when the same fight keeps returning.', ['flow', 'Same fight', 'Counsellor', 'New ways']]],
  [['A soft start begins with…', 'A concern stated gently', 'An insult', 'A list of old faults'], ['Repeated fights may benefit from…', 'A counsellor', 'Ignoring each other for years', 'Shouting more']]]]);

add('parent', '👨‍👩‍👧', 'Life', 'Parenting Basics', 'Warmth with clear limits.', [
 ['Connect first', [
  ['Daily attention', 'A few minutes of full attention helps a child feel secure.', ['flow', 'Phone down', 'Join their play', 'Listen']],
  ['Name feelings', '“You are upset that play is over.” Naming a feeling helps a child manage it.', ['cycle', 'Feeling', 'Name it', 'Comfort', 'Guide']],
  ['Praise effort', 'Say what they did: “You kept trying with that puzzle.”', ['vs', ['Vague', 'Good child'], ['Specific', 'You kept trying']]],
  ['Be the model', 'Children copy how adults handle anger, screens and apologies.', ['flow', 'You do', 'They see', 'They copy']]],
  [['Useful praise describes…', 'What the child did', 'Only looks', 'Other children’s faults'], ['Children learn a lot by…', 'Watching adults', 'Being ignored', 'Being shamed']]],
 ['Clear limits', [
  ['Few clear rules', 'Keep rules simple, explain why and apply them steadily.', ['stack', 'Rule', 'Reason', 'Consistency']],
  ['Offer choices', '“Blue shirt or green?” gives some control within your limit.', ['vs', ['Order', 'Struggle'], ['Choice', 'Cooperation']]],
  ['No hitting', 'Physical punishment and humiliation harm children. Use calm consequences instead.', ['flow', 'Stay calm', 'State limit', 'Follow through']],
  ['Repair', 'If you shout, apologise. It shows how to make things right.', ['flow', 'Lose temper', 'Apologise', 'Reconnect']]],
  [['A good limit is…', 'Clear and consistent', 'Different every hour', 'Enforced by hitting'], ['If you shout at a child, you can…', 'Apologise and reconnect', 'Blame them forever', 'Never speak of it']]],
 ['Screens and study', [
  ['Family screen plan', 'Agree times and places without screens, for adults too.', ['grid', 'Meals', 'Bedroom', 'Study', 'Family time']],
  ['Online safety', 'Talk openly so a child will tell you if something online worries them.', ['flow', 'Talk often', 'Stay calm', 'They tell you']],
  ['Study space', 'A regular time and quiet spot help more than long lectures.', ['flow', 'Same time', 'Quiet place', 'Short breaks']],
  ['Their own pace', 'Compare a child with their earlier self, and ask for advice if you are worried about development.', ['vs', ['Comparing others', 'Pressure'], ['Own progress', 'Encouragement']]]],
  [['A screen plan works better when…', 'Adults follow it too', 'Only children follow it', 'It changes daily'], ['A child worried by something online should feel…', 'Safe to tell you', 'Afraid of you', 'Ashamed']]]]);

add('safety', '🛡️', 'Money & Tech', 'Stay Safe Online', 'Avoid common traps.', [
 ['Strong accounts', [
  ['Long and unique', 'Use a different long passphrase for important accounts. A password manager can help.', ['vs', ['Weak', 'name123'], ['Stronger', 'Four random words']]],
  ['Two-step login', 'Turn on a second check so a stolen password is not enough.', ['flow', 'Password', 'Second check', 'Account']],
  ['Never share OTP', 'A bank will not need you to read out your OTP or PIN to a caller.', ['big', 'OTP', 'keep it to yourself']],
  ['Updates', 'Install updates; many of them fix security holes.', ['cycle', 'Update', 'Protected', 'New flaw', 'Update']]],
  [['Your OTP should be…', 'Kept private', 'Read to callers', 'Posted online'], ['Two-step login helps because…', 'A password alone is not enough to get in', 'It removes passwords from banks', 'It speeds up the phone']]],
 ['Spot scams', [
  ['Pressure', 'Scammers create fear or excitement so you act before thinking.', ['grid', 'Urgent!', 'Prize!', 'Blocked!', 'Secret!']],
  ['Digital arrest is fake', 'Police do not arrest people over a video call or ask for money to clear a case. Hang up.', ['flow', 'Scary call', 'Hang up', 'Report']],
  ['Check links and QR', 'You scan or enter a PIN to pay, not to receive money.', ['vs', ['Enter PIN', 'Money goes out'], ['Receive', 'No PIN needed']]],
  ['Report fast', 'In India call 1930 for online money fraud, and tell your bank at once.', ['big', '1930', 'cyber fraud helpline']]],
  [['To receive money by UPI you…', 'Do not need to enter your PIN', 'Must share your PIN', 'Must send money first'], ['A caller threatens “digital arrest”. You should…', 'Hang up and report', 'Pay quickly', 'Share your screen']]],
 ['Protect your privacy', [
  ['Think before posting', 'Posts can be copied even after you delete them.', ['flow', 'Post', 'Copy', 'Hard to remove']],
  ['App permissions', 'Allow only what an app needs to do its job.', ['vs', ['Torch app', 'Wants contacts?'], ['You', 'Deny']]],
  ['Public Wi-Fi', 'Avoid sensitive tasks on networks you do not trust.', ['flow', 'Public network', 'Wait for a safer one']],
  ['Back up', 'Keep copies of important photos and files in a second place.', ['cycle', 'Save', 'Copy', 'Check', 'Repeat']]],
  [['A torch app asking for contacts is…', 'Suspicious', 'Expected', 'Required by law'], ['A backup is…', 'A second copy of your files', 'A stronger battery', 'A new password']]]]);
})();
