const prologue=[{"start":0.7,"end":5.3,"text":"Ren. When you were little, you thought the river ran both ways."},{"start":6,"end":11.8,"text":"You'd put a paper boat in the water, turn your back, and count to ten."},{"start":12.4,"end":17.5,"text":"And there it was, bobbing against your toes. Every time."},{"start":18.6,"end":25,"text":"I never told you that your sister stood under the bridge, up to her waist in the cold."},{"start":26.1,"end":30.6,"text":"She'd catch the boat and walk it back to you."},{"start":32,"end":36.8,"text":"Last night, a boat came back to me. There was a tooth inside."},{"start":37.9,"end":43.2,"text":"The one you lost on the ferry, the night I buried you."},{"start":45,"end":50.4,"text":"If you can hear this, then somebody has opened the winter court."},{"start":51.2,"end":57.4,"text":"And whatever is wearing my face up there knows exactly how to make you trust it."}];
// R • Ren, M • Mei, A • Aya, K • a keeper, U • Ume, the court recorder
const script=[
[
'M Hold still. Your collar is backwards.|R I know that voice. I heard it under the bridge.|M Every spring I stand here with a coat in my hands. Every spring you say the same thing.|R How many coats have you got through?|M This is the sixth. I had to let the sleeves out.',
'R These are our ferry tickets. Same date. Same seat.|M Mother sold passage by weight. Two children counted as one passenger.|R Why are there knife cuts through my name?|M Aoi keeps a tally. That cut means the river brought something back.',
'K Let me see your palm. You have a boatman’s hands.|R I grew up on the ferry.|K I taught you to row left-handed after you caught a thumb in the winch.|R Both of my thumbs are fine.|K Yes. That is the part I find so hard to look at.',
'M The ice is full of shoes. All pointing downstream.|R Somebody put flowers in them.|M People come at night. The court forbids funerals until the river gives up the bodies.|R We can bury an empty pair of shoes.|M We did. The next morning they were on our doorstep.',
'U I have a summons for Ren of Willowbrook. Which one are you?|R How many do you see?|U In person? One. On paper I have six objections to your death, each signed by a different mother.|M Ume, give me that summons.|U My apologies. I did not realize you still spoke to him.',
'R You were going to let me walk into court without telling me.|M I was going to let you have breakfast. There is a difference.|R Six mothers, Mei.|M Six pieces of one woman. She paid the toll in memories. Each keeper took a year of her life.',
'A Today my son learned to tie a bowline. He tied the cat to the pier.|R Mother?|M Just a memory. The stone keeps talking even after you leave.|A He is so proud. I am going to wait until he is asleep to let the cat go.|R Let her finish.',
'R A page out of the passenger book. Someone scraped the ink away.|M Hold it up. You can still see the dents.|R Forty-seven names. Our boat had a limit of twenty.|M The army was burning the south bank. Nobody wanted to be on the last trip.',
'K A boatman can serve the court or the people on his boat. Eventually the river makes him choose.|R Did you choose for my mother?|K I gave her the knife. I should have taken it back.|M Why?|K Because the rope was still moving.',
'K I am Aoi. I counted forty-seven people onto that ferry. I counted forty-six off.|R Tell me how I died.|K Your sister cut the line.|M There was a hand on the rope. I could see the fingers opening and closing.|R You saw me?|M I thought it was you. I have thought it was you for six years.'
],
[
'M You have not said a word since the weir.|R I was trying to think what I would have done.|M You always say you would have held on.|R That sounds like a cruel thing to say to you.|M That is new.',
'U The shipwright called this wreck the Swan. Ugly thing. Used to list so badly the ducks overtook it.|R I have a splinter from the rail in my arm.|U Pull it out.|R There is writing all the way through it.|U That is my handwriting.',
'U I copied the passenger roll onto everything that floated. The magistrate had begun burning the books.|M You told us the fire was an accident.|U I needed you angry at a stove. You were thirteen, carrying a knife, and you knew where the magistrate slept.',
'R Forty-six oars, every one carved with the same face.|M There is your crooked nose.|R I broke it when I fell out of the plum tree.|M No. I broke it when you read my diary. I gave you a much better story for Mother.',
'K When the river takes a thing, it keeps the shape. Dip your hand in.|R I can feel another hand holding mine.|K Lift it.|R A little girl. She has my scarf.|M Put her down, Ren. Please. That is me.',
'M Every time Mother brought you home, there was a little less of me in the mirror.|R What happens when there is nothing left?|M It is surprisingly hard to ask someone that. Especially over breakfast.|R We stop. Here.|M And leave the other forty-six to her?',
'U The magistrate sent a bill to every survivor. One childhood memory, payable each winter.|R What did they buy?|U Another year without a flood. I collected the first payment from my father.|M What did he give?|U The sound of my feet on the stairs. I started wearing bells.',
'R My tooth fits the hole in this brass wheel.|K Your mother did good work. Most keys rot in a year.|R You turned a piece of me into a key?|K We made a lock around a thing she could never bring herself to throw away.',
'M That blue light under the keel. It is moving against the tide.|R A whole village. Their chimneys are smoking.|M Can they see us?|U Every winter they set a place for you at dinner. Every winter the food goes cold.',
'K The court calls them survivors. I call them passengers.|R You let them drown.|K No. We held the ferry in the space between two strokes of an oar. For six years.|M Then who came home to the village?|K The same thing that came home to you.'
],
[
'R The baker who burned his bread every Tuesday. The old man who fed the cats. All copies?|M The baker died last month. His daughter sat up with him for three nights.|R Does the man on the ferry know he has a daughter?|M He will have a lot to catch up on.',
'U A complaint, dated tomorrow. The orchard wants the court to stop sending children up here.|R Who signed it?|U Three hundred swallows. They walked across the bottom of the page in ink.|M I like them already.',
'M We used to leave milk out for the swallows. Nobody ever saw them drink.|R A fat orange cat, with one white sock.|M You remember him?|R He slept on my chest through the fever.|M We got that cat two years after you died.',
'K A memory can be a seed. Plant it in warm flesh and see what grows.|R Did Mother plant the cat in me?|K Your sister did. She sat with you every night and talked until her throat gave out.|M You were frightened of the dark.',
'R Then there are things I remember that the boy on the ferry never knew.|M About a thousand of them. You hate radishes now.|R I have always hated radishes.|M You loved them so much Mother put a lock on the pickle jar.',
'U Paper boats on every branch. This one is addressed to the girl at the other end of the knife.|M Give it here.|R You do not have to open it.|M I have been opening it every night in my head. I would like to know how close I got.',
'A My dear Mei. When I shouted cut, I meant the little red line that held the sail. It was too loud to hear me.|M I knew it.|A I saw you reach for the thick rope instead. I was so relieved. I was too afraid to do it myself.',
'R There is another fold. She drew a picture of the winch.|M The thick rope ran through the brake. If I cut it the ferry should have swung clear of the rocks.|R It did. Look at the tree on the bank. We made it across.|M Then what stopped time?',
'K Someone asked for one more minute. The mountain took that very seriously.|R My mother?|K She was in the water. Try to remember the last thing you said to your sister.|M He said it to me every time I tried to go home.',
'R Just once more. Let me send the boat down just once more.|K The oldest bell heard you. Your wish has been ringing for six years.|R How do I take it back?|K You cannot unring a bell. But you can finish a sentence.|M I remember the rest. You promised me something.'
],
[
'R Why does the forest smell like a wet stove?|M The potters drown their kilns in winter. They say the fire has to sleep underwater to dream in color.|R You made that up.|M Yes. I got very tired of you asking questions.',
'R Mother kept a clay print of my hand. There is a crack across the palm.|U Turn it over.|R Someone pressed a second hand into the other side.|M Mine. When they pulled us apart we left a little tunnel between our fingers.',
'A I have made a son out of river clay. He opens his mouth when I put a candle behind his ribs.|R Stop the recording.|A I know what I promised. I would just like to hear him call me Mother once.|R Mei, stop it.|M I am trying.',
'K There is iron in your blood and copper in your tongue. That does not make you less of a son.|R Did she make six of me?|K Five broke before they learned to speak. We kept the pieces.|R Where?|K You have been carrying them on your hip.',
'R Five lines in the steel. I thought they were waves.|M That sword was waiting on the porch the morning you came home.|R They know how to fight. I can feel them pulling my wrist.|M What else do they know?|R How to tie a cat to a pier.',
'U I found the rejected petitions. Each of your brothers tried to bargain with the bell.|R Brothers. Nobody has called them that before.|U The first asked for a bed. The second asked for a dog.|R And the others?|U They asked that your sister be left out of it.',
'M My reflection is gone up to the chin.|R Take my hand. We can go down together.|M I want to be angry with you. It would be so much easier if you were horrible.|R I read your diary twice.|M I know. You corrected the spelling.',
'K Put the sword in the fire. Let them tell you what the court ordered.|R I hear a woman counting.|K Every number is a blade. Every blade is a child somebody could not bear to lose.|M How many?|R She just passed a thousand.',
'A They found my workshop. They offered me every child in the province if I would build them a bell that could hold an army.|R Did she do it?|U You have seen the towers from the trail. How many did you count?|M I thought they were chimneys.',
'K I fired the last bell myself. I waited for the order to ring it. The order came in my own voice.|U Show them the seal.|K A magistrate’s seal. Pressed into clay with a broken thumb.|R The man in the court is the boy from the ferry.|K He has had a very long minute to grow up.'
],
[
'M What would you do with six years alone on a boat?|R I would learn every name. Then I would teach everyone cards.|M And after a hundred years?|R I would be very good at cards.',
'U Time moves differently on board. The passengers have been awake for eighty winters.|R How old is the boy now?|U He stopped counting birthdays when the candles ran out. He asks to be called the Keeper.',
'R This is our schoolroom. How did they get the desks up here?|M They even copied the little burn in the floor.|R My desk has a letter in it.|M That is my desk.|R He wants you to come across. He says he has kept your seat warm.',
'K Mei, I have learned to write with my left hand. I have learned to cook. You can have all the crispy rice.|M He used to scrape the bottom of the pot clean before I got there.|K I have learned to wait for you. Please let that be enough.',
'A If he rings the towers, every soldier the empire ever lost comes home. There will be a war with no last day.|R Where are you speaking from?|A Inside the rope. I have been holding it out of his reach.|M Mother, open your hand.|A I am afraid of what I will drop.',
'U Here is my resignation. Signed, dated and very badly spelled.|M You cannot resign in the middle of a hearing.|U Then arrest me. While you look for handcuffs, I will be destroying the tax rolls.|R May I have the honor of holding the lamp?',
'M Mother made the copies from memories. With the rolls gone, no one has to pay her any more.|R The village can live without the court.|U For a little while. Until the lamps inside you go out.|R Mine is getting very cold.',
'R There is tea on the bench. Two cups.|M She still remembers how I take it.|R I kept a list in my pocket. Tea, two plums. Blanket over your feet. Never touch the last dumpling.|M You kept a list of how to be my brother?|R I did not want to get it wrong.',
'K This court recognizes one soul per name. One Ren must yield.|M They are both my brothers. I will testify to it.|K Under what name? Your own is almost gone.|M Under yours, then. Give me the brush.',
'K I was the first copy. A deer made for a girl who wanted one last hunt. I ran for two hundred years.|R Why stop here?|K Your sister wrote my name in the column marked witness. Nobody has ever asked what I saw.|M What did you see?|K A girl cut a rope. And a boy let go of it on purpose.'
],
[
'M All this time I could have put the knife down.|R No. You gave the boat a chance. He gave you one.|M I wish he had told me.|R He has spent eighty years trying.',
'K My hand was caught in the wheel. I had to let go. I was scared and it hurt. There was no grand sacrifice.|M You heard us?|K Every word you say to him comes through the cracks in my teeth.',
'R You gave Mother the tooth.|K I needed a key small enough to slip through a wish. I needed someone on shore who could still hold a sword.|R To cut the bell rope?|K To cut her fingers free.',
'A I have held the rope so long the fibers have grown through my palm.|M Let me carry it.|A That is the first thing I taught you. How to carry whatever I put down. I am sorry, Mei.',
'U Every tower is hollow. There is a paper boat inside each one.|R Addresses?|U Thousands. Kitchens and bedrooms and a nail on a post where a man used to hang his hat.|M It is a post office.|U It could be. With the right message.',
'M I remember the end of your promise. One more trip, and then it is my turn.|R Your turn to send a boat?|M My turn to stand on the bank while someone else gets cold.|K I remember too.',
'K If time starts again, the ferry will hit the far bank. Forty-seven of us will step off. There will be forty-seven people waiting to disappear.|R I know.|K If you leave us here, your sister will go first.|M Stop discussing me as if I am a fare.',
'A I left you a warning in the snow. I was wrong about one thing. The woman wearing my face is every bit as frightened as I am.|R Who is she?|A The woman I would have been if I had let you go.',
'R Five voices in the blade, one in the boat. I can hear them agreeing for the first time.|M What are they saying?|R That you get to be angry. That you get to go home. That you get to be something other than a good sister.|M I want to build a bridge.',
'K I wanted you to hate me. It would have made this easy.|R I tried. You offered her the crispy rice.|K We could have been friends.|R We still have a minute.|M Both of you, put down your swords. I have a boat to send.'
]];
const vows=[
['The weir','Give the names to the families','Keep the list sealed','A crowd follows the ferry in silence.','The names stay dry inside your sleeve.'],
['The record','Burn the levy','Save the evidence','Ume watches her signature curl into ash.','The magistrate’s stamp is still legible.'],
['The orchard','Read the letter aloud','Leave Mei the original','The swallows carry the words downhill.','She tucks it under her sleeve.'],
['The kiln','Give the five their names','Keep them together','Five separate shadows cross the snow.','The sword settles into your hand.'],
['The court','Testify under your own name','Take the family name','The clerk has to draw a new column.','The ink joins two entries.']
];
const outcomes={
 ash:'R Strike the bell. Bring the ferry home.|K The bow just touched the pier. I had forgotten how loud a village is.|M Ren? Your hand is coming apart.|R I left the list in my pocket. Tell him about the dumplings.|M I told him. He left the last one on a plate for you.|U Every year a girl walks across a new bridge, carrying a bowl with one dumpling in it.',
 ice:'R Cut the rope above Mother’s hand. Let the ferry sail on its own river.|K I can see stars. We have never had stars before.|A Where is your sister?|R She was right here. There is a coat on the ground.|U A stranger arrived in spring to build a bridge. She took two plums with her tea. Neither of us asked her name.',
 dawn:'M Send the letters. Ask every household if there is room for one more.|U Forty-six answers. Forty-six yeses. We need one more.|R He can stay with me.|K You have only one bed.|R I have a list. You can have the bed.|A The bell cracked on the word home. Even the soldiers came back with empty hands.|M The bridge opened in spring. Two old men stood underneath it, up to their waists in the cold, waiting for my boat.'
};
const margins=[
'The midwife kept a bell in her bag. She rang it once for a birth, twice for twins. On the night of the wreck, the whole village woke to the sound of it.',
'A folded map of the sea. The cartographer has drawn a different coastline for every year her husband was away.',
'Someone saved a single straw from every roof in the old village. Bound together, they make a broom worn down to a handspan.',
'A potter’s last invoice. Six children, one sword, a bowl for the cat. Under amount owed, the word brother.',
'A mitten knitted for a hand with a missing thumb. Inside it, a ticket for a ferry that never docked.',
'A drawing of a bridge seen from underneath. The artist has signed in two hands.'
];
