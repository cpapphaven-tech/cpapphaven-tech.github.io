(function () {
  'use strict';

  const KEY = 'pmg_vocabulary_daily_v1';
  const WORDS = [
    { id: 'adaptable', word: 'adaptable', pronunciation: '/əˈdæptəbəl/', part: 'adjective', meaning: 'Able to adjust easily to new conditions or situations.', example: 'An adaptable learner can find a new way when a plan changes.', category: 'Character', level: 'Intermediate' },
    { id: 'articulate', word: 'articulate', pronunciation: '/ɑːrˈtɪkjələt/', part: 'adjective', meaning: 'Able to express ideas clearly and effectively.', example: 'She gave an articulate answer during the discussion.', category: 'Communication', level: 'Advanced' },
    { id: 'cautious', word: 'cautious', pronunciation: '/ˈkɔːʃəs/', part: 'adjective', meaning: 'Careful to avoid possible danger, mistakes, or problems.', example: 'He was cautious when crossing the busy street.', category: 'Everyday', level: 'Beginner' },
    { id: 'curious', word: 'curious', pronunciation: '/ˈkjʊriəs/', part: 'adjective', meaning: 'Eager to learn, know, or understand something.', example: 'A curious mind keeps asking thoughtful questions.', category: 'Character', level: 'Beginner' },
    { id: 'diligent', word: 'diligent', pronunciation: '/ˈdɪlɪdʒənt/', part: 'adjective', meaning: 'Steady and careful in doing work or a task.', example: 'Her diligent practice helped her improve each week.', category: 'Work & study', level: 'Intermediate' },
    { id: 'eloquent', word: 'eloquent', pronunciation: '/ˈeləkwənt/', part: 'adjective', meaning: 'Fluent or persuasive in speaking or writing.', example: 'His eloquent note expressed exactly how he felt.', category: 'Communication', level: 'Advanced' },
    { id: 'empathy', word: 'empathy', pronunciation: '/ˈempəθi/', part: 'noun', meaning: 'The ability to understand and share another person’s feelings.', example: 'Listening with empathy can help a friend feel understood.', category: 'Feelings', level: 'Intermediate' },
    { id: 'flourish', word: 'flourish', pronunciation: '/ˈflɜːrɪʃ/', part: 'verb', meaning: 'To grow or develop in a healthy, successful way.', example: 'These plants flourish in the sunny window.', category: 'Nature', level: 'Intermediate' },
    { id: 'grateful', word: 'grateful', pronunciation: '/ˈɡreɪtfəl/', part: 'adjective', meaning: 'Feeling or showing appreciation for something received.', example: 'I am grateful for your help with the project.', category: 'Feelings', level: 'Beginner' },
    { id: 'humble', word: 'humble', pronunciation: '/ˈhʌmbəl/', part: 'adjective', meaning: 'Not overly proud; showing a modest view of one’s importance.', example: 'Despite the award, he remained humble and kind.', category: 'Character', level: 'Intermediate' },
    { id: 'immerse', word: 'immerse', pronunciation: '/ɪˈmɜːrs/', part: 'verb', meaning: 'To become deeply involved in an activity or experience.', example: 'She likes to immerse herself in a good book.', category: 'Learning', level: 'Intermediate' },
    { id: 'inevitable', word: 'inevitable', pronunciation: '/ɪnˈevɪtəbəl/', part: 'adjective', meaning: 'Certain to happen and not possible to avoid.', example: 'With dark clouds overhead, the rain seemed inevitable.', category: 'Everyday', level: 'Advanced' },
    { id: 'insightful', word: 'insightful', pronunciation: '/ˈɪnsaɪtfəl/', part: 'adjective', meaning: 'Showing a clear and deep understanding of something.', example: 'The book offered an insightful look at how habits form.', category: 'Learning', level: 'Advanced' },
    { id: 'luminous', word: 'luminous', pronunciation: '/ˈluːmɪnəs/', part: 'adjective', meaning: 'Giving off or reflecting a soft, steady light.', example: 'The luminous moon lit the path across the garden.', category: 'Nature', level: 'Advanced' },
    { id: 'mindful', word: 'mindful', pronunciation: '/ˈmaɪndfəl/', part: 'adjective', meaning: 'Paying careful attention to the present moment or to others.', example: 'Be mindful of the time when you plan your day.', category: 'Character', level: 'Intermediate' },
    { id: 'novice', word: 'novice', pronunciation: '/ˈnɑːvɪs/', part: 'noun', meaning: 'A person who is new to an activity or subject.', example: 'As a novice gardener, he started with easy herbs.', category: 'Learning', level: 'Intermediate' },
    { id: 'nurture', word: 'nurture', pronunciation: '/ˈnɜːrtʃər/', part: 'verb', meaning: 'To care for and encourage the growth or development of something.', example: 'Good teachers nurture a student’s interest in reading.', category: 'Character', level: 'Intermediate' },
    { id: 'optimistic', word: 'optimistic', pronunciation: '/ˌɑːptɪˈmɪstɪk/', part: 'adjective', meaning: 'Hopeful and confident about what may happen.', example: 'We are optimistic that the weather will clear by noon.', category: 'Feelings', level: 'Beginner' },
    { id: 'persevere', word: 'persevere', pronunciation: '/ˌpɜːrsəˈvɪr/', part: 'verb', meaning: 'To continue trying despite difficulty or delay.', example: 'If you persevere with your practice, the steps get easier.', category: 'Character', level: 'Intermediate' },
    { id: 'precise', word: 'precise', pronunciation: '/prɪˈsaɪs/', part: 'adjective', meaning: 'Exact and accurate, with no unnecessary detail.', example: 'Please give a precise time for the appointment.', category: 'Work & study', level: 'Intermediate' },
    { id: 'resilient', word: 'resilient', pronunciation: '/rɪˈzɪliənt/', part: 'adjective', meaning: 'Able to recover or adapt after difficulty.', example: 'The resilient team learned from the setback and tried again.', category: 'Character', level: 'Advanced' },
    { id: 'resourceful', word: 'resourceful', pronunciation: '/rɪˈsɔːrsfəl/', part: 'adjective', meaning: 'Good at finding clever ways to solve problems.', example: 'A resourceful cook can make a meal from simple ingredients.', category: 'Character', level: 'Advanced' },
    { id: 'serene', word: 'serene', pronunciation: '/səˈriːn/', part: 'adjective', meaning: 'Calm, peaceful, and untroubled.', example: 'The lake looked serene in the early morning light.', category: 'Feelings', level: 'Intermediate' },
    { id: 'subtle', word: 'subtle', pronunciation: '/ˈsʌtəl/', part: 'adjective', meaning: 'Not obvious or easy to notice; delicate or understated.', example: 'There was a subtle change in the color of the sky.', category: 'Everyday', level: 'Advanced' },
    { id: 'thrive', word: 'thrive', pronunciation: '/θraɪv/', part: 'verb', meaning: 'To grow, develop, or do very well.', example: 'Many herbs thrive when they get plenty of sunlight.', category: 'Nature', level: 'Beginner' },
    { id: 'vibrant', word: 'vibrant', pronunciation: '/ˈvaɪbrənt/', part: 'adjective', meaning: 'Full of energy, life, or bright color.', example: 'The market was vibrant with music and bright fabrics.', category: 'Everyday', level: 'Intermediate' },
    { id: 'wander', word: 'wander', pronunciation: '/ˈwɑːndər/', part: 'verb', meaning: 'To walk or move around without a fixed route or destination.', example: 'We took time to wander through the old town.', category: 'Nature', level: 'Beginner' },
    { id: 'weary', word: 'weary', pronunciation: '/ˈwɪri/', part: 'adjective', meaning: 'Very tired, especially after effort or worry.', example: 'After a long journey, the weary travelers rested.', category: 'Feelings', level: 'Intermediate' },
    { id: 'genuine', word: 'genuine', pronunciation: '/ˈdʒenjuɪn/', part: 'adjective', meaning: 'Real, sincere, and not false or pretended.', example: 'Her genuine smile made the new student feel welcome.', category: 'Character', level: 'Intermediate' },
    { id: 'elevate', word: 'elevate', pronunciation: '/ˈeləveɪt/', part: 'verb', meaning: 'To raise something to a higher level or position.', example: 'A short walk can elevate your mood.', category: 'Everyday', level: 'Intermediate' },
    { id: 'concise', word: 'concise', pronunciation: '/kənˈsaɪs/', part: 'adjective', meaning: 'Brief but clear, using only the words needed.', example: 'Keep your meeting notes concise and easy to scan.', category: 'Communication', level: 'Advanced' },
    { id: 'contemplate', word: 'contemplate', pronunciation: '/ˈkɑːntəmpleɪt/', part: 'verb', meaning: 'To think carefully and for a long time about something.', example: 'She took a quiet moment to contemplate her next step.', category: 'Learning', level: 'Advanced' },
    { id: 'determined', word: 'determined', pronunciation: '/dɪˈtɜːrmɪnd/', part: 'adjective', meaning: 'Having made a firm decision and resolved to follow it.', example: 'He was determined to finish the book before the weekend.', category: 'Character', level: 'Beginner' },
    { id: 'efficient', word: 'efficient', pronunciation: '/ɪˈfɪʃənt/', part: 'adjective', meaning: 'Working well without wasting time, effort, or resources.', example: 'A simple checklist is an efficient way to remember tasks.', category: 'Work & study', level: 'Intermediate' },
    { id: 'generous', word: 'generous', pronunciation: '/ˈdʒenərəs/', part: 'adjective', meaning: 'Willing to give or share more than is expected.', example: 'It was generous of them to share their lunch.', category: 'Character', level: 'Beginner' },
    { id: 'harmony', word: 'harmony', pronunciation: '/ˈhɑːrməni/', part: 'noun', meaning: 'A pleasing combination or a peaceful state of agreement.', example: 'The different instruments played together in harmony.', category: 'Feelings', level: 'Intermediate' },
    { id: 'journey', word: 'journey', pronunciation: '/ˈdʒɜːrni/', part: 'noun', meaning: 'The act of traveling from one place to another; a process of change.', example: 'Learning a new skill is a journey made of small steps.', category: 'Everyday', level: 'Beginner' },
    { id: 'maintain', word: 'maintain', pronunciation: '/meɪnˈteɪn/', part: 'verb', meaning: 'To keep something in good condition or continue it over time.', example: 'She uses a calendar to maintain a regular study routine.', category: 'Work & study', level: 'Intermediate' },
    { id: 'observe', word: 'observe', pronunciation: '/əbˈzɜːrv/', part: 'verb', meaning: 'To watch carefully, especially to learn or notice something.', example: 'Take a moment to observe how the leaves move in the wind.', category: 'Learning', level: 'Intermediate' },
    { id: 'transform', word: 'transform', pronunciation: '/trænsˈfɔːrm/', part: 'verb', meaning: 'To change something completely, often in a positive way.', example: 'A little daily practice can transform your confidence.', category: 'Everyday', level: 'Intermediate' },
    { id: 'appointment', word: 'appointment', part: 'noun', meaning: 'A planned time to meet someone or receive a service.', example: 'I made an appointment with the dentist for Friday.', category: 'Everyday', level: 'Beginner' },
    { id: 'advice', word: 'advice', part: 'noun', meaning: 'A helpful idea offered to guide a choice or action.', example: 'My sister gave me useful advice before the interview.', category: 'Communication', level: 'Intermediate' },
    { id: 'choice', word: 'choice', part: 'noun', meaning: 'An act of selecting one thing from two or more possibilities.', example: 'We have a choice between walking and taking the bus.', category: 'Everyday', level: 'Beginner' },
    { id: 'effort', word: 'effort', part: 'noun', meaning: 'The energy and work someone puts into doing something.', example: 'A little effort each day helped him build a steady habit.', category: 'Character', level: 'Intermediate' },
    { id: 'habit', word: 'habit', part: 'noun', meaning: 'Something a person does regularly, often without thinking about it.', example: 'Reading before bed became a relaxing habit.', category: 'Everyday', level: 'Beginner' },
    { id: 'goal', word: 'goal', part: 'noun', meaning: 'A result that someone hopes to reach.', example: 'Her goal is to speak with more confidence at work.', category: 'Learning', level: 'Beginner' },
    { id: 'skill', word: 'skill', part: 'noun', meaning: 'An ability that improves through learning and practice.', example: 'Cooking is a useful skill to learn.', category: 'Work & study', level: 'Beginner' },
    { id: 'moment', word: 'moment', part: 'noun', meaning: 'A short period of time.', example: 'Please wait a moment while I check the schedule.', category: 'Everyday', level: 'Beginner' },
    { id: 'reply', word: 'reply', part: 'noun', meaning: 'An answer given to a question or message.', example: 'I received a quick reply to my email.', category: 'Communication', level: 'Beginner' },
    { id: 'result', word: 'result', part: 'noun', meaning: 'The outcome that follows an action or event.', example: 'The result of their teamwork was a successful event.', category: 'Learning', level: 'Intermediate' },
    { id: 'schedule', word: 'schedule', part: 'noun', meaning: 'A plan that shows when activities are set to happen.', example: 'I checked the bus schedule before leaving home.', category: 'Work & study', level: 'Intermediate' },
    { id: 'mistake', word: 'mistake', part: 'noun', meaning: 'An action or idea that is not correct.', example: 'She noticed a small mistake and fixed it before sending the form.', category: 'Learning', level: 'Beginner' },
    { id: 'success', word: 'success', part: 'noun', meaning: 'The achievement of something that was planned or hoped for.', example: 'Finishing the course was a success for the whole group.', category: 'Character', level: 'Intermediate' },
    { id: 'reason', word: 'reason', part: 'noun', meaning: 'An explanation for why something happens or is done.', example: 'He gave a clear reason for changing the meeting time.', category: 'Learning', level: 'Beginner' },
    { id: 'option', word: 'option', part: 'noun', meaning: 'One possible choice among several.', example: 'Taking the train is another option for the trip.', category: 'Everyday', level: 'Intermediate' },
    { id: 'neighbor', word: 'neighbor', part: 'noun', meaning: 'A person who lives near another person or place.', example: 'Our neighbor helped carry the boxes inside.', category: 'Everyday', level: 'Beginner' },
    { id: 'customer', word: 'customer', part: 'noun', meaning: 'A person who pays for goods or services.', example: 'The customer asked whether the store had another size.', category: 'Work & study', level: 'Beginner' },
    { id: 'trip', word: 'trip', part: 'noun', meaning: 'A journey to a place, usually for a short time.', example: 'We packed light clothes for our weekend trip.', category: 'Everyday', level: 'Beginner' },
    { id: 'meeting', word: 'meeting', part: 'noun', meaning: 'A planned time when people gather to talk or work together.', example: 'The team shared its ideas during the morning meeting.', category: 'Work & study', level: 'Beginner' },
    { id: 'audience', word: 'audience', part: 'noun', meaning: 'A group of people watching or listening to a presentation.', example: 'The audience listened closely to the speaker.', category: 'Communication', level: 'Intermediate' },
    { id: 'balance', word: 'balance', part: 'noun', meaning: 'A steady state in which different needs or parts are managed well.', example: 'She tries to keep a balance between work and rest.', category: 'Character', level: 'Intermediate' },
    { id: 'benefit', word: 'benefit', part: 'noun', meaning: 'A helpful or valuable result.', example: 'One benefit of walking is that it gives you time to think.', category: 'Learning', level: 'Intermediate' },
    { id: 'challenge', word: 'challenge', part: 'noun', meaning: 'A task or situation that needs effort and skill.', example: 'Learning a new language can be a fun challenge.', category: 'Character', level: 'Intermediate' },
    { id: 'chance', word: 'chance', part: 'noun', meaning: 'A possibility that something may happen.', example: 'There is a good chance the weather will stay sunny.', category: 'Everyday', level: 'Beginner' },
    { id: 'community', word: 'community', part: 'noun', meaning: 'People connected by the place where they live or an interest they share.', example: 'The community gathered in the park for a music night.', category: 'Everyday', level: 'Intermediate' },
    { id: 'conversation', word: 'conversation', part: 'noun', meaning: 'A talk in which people share ideas or information.', example: 'We had a friendly conversation while waiting for the train.', category: 'Communication', level: 'Beginner' },
    { id: 'direction', word: 'direction', part: 'noun', meaning: 'A path to follow or an instruction about where to go.', example: 'The map showed the direction to the museum.', category: 'Everyday', level: 'Beginner' },
    { id: 'energy', word: 'energy', part: 'noun', meaning: 'The strength or power needed to be active or do work.', example: 'A good night of sleep gave him energy for the hike.', category: 'Nature', level: 'Beginner' },
    { id: 'experience', word: 'experience', part: 'noun', meaning: 'Knowledge or ability gained by doing or seeing things.', example: 'Her experience helped the new team solve the problem.', category: 'Learning', level: 'Intermediate' },
    { id: 'feature', word: 'feature', part: 'noun', meaning: 'A noticeable or useful part of something.', example: 'The best feature of the app is its simple search.', category: 'Technology', level: 'Intermediate' },
    { id: 'focus', word: 'focus', part: 'noun', meaning: 'Close attention given to one person, task, or idea.', example: 'The quiet room helped him keep his focus on the book.', category: 'Learning', level: 'Intermediate' },
    { id: 'growth', word: 'growth', part: 'noun', meaning: 'A process of becoming larger, stronger, or more developed.', example: 'Daily practice supported her growth as a musician.', category: 'Learning', level: 'Intermediate' },
    { id: 'knowledge', word: 'knowledge', part: 'noun', meaning: 'Information and understanding gained through learning.', example: 'The course gave him the knowledge to use the new tools.', category: 'Learning', level: 'Intermediate' },
    { id: 'memory', word: 'memory', part: 'noun', meaning: 'The ability to keep information and bring it back to mind.', example: 'The song brought back a happy memory from school.', category: 'Learning', level: 'Intermediate' },
    { id: 'opinion', word: 'opinion', part: 'noun', meaning: 'A view or belief that someone has about a subject.', example: 'Everyone had a chance to share an opinion at the meeting.', category: 'Communication', level: 'Beginner' },
    { id: 'purpose', word: 'purpose', part: 'noun', meaning: 'The reason something is done or the result it is meant to achieve.', example: 'The purpose of the sign is to help visitors find the entrance.', category: 'Learning', level: 'Intermediate' },
    { id: 'quality', word: 'quality', part: 'noun', meaning: 'A feature that describes how good or useful something is.', example: 'Careful work improved the quality of the final report.', category: 'Work & study', level: 'Intermediate' },
    { id: 'responsibility', word: 'responsibility', part: 'noun', meaning: 'A duty or task that someone is expected to take care of.', example: 'It is my responsibility to water the plants this week.', category: 'Character', level: 'Intermediate' },
    { id: 'solution', word: 'solution', part: 'noun', meaning: 'An answer or method that helps fix a problem.', example: 'They found a simple solution to the parking problem.', category: 'Learning', level: 'Intermediate' },
    { id: 'suggestion', word: 'suggestion', part: 'noun', meaning: 'An idea offered for someone to consider.', example: 'Her suggestion made the instructions easier to follow.', category: 'Communication', level: 'Intermediate' },
    { id: 'support', word: 'support', part: 'noun', meaning: 'Help or encouragement given to someone.', example: 'His friends offered support while he studied for the test.', category: 'Feelings', level: 'Beginner' },
    { id: 'truth', word: 'truth', part: 'noun', meaning: 'Something that matches the facts or what really happened.', example: 'She told the truth about how the window broke.', category: 'Communication', level: 'Intermediate' },
    { id: 'agreement', word: 'agreement', part: 'noun', meaning: 'A shared decision or understanding between people.', example: 'They reached an agreement about the project schedule.', category: 'Communication', level: 'Intermediate' },
    { id: 'action', word: 'action', part: 'noun', meaning: 'Something that a person does.', example: 'A small action can make a big difference to a neighbor.', category: 'Everyday', level: 'Beginner' },
    { id: 'achieve', word: 'achieve', part: 'verb', meaning: 'To reach a goal through effort or skill.', example: 'She practiced every week to achieve her goal.', category: 'Character', level: 'Intermediate' },
    { id: 'arrange', word: 'arrange', part: 'verb', meaning: 'To put things in order or plan how something will happen.', example: 'We arranged the chairs in a circle before the class.', category: 'Work & study', level: 'Intermediate' },
    { id: 'attend', word: 'attend', part: 'verb', meaning: 'To be present at an event, class, or meeting.', example: 'He will attend the workshop on Saturday.', category: 'Work & study', level: 'Beginner' },
    { id: 'avoid', word: 'avoid', part: 'verb', meaning: 'To stay away from something or prevent it from happening.', example: 'They left early to avoid the evening traffic.', category: 'Everyday', level: 'Intermediate' },
    { id: 'borrow', word: 'borrow', part: 'verb', meaning: 'To use something that belongs to someone else and return it later.', example: 'May I borrow your pen for a moment?', category: 'Everyday', level: 'Beginner' },
    { id: 'compare', word: 'compare', part: 'verb', meaning: 'To look at two or more things and notice how they are alike or different.', example: 'We compared the two maps before choosing a route.', category: 'Learning', level: 'Intermediate' },
    { id: 'decide', word: 'decide', part: 'verb', meaning: 'To choose what to do after thinking about the possibilities.', example: 'They decided to meet at the café after work.', category: 'Everyday', level: 'Beginner' },
    { id: 'describe', word: 'describe', part: 'verb', meaning: 'To explain what a person, place, or thing is like.', example: 'Can you describe the bag you left on the bus?', category: 'Communication', level: 'Beginner' },
    { id: 'encourage', word: 'encourage', part: 'verb', meaning: 'To give someone confidence or support to keep trying.', example: 'The coach encouraged the team to try again.', category: 'Feelings', level: 'Intermediate' },
    { id: 'expect', word: 'expect', part: 'verb', meaning: 'To think that something is likely to happen.', example: 'We expect the delivery to arrive this afternoon.', category: 'Everyday', level: 'Intermediate' },
    { id: 'improve', word: 'improve', part: 'verb', meaning: 'To make something better or become better over time.', example: 'Short daily lessons can improve your reading skills.', category: 'Learning', level: 'Beginner' },
    { id: 'include', word: 'include', part: 'verb', meaning: 'To have someone or something as part of a group or whole.', example: 'Please include your phone number on the form.', category: 'Everyday', level: 'Beginner' },
    { id: 'mention', word: 'mention', part: 'verb', meaning: 'To speak or write about something briefly.', example: 'She forgot to mention the change in meeting time.', category: 'Communication', level: 'Intermediate' },
    { id: 'notice', word: 'notice', part: 'verb', meaning: 'To see, hear, or become aware of something.', example: 'Did you notice the new sign by the door?', category: 'Everyday', level: 'Beginner' },
    { id: 'offer', word: 'offer', part: 'verb', meaning: 'To say that someone can have or use something.', example: 'They offered us a seat near the window.', category: 'Communication', level: 'Beginner' },
    { id: 'prepare', word: 'prepare', part: 'verb', meaning: 'To get ready for something that will happen.', example: 'I prepared a few questions before the interview.', category: 'Work & study', level: 'Beginner' },
    { id: 'share', word: 'share', part: 'verb', meaning: 'To let another person use or have part of something.', example: 'The students shared their notes after class.', category: 'Everyday', level: 'Beginner' },
    { id: 'suggest', word: 'suggest', part: 'verb', meaning: 'To offer an idea or plan for someone to consider.', example: 'I suggest taking a short break before we continue.', category: 'Communication', level: 'Intermediate' },
    { id: 'available', word: 'available', part: 'adjective', meaning: 'Ready to be used, found, or reached.', example: 'Fresh fruit is available at the market today.', category: 'Everyday', level: 'Beginner' },
    { id: 'comfortable', word: 'comfortable', part: 'adjective', meaning: 'Feeling relaxed and free from discomfort.', example: 'These shoes are comfortable enough for a long walk.', category: 'Everyday', level: 'Beginner' },
    { id: 'confident', word: 'confident', part: 'adjective', meaning: 'Feeling sure about your ability or decision.', example: 'She felt confident after practicing her speech.', category: 'Character', level: 'Intermediate' },
    { id: 'careful', word: 'careful', part: 'adjective', meaning: 'Giving attention to avoid harm or mistakes.', example: 'Be careful when carrying the glass bowl.', category: 'Character', level: 'Beginner' },
    { id: 'convenient', word: 'convenient', part: 'adjective', meaning: 'Easy to use or suitable for a particular need.', example: 'The shop is in a convenient place near the bus stop.', category: 'Everyday', level: 'Intermediate' },
    { id: 'crowded', word: 'crowded', part: 'adjective', meaning: 'Filled with many people or things in a small space.', example: 'The train was crowded during the morning commute.', category: 'Everyday', level: 'Beginner' },
    { id: 'familiar', word: 'familiar', part: 'adjective', meaning: 'Known from having seen, heard, or used something before.', example: 'That song sounds familiar, but I cannot remember its name.', category: 'Learning', level: 'Intermediate' },
    { id: 'flexible', word: 'flexible', part: 'adjective', meaning: 'Able to change easily when a situation or plan changes.', example: 'Our flexible schedule leaves time for an extra lesson.', category: 'Character', level: 'Intermediate' },
    { id: 'honest', word: 'honest', part: 'adjective', meaning: 'Truthful and fair in what someone says or does.', example: 'He gave an honest answer to the difficult question.', category: 'Character', level: 'Beginner' },
    { id: 'local', word: 'local', part: 'adjective', meaning: 'Connected with a nearby place or the people who live there.', example: 'We asked a local shopkeeper for directions.', category: 'Everyday', level: 'Beginner' },
    { id: 'patient', word: 'patient', part: 'adjective', meaning: 'Able to wait or keep trying without becoming upset.', example: 'The patient teacher explained the exercise again.', category: 'Character', level: 'Intermediate' },
    { id: 'polite', word: 'polite', part: 'adjective', meaning: 'Showing respect and good manners toward other people.', example: 'It is polite to say hello when you enter the room.', category: 'Character', level: 'Beginner' },
    { id: 'practical', word: 'practical', part: 'adjective', meaning: 'Useful in real situations and easy to put into action.', example: 'She offered a practical way to organize the books.', category: 'Work & study', level: 'Intermediate' },
    { id: 'reliable', word: 'reliable', part: 'adjective', meaning: 'Able to be trusted to work well or do what is expected.', example: 'The reliable bus usually arrives on time.', category: 'Character', level: 'Intermediate' },
    { id: 'simple', word: 'simple', part: 'adjective', meaning: 'Easy to understand or do, with few parts or steps.', example: 'The recipe uses simple ingredients from the cupboard.', category: 'Everyday', level: 'Beginner' },
    { id: 'useful', word: 'useful', part: 'adjective', meaning: 'Helpful for doing something or meeting a need.', example: 'This pocket guide is useful when exploring the city.', category: 'Learning', level: 'Beginner' },
    { id: 'valuable', word: 'valuable', part: 'adjective', meaning: 'Worth a lot or especially helpful or important.', example: 'Her feedback was valuable to the whole team.', category: 'Work & study', level: 'Intermediate' },
    { id: 'uncertain', word: 'uncertain', part: 'adjective', meaning: 'Not sure about what is true or what may happen.', example: 'We were uncertain about the route, so we checked the map.', category: 'Feelings', level: 'Intermediate' },
    { id: 'address', word: 'address', part: 'noun', meaning: 'Details that show where a person or place can be found.', example: 'Please write your home address at the top of the form.', category: 'Everyday', level: 'Beginner' },
    { id: 'area', word: 'area', part: 'noun', meaning: 'A particular part of a place or subject.', example: 'This area of the park has several shady benches.', category: 'Everyday', level: 'Beginner' },
    { id: 'basket', word: 'basket', part: 'noun', meaning: 'A container used to hold or carry things.', example: 'She put fresh apples into the basket.', category: 'Everyday', level: 'Beginner' },
    { id: 'calendar', word: 'calendar', part: 'noun', meaning: 'A chart or list that shows the days, weeks, and months of a year.', example: 'I marked the school holiday on the calendar.', category: 'Work & study', level: 'Beginner' },
    { id: 'career', word: 'career', part: 'noun', meaning: 'The kind of work someone does over many years.', example: 'He hopes to build a career in design.', category: 'Work & study', level: 'Intermediate' },
    { id: 'center', word: 'center', part: 'noun', meaning: 'A middle point or a place where a particular activity happens.', example: 'The community center is across from the library.', category: 'Everyday', level: 'Beginner' },
    { id: 'class', word: 'class', part: 'noun', meaning: 'A group of students learning together or a lesson they attend.', example: 'Our class begins at nine in the morning.', category: 'Learning', level: 'Beginner' },
    { id: 'coach', word: 'coach', part: 'noun', meaning: 'A person who trains or guides someone in a skill or sport.', example: 'The coach helped the players practice their teamwork.', category: 'Work & study', level: 'Beginner' },
    { id: 'color', word: 'color', part: 'noun', meaning: 'The quality that lets us tell red, blue, green, and other shades apart.', example: 'Which color would you choose for the kitchen?', category: 'Everyday', level: 'Beginner' },
    { id: 'culture', word: 'culture', part: 'noun', meaning: 'The customs, ideas, and activities shared by a group of people.', example: 'The festival celebrates the culture of the region.', category: 'Learning', level: 'Intermediate' },
    { id: 'decision', word: 'decision', part: 'noun', meaning: 'A choice made after thinking about what to do.', example: 'Moving the meeting online was a practical decision.', category: 'Learning', level: 'Intermediate' },
    { id: 'delay', word: 'delay', part: 'noun', meaning: 'A wait caused by something happening later than planned.', example: 'A short delay gave us time to get a snack.', category: 'Everyday', level: 'Intermediate' },
    { id: 'design', word: 'design', part: 'noun', meaning: 'A plan or arrangement that shows how something will look or work.', example: 'The new chair has a simple design.', category: 'Work & study', level: 'Intermediate' },
    { id: 'device', word: 'device', part: 'noun', meaning: 'A piece of equipment made to perform a particular task.', example: 'This small device can track how many steps you take.', category: 'Technology', level: 'Beginner' },
    { id: 'difference', word: 'difference', part: 'noun', meaning: 'A way in which two or more things are not the same.', example: 'Can you spot the difference between these two pictures?', category: 'Learning', level: 'Beginner' },
    { id: 'example', word: 'example', part: 'noun', meaning: 'A particular case that helps explain an idea or rule.', example: 'The teacher gave an example before assigning the exercise.', category: 'Learning', level: 'Beginner' },
    { id: 'exercise', word: 'exercise', part: 'noun', meaning: 'An activity that helps develop the body or mind.', example: 'A short writing exercise helped the group learn new words.', category: 'Learning', level: 'Beginner' },
    { id: 'family', word: 'family', part: 'noun', meaning: 'A group of people related to one another.', example: 'Her family meets for lunch every Sunday.', category: 'Everyday', level: 'Beginner' },
    { id: 'field', word: 'field', part: 'noun', meaning: 'An open area of land or a particular subject of work or study.', example: 'She works in the field of public health.', category: 'Learning', level: 'Intermediate' },
    { id: 'form', word: 'form', part: 'noun', meaning: 'A document with spaces where information can be written.', example: 'Please fill in the form before your appointment.', category: 'Work & study', level: 'Beginner' },
    { id: 'friend', word: 'friend', part: 'noun', meaning: 'A person you know well and care about.', example: 'My friend and I planned a walk by the river.', category: 'Feelings', level: 'Beginner' },
    { id: 'future', word: 'future', part: 'noun', meaning: 'The time that comes after the present.', example: 'They are saving money for a trip in the future.', category: 'Everyday', level: 'Beginner' },
    { id: 'language', word: 'language', part: 'noun', meaning: 'A system of words and signs that people use to communicate.', example: 'She practices a new language with her classmates.', category: 'Learning', level: 'Beginner' },
    { id: 'light', word: 'light', part: 'noun', meaning: 'Brightness that makes it possible to see.', example: 'The morning light filled the room.', category: 'Nature', level: 'Beginner' },
    { id: 'message', word: 'message', part: 'noun', meaning: 'Information sent from one person to another.', example: 'I left a message asking when the shop would open.', category: 'Communication', level: 'Beginner' },
    { id: 'method', word: 'method', part: 'noun', meaning: 'A way of doing something in an organized manner.', example: 'This method makes it easier to remember the steps.', category: 'Learning', level: 'Intermediate' },
    { id: 'price', word: 'price', part: 'noun', meaning: 'The amount of money asked for something that is for sale.', example: 'The price includes delivery to your home.', category: 'Everyday', level: 'Beginner' },
    { id: 'project', word: 'project', part: 'noun', meaning: 'A planned piece of work with a particular goal.', example: 'Our group finished the science project before Friday.', category: 'Work & study', level: 'Beginner' },
    { id: 'question', word: 'question', part: 'noun', meaning: 'A sentence or request used to ask for information.', example: 'He raised a question during the lesson.', category: 'Communication', level: 'Beginner' },
    { id: 'record', word: 'record', part: 'noun', meaning: 'Information that is written down or saved for later.', example: 'The clinic keeps a record of each visit.', category: 'Work & study', level: 'Intermediate' },
    { id: 'route', word: 'route', part: 'noun', meaning: 'A path or way used to travel from one place to another.', example: 'We chose a quiet route through the old town.', category: 'Everyday', level: 'Beginner' },
    { id: 'service', word: 'service', part: 'noun', meaning: 'Work done to help someone or meet a need.', example: 'The hotel service was friendly and quick.', category: 'Everyday', level: 'Intermediate' },
    { id: 'shape', word: 'shape', part: 'noun', meaning: 'The outline or form of a person or thing.', example: 'The children cut the paper into a star shape.', category: 'Everyday', level: 'Beginner' },
    { id: 'space', word: 'space', part: 'noun', meaning: 'An area that is open or available for someone or something.', example: 'There is enough space for another chair at the table.', category: 'Everyday', level: 'Beginner' },
    { id: 'story', word: 'story', part: 'noun', meaning: 'An account of events, either real or imagined.', example: 'Grandpa told us a funny story from his school days.', category: 'Communication', level: 'Beginner' },
    { id: 'team', word: 'team', part: 'noun', meaning: 'A group of people working or playing together.', example: 'The team shared the tasks and finished early.', category: 'Work & study', level: 'Beginner' },
    { id: 'tool', word: 'tool', part: 'noun', meaning: 'An object used to make a task easier or possible.', example: 'A small tool helped her tighten the loose handle.', category: 'Everyday', level: 'Beginner' },
    { id: 'weather', word: 'weather', part: 'noun', meaning: 'The conditions outside, such as heat, wind, rain, or snow.', example: 'The warm weather was perfect for a picnic.', category: 'Nature', level: 'Beginner' },
    { id: 'weekend', word: 'weekend', part: 'noun', meaning: 'The days at the end of the week when many people have time off.', example: 'We are visiting the museum this weekend.', category: 'Everyday', level: 'Beginner' },
    { id: 'welcome', word: 'welcome', part: 'noun', meaning: 'A friendly greeting given to someone who has arrived.', example: 'The visitors received a warm welcome at the school.', category: 'Communication', level: 'Intermediate' },
    { id: 'accept', word: 'accept', part: 'verb', meaning: 'To agree to take something that is offered.', example: 'He accepted the invitation to join the picnic.', category: 'Everyday', level: 'Beginner' },
    { id: 'add', word: 'add', part: 'verb', meaning: 'To put something together with another thing or group.', example: 'Add a little water to the soup and stir it well.', category: 'Everyday', level: 'Beginner' },
    { id: 'allow', word: 'allow', part: 'verb', meaning: 'To let someone do something or let something happen.', example: 'The guide allowed us to take photos in the garden.', category: 'Everyday', level: 'Intermediate' },
    { id: 'answer', word: 'answer', part: 'verb', meaning: 'To respond to a question or message.', example: 'Please answer each question in a full sentence.', category: 'Communication', level: 'Beginner' },
    { id: 'arrive', word: 'arrive', part: 'verb', meaning: 'To reach the place you were traveling to.', example: 'Our train should arrive at the station by noon.', category: 'Everyday', level: 'Beginner' },
    { id: 'check', word: 'check', part: 'verb', meaning: 'To look at something carefully to make sure it is correct or ready.', example: 'Check the address before you send the package.', category: 'Everyday', level: 'Beginner' },
    { id: 'complete', word: 'complete', part: 'verb', meaning: 'To finish all the parts of a task or activity.', example: 'She completed the form while waiting for her turn.', category: 'Work & study', level: 'Beginner' },
    { id: 'confirm', word: 'confirm', part: 'verb', meaning: 'To say or show that information or a plan is correct.', example: 'Please confirm your appointment by email.', category: 'Communication', level: 'Intermediate' },
    { id: 'create', word: 'create', part: 'verb', meaning: 'To make something new or bring an idea into existence.', example: 'The class created a poster for the school festival.', category: 'Learning', level: 'Beginner' },
    { id: 'deliver', word: 'deliver', part: 'verb', meaning: 'To take something to the person or place it is meant for.', example: 'The driver delivered the books to the library.', category: 'Everyday', level: 'Intermediate' },
    { id: 'discover', word: 'discover', part: 'verb', meaning: 'To find or learn something that was not known before.', example: 'We discovered a quiet café near the station.', category: 'Learning', level: 'Intermediate' },
    { id: 'enjoy', word: 'enjoy', part: 'verb', meaning: 'To get pleasure from an activity or experience.', example: 'They enjoy listening to music after dinner.', category: 'Feelings', level: 'Beginner' },
    { id: 'forget', word: 'forget', part: 'verb', meaning: 'To be unable to remember something.', example: 'I sometimes forget where I put my keys.', category: 'Learning', level: 'Beginner' },
    { id: 'help', word: 'help', part: 'verb', meaning: 'To make a task easier for someone or give useful support.', example: 'Could you help me carry these bags upstairs?', category: 'Feelings', level: 'Beginner' },
    { id: 'invite', word: 'invite', part: 'verb', meaning: 'To ask someone to come to an event or visit.', example: 'We invited our neighbors to dinner.', category: 'Communication', level: 'Beginner' },
    { id: 'join', word: 'join', part: 'verb', meaning: 'To become part of a group or take part in an activity.', example: 'Would you like to join us for a walk?', category: 'Everyday', level: 'Beginner' },
    { id: 'listen', word: 'listen', part: 'verb', meaning: 'To pay attention to sounds or to what someone is saying.', example: 'The students listened carefully to the instructions.', category: 'Communication', level: 'Beginner' },
    { id: 'manage', word: 'manage', part: 'verb', meaning: 'To organize or handle a task successfully.', example: 'She managed the busy schedule without missing a class.', category: 'Work & study', level: 'Intermediate' },
    { id: 'order', word: 'order', part: 'verb', meaning: 'To ask for food, goods, or a service to be provided.', example: 'We ordered tea and sandwiches at the café.', category: 'Everyday', level: 'Beginner' },
    { id: 'receive', word: 'receive', part: 'verb', meaning: 'To be given or get something from another person.', example: 'He received a thank-you note from the team.', category: 'Everyday', level: 'Beginner' },
    { id: 'active', word: 'active', part: 'adjective', meaning: 'Taking part in activities or doing things regularly.', example: 'An active afternoon outdoors lifted her mood.', category: 'Everyday', level: 'Beginner' },
    { id: 'basic', word: 'basic', part: 'adjective', meaning: 'Simple and necessary as a starting point.', example: 'The first lesson covers basic greetings.', category: 'Learning', level: 'Beginner' },
    { id: 'busy', word: 'busy', part: 'adjective', meaning: 'Having many things to do or containing a lot of activity.', example: 'The café is busy around lunchtime.', category: 'Everyday', level: 'Beginner' },
    { id: 'calm', word: 'calm', part: 'adjective', meaning: 'Peaceful and not upset or excited.', example: 'A calm voice helped everyone focus on the plan.', category: 'Feelings', level: 'Beginner' },
    { id: 'bright', word: 'bright', part: 'adjective', meaning: 'Giving a lot of light or having a vivid appearance.', example: 'The bright lantern made the path easy to see.', category: 'Nature', level: 'Beginner' },
    { id: 'clear', word: 'clear', part: 'adjective', meaning: 'Easy to see, hear, or understand.', example: 'The guide gave clear directions to the museum.', category: 'Communication', level: 'Beginner' },
    { id: 'common', word: 'common', part: 'adjective', meaning: 'Happening often or shared by many people.', example: 'It is common to bring a small gift when visiting a friend.', category: 'Everyday', level: 'Intermediate' },
    { id: 'correct', word: 'correct', part: 'adjective', meaning: 'Right according to the facts or instructions.', example: 'Please check that your name is spelled correctly.', category: 'Learning', level: 'Beginner' },
    { id: 'different', word: 'different', part: 'adjective', meaning: 'Not the same as another person or thing.', example: 'We chose a different route to avoid the traffic.', category: 'Everyday', level: 'Beginner' },
    { id: 'early', word: 'early', part: 'adjective', meaning: 'Happening before the usual or expected time.', example: 'An early train gave us more time to explore.', category: 'Everyday', level: 'Beginner' },
    { id: 'exact', word: 'exact', part: 'adjective', meaning: 'Fully accurate, with no difference from what is needed.', example: 'The sign shows the exact location of the entrance.', category: 'Learning', level: 'Intermediate' },
    { id: 'friendly', word: 'friendly', part: 'adjective', meaning: 'Kind and pleasant toward other people.', example: 'A friendly neighbor welcomed us to the building.', category: 'Character', level: 'Beginner' },
    { id: 'gentle', word: 'gentle', part: 'adjective', meaning: 'Soft, careful, or not rough in manner or action.', example: 'Use a gentle touch when holding the small bird.', category: 'Character', level: 'Intermediate' },
    { id: 'healthy', word: 'healthy', part: 'adjective', meaning: 'In good condition or helpful for well-being.', example: 'A healthy lunch gave the hikers energy for the trail.', category: 'Everyday', level: 'Beginner' },
    { id: 'important', word: 'important', part: 'adjective', meaning: 'Having a strong effect or deserving special attention.', example: 'It is important to save a copy of your work.', category: 'Work & study', level: 'Beginner' },
    { id: 'kind', word: 'kind', part: 'adjective', meaning: 'Caring and considerate toward other people.', example: 'It was kind of him to help the new student.', category: 'Character', level: 'Beginner' },
    { id: 'modern', word: 'modern', part: 'adjective', meaning: 'Related to the present time or recent ways of doing things.', example: 'The modern library has quiet rooms for group study.', category: 'Everyday', level: 'Intermediate' },
    { id: 'quiet', word: 'quiet', part: 'adjective', meaning: 'Making very little sound or having little activity.', example: 'We found a quiet corner to read after lunch.', category: 'Everyday', level: 'Beginner' },
    { id: 'ready', word: 'ready', part: 'adjective', meaning: 'Prepared to do something or to be used.', example: 'The room is ready for the afternoon class.', category: 'Everyday', level: 'Beginner' },
    { id: 'safe', word: 'safe', part: 'adjective', meaning: 'Protected from danger or unlikely to cause harm.', example: 'Keep your passport in a safe place while traveling.', category: 'Everyday', level: 'Beginner' }
  ];

  const $ = id => document.getElementById(id);
  const wordMap = new Map(WORDS.map(word => [word.id, word]));
  const categories = [...new Set(WORDS.map(word => word.category))].sort();
  const dateKey = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const dayIndex = () => Math.floor(Date.now() / 86400000) % WORDS.length;
  const dailyWords = () => Array.from({ length: 5 }, (_, i) => WORDS[(dayIndex() + i) % WORDS.length]);
  const initialState = () => ({ saved: [], mastered: [], attempted: 0, correct: 0, streak: 0, lastDay: '' });
  let state = initialState();
  let quiz = null;
  let statusTimer;

  function showStatus(message) {
    $('status').textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { $('status').textContent = ''; }, 3500);
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new TypeError('Saved progress is not an object.');
      state.saved = Array.isArray(saved.saved) ? [...new Set(saved.saved.filter(id => wordMap.has(id)))] : [];
      state.mastered = Array.isArray(saved.mastered) ? [...new Set(saved.mastered.filter(id => wordMap.has(id)))] : [];
      for (const key of ['attempted', 'correct', 'streak']) {
        if (Number.isSafeInteger(saved[key]) && saved[key] >= 0) state[key] = saved[key];
      }
      state.correct = Math.min(state.correct, state.attempted);
      if (typeof saved.lastDay === 'string') state.lastDay = saved.lastDay;
    } catch (error) {
      console.error('Could not load Vocabulary progress:', error);
      showStatus('Saved progress could not be loaded. You can still practice in this session.');
    }
  }

  function saveState() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error('Could not save Vocabulary progress:', error);
      showStatus('Progress could not be saved. Check your browser storage settings.');
      return false;
    }
  }

  function speak(word) {
    if (!('speechSynthesis' in window)) {
      showStatus('Text-to-speech is not available in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  }

  function wordOfDay() {
    return WORDS[dayIndex()];
  }

  function renderStats() {
    $('streak').textContent = state.streak;
    $('mastered').textContent = state.mastered.length;
    $('accuracy').textContent = state.attempted ? `${Math.round(state.correct / state.attempted * 100)}%` : '—';
    $('words-count').textContent = state.mastered.length;
    $('answers-count').textContent = state.attempted;
    $('correct-count').textContent = state.correct;
    $('words-bar').style.width = `${Math.min(100, state.mastered.length / WORDS.length * 100)}%`;
    $('answers-bar').style.width = `${Math.min(100, state.attempted / (WORDS.length * 2) * 100)}%`;
    $('correct-bar').style.width = `${state.attempted ? state.correct / state.attempted * 100 : 0}%`;
  }

  function renderWordOfDay() {
    const word = wordOfDay();
    $('word-of-day').textContent = word.word;
    $('word-pronunciation').innerHTML = word.pronunciation ? `<em>${word.pronunciation}</em> · ${word.part}` : word.part;
    $('word-definition').textContent = word.meaning;
    $('word-example').textContent = `“${word.example}”`;
    $('word-meta').textContent = `${word.category} · ${word.level}`;
    const saved = state.saved.includes(word.id);
    $('save-word').setAttribute('aria-pressed', String(saved));
    $('save-word').textContent = saved ? '♥ Saved' : '♡ Save word';
    $('speak-word').setAttribute('aria-label', `Hear ${word.word} pronounced`);
    $('daily-preview').innerHTML = dailyWords().map(item => `<div class="preview-card"><strong>${item.word}</strong><span>${item.part}</span></div>`).join('');
  }

  function wordRow(word) {
    const saved = state.saved.includes(word.id);
    return `<article class="word-row">
      <div><h3>${word.word}${word.pronunciation ? ` <small class="muted">${word.pronunciation}</small>` : ''}</h3>
        <p><b>${word.part}</b> · ${word.meaning}</p>
        <p class="mini-example">“${word.example}”</p>
        <p>${word.category} · ${word.level}</p></div>
      <button class="word-save" type="button" data-save="${word.id}" aria-pressed="${saved}" aria-label="${saved ? 'Remove' : 'Save'} ${word.word}">${saved ? '♥' : '♡'}</button>
    </article>`;
  }

  function renderDictionary() {
    const query = $('search').value.trim().toLowerCase();
    const category = $('category').value;
    const found = WORDS.filter(word => (category === 'all' || word.category === category) &&
      `${word.word} ${word.meaning} ${word.example} ${word.category} ${word.part}`.toLowerCase().includes(query));
    $('word-list').innerHTML = found.length ? found.map(wordRow).join('') : '<p class="empty">No words found. Try a different search.</p>';
  }

  function renderSaved() {
    const saved = state.saved.map(id => wordMap.get(id)).filter(Boolean);
    $('saved-list').innerHTML = saved.length ? saved.map(wordRow).join('') : '<p class="empty">No saved words yet. Save a word from Today or the Dictionary.</p>';
  }

  function showTab(tab) {
    document.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== tab; });
    document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.tab === tab)));
    if (tab === 'dictionary') renderDictionary();
    if (tab === 'saved') renderSaved();
    if (tab === 'progress') renderStats();
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function startQuiz(words, label) {
    quiz = { words, index: 0, score: 0, answered: false, label };
    $('quiz-card').hidden = false;
    $('quiz-done').hidden = true;
    $('quiz-mode').textContent = label;
    showTab('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const word = quiz.words[quiz.index];
    quiz.answered = false;
    $('quiz-count').textContent = `${quiz.index + 1} of ${quiz.words.length}`;
    $('quiz-progress').style.width = `${quiz.index / quiz.words.length * 100}%`;
    $('quiz-word').textContent = word.word;
    $('feedback').textContent = '';
    $('feedback').className = 'feedback';
    $('quiz-next').hidden = true;
    const distractors = shuffle(WORDS.filter(item => item.id !== word.id)).slice(0, 3).map(item => item.meaning);
    $('answers').innerHTML = shuffle([word.meaning, ...distractors]).map(meaning =>
      `<button class="answer" type="button" data-correct="${meaning === word.meaning}">${meaning}</button>`).join('');
  }

  function recordAnswer(word, isCorrect) {
    const today = dateKey();
    if (state.lastDay !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      state.streak = state.lastDay === yesterdayKey ? state.streak + 1 : 1;
      state.lastDay = today;
    }
    state.attempted += 1;
    if (isCorrect) {
      state.correct += 1;
      if (!state.mastered.includes(word.id)) state.mastered.push(word.id);
    }
    saveState();
    renderStats();
  }

  function answerQuestion(button) {
    if (!quiz || quiz.answered) return;
    quiz.answered = true;
    const word = quiz.words[quiz.index];
    const isCorrect = button.dataset.correct === 'true';
    button.classList.add(isCorrect ? 'good' : 'bad');
    if (!isCorrect) $('answers').querySelector('[data-correct="true"]').classList.add('good');
    $('answers').querySelectorAll('button').forEach(answer => { answer.disabled = true; });
    if (isCorrect) quiz.score += 1;
    recordAnswer(word, isCorrect);
    $('feedback').textContent = isCorrect ? `Correct! ${word.example}` : `Not quite. ${word.word} means: ${word.meaning}`;
    $('feedback').classList.add(isCorrect ? 'good' : 'bad');
    $('quiz-progress').style.width = `${(quiz.index + 1) / quiz.words.length * 100}%`;
    $('quiz-next').textContent = quiz.index + 1 === quiz.words.length ? 'See my result →' : 'Continue →';
    $('quiz-next').hidden = false;
  }

  function finishQuiz() {
    $('quiz-card').hidden = true;
    $('quiz-done').hidden = false;
    $('quiz-summary').textContent = `You answered ${quiz.score} of ${quiz.words.length} correctly. Words you got right are added to your practiced list.`;
  }

  function toggleSaved(id) {
    const next = new Set(state.saved);
    next.has(id) ? next.delete(id) : next.add(id);
    state.saved = [...next];
    saveState();
    renderWordOfDay();
    renderDictionary();
    renderSaved();
    showStatus(next.has(id) ? 'Word saved for later.' : 'Word removed from saved words.');
  }

  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    $('category').appendChild(option);
  });
  loadState();
  renderWordOfDay();
  renderStats();
  renderDictionary();
  renderSaved();

  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => showTab(button.dataset.tab)));
  $('daily-quiz').addEventListener('click', () => startQuiz(dailyWords(), 'DAILY REVIEW'));
  $('speak-word').addEventListener('click', () => speak(wordOfDay().word));
  $('quiz-say').addEventListener('click', () => { if (quiz) speak(quiz.words[quiz.index].word); });
  $('save-word').addEventListener('click', () => toggleSaved(wordOfDay().id));
  $('search').addEventListener('input', renderDictionary);
  $('category').addEventListener('change', renderDictionary);
  $('word-list').addEventListener('click', event => {
    const button = event.target.closest('[data-save]');
    if (button) toggleSaved(button.dataset.save);
  });
  $('saved-list').addEventListener('click', event => {
    const button = event.target.closest('[data-save]');
    if (button) toggleSaved(button.dataset.save);
  });
  $('answers').addEventListener('click', event => {
    const button = event.target.closest('[data-correct]');
    if (button) answerQuestion(button);
  });
  $('quiz-next').addEventListener('click', () => {
    if (!quiz) return;
    if (quiz.index + 1 === quiz.words.length) finishQuiz();
    else { quiz.index += 1; renderQuestion(); }
  });
  $('back-to-today').addEventListener('click', () => showTab('learn'));
  $('reset-progress').addEventListener('click', () => {
    if (!confirm('Reset your streak, quiz answers, and practiced words on this device?')) return;
    const savedWords = state.saved;
    state = initialState();
    state.saved = savedWords;
    saveState();
    renderStats();
    renderSaved();
    renderWordOfDay();
    showStatus('Your vocabulary progress has been reset.');
  });
})();
