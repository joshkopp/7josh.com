/* the papers. nobody could answer these. that's what the others are for */
const q = s => s.trim().split('\n').map(l => { const [t, ...o] = l.trim().split('|'); return { t, o }; });
export const SUBJECT = [
  ['General knowledge', q(`
What is the opposite of a door?|A wall|A window|Another door|Leaving
Who is behind you?|Nobody|Somebody|A friend|Don’t look
What did you leave in the garden?|A spade|Your shoes|A tooth|Your brother
What colour is quiet?|Grey|Brown|Blue|The inside of your eyelids
How long is my neck?|Normal|Quite long|Long enough|That’s up to you
What comes after Sunday?|Monday|More Sunday|The bell|Nothing
Who sat in your chair before you?|Nobody|Edith|You did|It’s still warm
Which of these is a lie?|A|B|C|This one
How many teeth should a person have?|28|32|One more than you|All of them
What is under this floor?|Pipes|Last year’s class|Another floor|A smaller school
What should you do if I smile?|Smile back|Look down|Leave|I won’t
Where do the other children go?|Home|The corner|Upstairs|There is no upstairs
What was that noise?|The radiator|The wind|You|It’s learning
How do you spell help?|H E L P|Quietly|With your hands|You don’t`)],
  ['Arithmetic', q(`
If one teacher is in front of you, how many are behind you?|None|One|Two|Stop asking
What is seven take away everyone?|Seven|You|Zero|A Tuesday
How many steps is it to the door?|Nine|Twelve|Too many|It moves
Count to ten. Which one did you miss?|Four|Seven|Me|None of them
What is half of a whisper?|A breath|A secret|Silence|Two quieter whispers
You have three apples and I take you. What is left?|Three apples|Your shoes|Me|A receipt
Which number is looking at you?|3|6|8|13
How many of us are the same man?|One|Two|Neither|Both
Round yourself up to the nearest person.|One|None|Two|I already have
What do you get if you divide the class?|Remainders|Silence|Two teachers|Detention
How old will you be when this lesson ends?|The same|Older|Much older|Younger
A room has four walls. Where is the fifth?|Under you|Behind the board|You’re leaning on it|It’s thinking
What is two and two?|Four|Us|Five, on Tuesdays|Carry the one
Show your working.|I can’t|It’s on his paper|It’s in my head|Where is your head?`)],
  ['Geography', q(`
Where am I?|At the front|By the window|Closer than that|Next to you
What is the capital of nowhere?|Here|N|The staff room|Shhh
How deep is the playground?|One metre|Six feet|We stopped digging|It has no bottom
Which way is out?|North|Down|Back the way you came|There was a way out
What do the footprints tell you?|He was here|He is here|He is standing still|He wants you to look
Name the longest corridor.|This one|The one outside|The one you came in by|It hasn’t finished
What is on the other side of the board?|Wall|Another class|This class|Them
How far away is home?|A mile|A bus ride|You can see it from here|Which one?
What is the weather like inside?|Dry|Cold in one spot|Colder|It’s behind you now
Who drew this map?|I did|You did|Nobody, it grew|It’s not a map
What do you call an empty chair?|Empty|Taken|Edith|Next
Where does the chalk come from?|Quarries|The cupboard|Teeth|Don’t ask Edith
What is north of the ceiling?|The roof|The sky|The other ceiling|Feet
Where will you be on Friday?|Here|Home|Here, still|In the photograph`)],
  ['Music', q(`
What is he counting?|Beats|Desks|Teeth|Down
How many beats are in a rest?|None|Two|As many as you’ve got left|Listen
Which note is missing?|C|F|The last one|The one you hid
What key is the door in?|G|B flat|His pocket|It’s not locked. It’s holding its breath
Who is singing?|The choir|The pipes|Edith|Not the canary
What does a conductor conduct?|Music|Electricity|You|Interviews
What comes after the applause?|Silence|An encore|The lights|The other applause
How fast is presto?|Quick|Too quick|Faster than you look down|You’ll see
Name a wind instrument.|Flute|The corridor|Your chest|All of them, eventually
What happens on the last beat?|It stops|He stops|You stop|It starts again
Why is the piano locked?|To keep it safe|To keep us safe|It bit someone|It isn’t
How long is a minute?|Sixty|It depends on him|Longer now|Ask the clock
Who wrote this tune?|A dead man|A man|Not yet|It wrote itself
Which of these can you hear?|Ticking|Breathing|Both|Neither of us`)],
  ['The final', q(`
What did you learn this week?|Nothing|To look down|Their names|Not to answer
Who failed last year?|Edith|Everybody|The caretaker|They’re still working on it
Which teacher is real?|The first|The second|The one you can’t see|None of them applied
What do you want to be when you grow up?|Older|Taller|Somewhere else|Allowed to leave
Why is the bell shaped like that?|To ring|To fit a head|To cover something|It wasn’t always
What is written on your desk?|Edith|Look up|Don’t|Your name, but older
Who marks the papers?|We do|They mark themselves|You will, next year|Nobody comes to collect them
What is the last question?|This one|The next one|You are|There isn’t a last one
How many pupils are in this class?|Eight|Fewer|Two, very wide|One more than there are chairs
What happens on Saturday?|Nothing|It’s Monday|We don’t do Saturday|Ask Edith
What were you told not to do?|Look|Run|Answer|This
Which of these is your handwriting?|The first|The second|All of it|You haven’t written it yet
When may you leave?|At the bell|When you’ve finished|When she’s finished|May?
What do we say?|Thank you, Miss|Nothing|Present|Goodbye, Edith`)]
];
/* these ones you can answer, if you dare to look round the room */
export const LOOK = {
  coats: { t: 'How many coats are on the pegs?', k: 'on the right-hand wall' },
  bone: { t: 'What is the skeleton wearing?', o: ['Nothing', 'A bow tie', 'A party hat', 'A scarf'], k: 'in the back corner' },
  desk: { t: 'What is on the teacher’s desk, next to the lamp?', o: ['An apple', 'A skull', 'A bell', 'A doll'], k: 'at the front' },
  ceil: { t: 'What is drawn on the ceiling?', o: ['A hand', 'A star', 'An eye', 'A key'], k: 'straight up' },
  birds: { t: 'How many birds are at the window?', k: 'on your left' },
  jar: { t: 'What is in the jar on the back cupboard?', o: ['An eye', 'A frog', 'Teeth', 'Nothing'], k: 'behind you' },
  door: { t: 'What number is on the door?', o: ['13', '31', '113', '131'], k: 'front right' },
  sign: { t: 'Which letter is upside down?', o: ['A', 'B', 'C', 'None of them'], k: 'on the right-hand wall' }
};
/* what she writes on the bottom of it */
export const REPORT = {
  a: ['Full marks. We’ll be keeping an eye on this one.', 'Excellent. Suspicious, but excellent.', 'The best in the class. The class is not pleased.'],
  b: ['A pass. Handwriting suspiciously varied.', 'Good. Stop humming.', 'Passed. Has very mobile eyes.'],
  c: ['Scraped through. Smells of other people’s pencils.', 'Just enough. It usually is.', 'A pass is a pass. Go home quickly.'],
  f: ['See me. Bring your own chair.', 'Not good enough. You’ll be staying behind tonight.', 'You could have tried harder. You’ll have plenty of time to.']
};
