// The same twelve neighbours keep their places across all three snapshots.
const demo=(()=>{
const people=['inkspill','nightjar','mossradio','bside','junebug','platform6','lasttrain','pocketdial','saltwater','lowtide','bellbird','skipper']
const years=[
[2012,[
['The café has a piano now. Anyone know how to tune one?',2,'Depends. How far out is it?',0,'It used to be a desk.'],
['They’re taking the bells out of the clock tower.',10,'I kept a recording. You can hear somebody sneeze at noon.'],
['Broadcasting from my kitchen. Can anybody hear me?',11,'Clear as day from the ferry. Turn the kettle off.'],
['Found a box of records under the pier. All blank labels.',9,'Play the blue one first. Trust me.'],
['First day at the arcade. They pay me in tokens.',5,'At least you know where to spend them.'],
['The 11:40 has a dining car. I thought we stopped doing those.',6,'We did. What year does your ticket say?'],
['I left a red scarf on the last train.',7,'It came back round. Still on the seat.'],
['Rang the number on a payphone. Someone picked up.',5,'That was me. You asked me to hold.'],
['Somebody planted tomatoes in a rowboat.',9,'High tide is going to be interesting.'],
['Every morning the sea gives back one shoe.',11,'Any size tens?'],
['I can hear the freight trains from my bed.',6,'Three short whistles means they’re saying goodnight.'],
['First crossing as captain. Fog so thick we docked at home.',8,'Welcome back.']
]],
[2018,[
['The café piano has one good key. Requests?',3,'Anything in A.',0,'Bad news.'],
['I miss the internet when everyone had a little website.',2,'Mine’s still there. There’s a guestbook.',1,'That last entry from 2012 was me.'],
['Someone just requested the sound of rain on the radio.',10,'Did you play it?',2,'Opened the window.'],
['The blue record is a recording of this very street.',9,'Listen for the clock striking noon.',3,'Somebody sneezed.'],
['Six years of tokens. I finally won the toaster.',5,'Is it any good?',4,'Takes two tokens.'],
['There’s a tiny library in the lost property office.',6,'Check the back of the books. Everyone leaves a note.'],
['A stranger on the train was knitting a red scarf.',7,'Was it about six years long?'],
['The phone at the station keeps ringing at 11:40.',5,'Pick it up next time.'],
['The floating tomato garden has its own mooring now.',11,'Can I get a kilo on the way back?'],
['Low tide uncovered a staircase this morning.',3,'Where does it go?',9,'I’ll tell you in six hours.'],
['Made a tape of the old clock bells. Who wants one?',2,'Bring it by the studio before noon.'],
['Ferry delayed. A seal has taken my seat.',8,'Let him drive.']
]],
[2024,[
['First concert tonight on the old café piano.',3,'All 88 keys?',0,'All seven of them.'],
['I put my little website back up. Same address.',2,'I signed the guestbook.',1,'First visitor in twelve years.'],
['The radio station is moving out of my kitchen.',11,'Will you still do the rain show?',2,'We’re taking the window with us.'],
['We pressed a new record of street sounds today.',10,'Did you leave the sneeze in?',3,'Both sides.'],
['The arcade closed. I bought the building with a friend.',5,'What are you opening?',4,'A repair shop for toasters.'],
['A book came back today with my own handwriting inside.',6,'What did it say?',5,'Take the long way home.'],
['Found my scarf. It’s wrapped around a tree outside the station.',7,'It needed it more than you.'],
['Finally picked up that phone. It was me, aged twenty.',5,'What did you tell yourself?',7,'Don’t hang up.'],
['Today the tomatoes went to sea without us.',11,'I have them in sight.'],
['The stairs lead to a room full of old records.',3,'Save me the blue one.'],
['The clock tower bells are back. Listen at noon.',2,'I can hear them from the studio.'],
['Retiring today after twelve years on the water.',8,'Who’s taking over?',11,'You remember that seal?']
]]]
return years.flatMap(([year,threads])=>threads.flatMap(([text,...rest],n)=>{
 const ids=[n],lines=[text]
 while(rest.length){ids.push(rest.shift());lines.push(rest.shift())}
 const prefix=year+'-'+n+'-'
 return lines.map((text,i)=>({id:prefix+i,handle:people[ids[i]],text,date:new Date(Date.UTC(year,9,17,17+n%5,i*8)).toISOString(),parent:i?prefix+(i-1):''}))
}))
})()
