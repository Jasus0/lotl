/* All learning content. Edit here to change or add exercises.

   Exercise types:
     ['c', sentence, right answer, [wrong answers], German explanation]     tap the answer
     ['t', sentence, [accepted answers], hint, German explanation]          type the answer
     ['o', German sentence, English sentence, German explanation]           put words in order
     ['x', sentence with the *wrong* word, correction, German explanation]  find the mistake
     ['m', task, [[left, right], ...], German explanation]                  connect the boxes with lines
     ['s', task, [[net, [words]], ...], German explanation]                 sort words into nets
     ['p', task, [[card, card], ...], German explanation]                   find the pairs
     ['b', task, [right words], [wrong words], German explanation]          pop the right bubbles
     ['h', sentence, [extra words], German explanation]                     listen and build the sentence
     ['q', message, right reply, [wrong replies], German explanation]       chat
     ['z', sentence, right answer, [wrong answers], time, explanation]      since / for / ago with a timeline
   ___ is the gap.

   Saved progress is stored by position (topic id + number), so never reorder or delete old exercises.
   Add new ones at the END of the topic's list in PLAY (further down). Vocabulary: at the END of a theme in VOCAB.
   `test` = which exercises are used in the placement quiz. */

const IRREGULAR = [
  ['go','went','gehen'],['have','had','haben'],['see','saw','sehen'],['do','did','tun, machen'],
  ['get','got','bekommen'],['make','made','machen'],['take','took','nehmen'],['come','came','kommen'],
  ['eat','ate','essen'],['drink','drank','trinken'],['give','gave','geben'],['find','found','finden'],
  ['buy','bought','kaufen'],['think','thought','denken'],['bring','brought','bringen'],['write','wrote','schreiben'],
  ['read','read','lesen'],['speak','spoke','sprechen'],['tell','told','erzählen'],['say','said','sagen'],
  ['know','knew','wissen, kennen'],['meet','met','treffen'],['run','ran','rennen'],['swim','swam','schwimmen'],
  ['sing','sang','singen'],['sleep','slept','schlafen'],['leave','left','verlassen'],['lose','lost','verlieren'],
  ['win','won','gewinnen'],['feel','felt','fühlen'],['break','broke','kaputt machen'],['catch','caught','fangen'],
  ['teach','taught','unterrichten'],['wear','wore','tragen (Kleidung)'],['fly','flew','fliegen'],['drive','drove','fahren (Auto)']
];

const PLURALS = [
  ['child','children','Unregelmäßig: one child, two children.'],
  ['man','men','Unregelmäßig: a wird zu e.'],
  ['woman','women','Unregelmäßig wie man: women.'],
  ['city','cities','Konsonant + y: Das y wird zu -ies.'],
  ['box','boxes','Nach x, s, sh und ch kommt -es.'],
  ['foot','feet','Unregelmäßig: oo wird zu ee.'],
  ['tooth','teeth','Unregelmäßig wie foot: oo wird zu ee.'],
  ['mouse','mice','Unregelmäßig: one mouse, two mice.'],
  ['baby','babies','Konsonant + y: Das y wird zu -ies.'],
  ['boy','boys','Vokal + y: einfach -s anhängen.'],
  ['bus','buses','Nach s kommt -es.'],
  ['watch','watches','Nach ch kommt -es.'],
  ['person','people','Unregelmäßig: one person, two people.'],
  ['sheep','sheep','Bleibt gleich: one sheep, ten sheep.'],
  ['knife','knives','-fe wird zu -ves.'],
  ['leaf','leaves','-f wird zu -ves.'],
  ['potato','potatoes','Viele Wörter mit Konsonant + o bekommen -es.'],
  ['photo','photos','Ausnahme: photo bekommt nur -s.'],
  ['party','parties','Konsonant + y: Das y wird zu -ies.'],
  ['glass','glasses','Nach s kommt -es.']
];

const TOPICS = [
{ id:'sp', part:1, name:'Simple Present', de:'Was regelmäßig passiert', test:[0,3],
  rule:`<p>Für Dinge, die <b>immer, oft oder regelmäßig</b> passieren.</p>
    <p><b>He, she, it – das s muss mit!</b></p>
    <ul><li>I play, he play<b>s</b></li><li>go, she go<b>es</b> · watch, he watch<b>es</b></li><li>cry, it cr<b>ies</b> (aber: play, plays)</li></ul>
    <p>Signalwörter: always, usually, often, sometimes, never, every day</p>`,
  items:[
  ['c','My brother ___ football every Saturday.','plays',['play','playing'],'My brother = he. Also mit s: he plays.'],
  ['c','We ___ in a small town.','live',['lives','living'],'Das s kommt nur bei he, she, it. Bei we bleibt das Verb, wie es ist.'],
  ['c','My friends ___ pizza.','like',['likes','liking'],'My friends = they. Bei they kommt kein s.'],
  ['t','Mia ___ to school by bus every day.',['goes'],'go','Mia = she. Bei go kommt -es: she goes.'],
  ['c','The shop ___ at nine every morning.','opens',['open','opening'],'The shop = it. Also mit s: it opens.'],
  ['t','My dad ___ TV every evening.',['watches'],'watch','Nach ch kommt -es: he watches.'],
  ['t','I ___ up at half past six every day.',['get'],'get','Bei I kommt kein s: I get up.'],
  ['t','The baby often ___ at night.',['cries'],'cry','Konsonant + y wird zu -ies: cry, cries.'],
  ['t','Tom always ___ with his dog after school.',['plays'],'play','Vor dem y steht ein Vokal (a), also nur -s: plays.'],
  ['x','My sister *have* a new phone.','has','have wird bei he, she, it zu has.'],
  ['x','He always *get* up at seven.','gets','Auch nach always gilt: he, she, it – das s muss mit.'],
  ['o','Er trinkt nie Kaffee.','He never drinks coffee.','never, often und always stehen vor dem Verb.'],
  ['o','Sie ist immer zu spät.','She is always late.','Bei am, is und are steht always dahinter.']
]},
{ id:'do', part:1, name:'do und does', de:'Fragen und Verneinung im Simple Present', test:[1,4],
  rule:`<p>Für Fragen und „nicht“ brauchst du einen Helfer: <b>do</b> oder <b>does</b>.</p>
    <ul><li><b>Do</b> you like tea? · I <b>don't</b> like tea.</li><li><b>Does</b> he like tea? · He <b>doesn't</b> like tea.</li></ul>
    <p>Das s steckt schon in do<b>es</b>. Das Verb danach bekommt <b>kein s</b> mehr.</p>
    <p>Bei am, is und are brauchst du kein do: Are you hungry?</p>`,
  items:[
  ['c','___ you like maths?','Do',['Does','Are'],'Bei you nimmst du Do. like ist ein normales Verb, deshalb passt Are nicht.'],
  ['c','___ your sister play the guitar?','Does',['Do','Is'],'Your sister = she. Also Does.'],
  ['c','He ___ like fish.',"doesn't",["don't","isn't"],"Bei he, she, it heißt es doesn't."],
  ['c','They ___ live here.',"don't",["doesn't","aren't"],"Bei they heißt es don't."],
  ['t',"Lisa doesn't ___ meat.",['eat'],'eat',"Das s steckt schon in doesn't. Danach kommt die Grundform: eat."],
  ['t','Where ___ your grandma live?',['does'],'do oder does?','Your grandma = she. Also does.'],
  ['c','___ you hungry?','Are',['Do','Does'],'hungry ist kein Verb. Hier brauchst du eine Form von be: Are you hungry?'],
  ['c','“Does Ben have a dog?” “Yes, he ___.”','does',['has','do'],'In der Kurzantwort wiederholst du den Helfer: Yes, he does.'],
  ['x','Does he *plays* tennis?','play','Das s steckt schon in Does. Also: Does he play tennis?'],
  ['x',"My parents *doesn't* speak Spanish.","don't","My parents = they. Also don't."],
  ['t','My brother ___ like spinach.',["doesn't",'does not'],'do + not',"My brother = he. Also doesn't."],
  ['o','Wann fängt die Schule an?','When does school start?','Reihenfolge: Fragewort, does, Person oder Sache, Verb.'],
  ['o','Ich mag keinen Kaffee.',"I don't like coffee.","Vor das Verb kommt don't."]
]},
{ id:'pp', part:1, name:'Present Progressive', de:'Was gerade jetzt passiert', test:[0,2],
  rule:`<p>Für Dinge, die <b>genau jetzt</b> passieren: <b>am / is / are + Verb mit -ing</b></p>
    <ul><li>I <b>am</b> read<b>ing</b>.</li><li>She <b>is</b> runn<b>ing</b>.</li><li>They <b>are</b> sing<b>ing</b>.</li></ul>
    <p>Signalwörter: now, right now, at the moment, Look!, Listen!</p>
    <p>Bei every day, usually und often nimmst du das Simple Present.</p>`,
  items:[
  ['c','Look! The dog ___ in the garden.','is running',['runs','run'],'Look! zeigt dir: Es passiert gerade. Also is + -ing.'],
  ['c','Emma ___ her homework right now.','is doing',['does','do'],'right now = genau jetzt. Also is + -ing.'],
  ['c','We ___ to the cinema every Friday.','go',['are going','goes'],'every Friday = regelmäßig. Also Simple Present.'],
  ['t','Be quiet! The baby ___.',['is sleeping',"'s sleeping"],'sleep','Es passiert gerade: is sleeping.'],
  ['t','Listen! They ___ a song.',['are singing',"'re singing"],'sing','Listen! = gerade jetzt. Bei they: are singing.'],
  ['c','He is ___ in the lake.','swimming',['swiming','swims'],'Kurzer Vokal + ein Konsonant: Der Konsonant verdoppelt sich, swimming.'],
  ['t','I ___ a letter at the moment.',['am writing',"'m writing"],'write','Das e am Ende fällt weg: write, writing. Bei I: am writing.'],
  ['c','Dad usually ___ the car on Sundays.','washes',['is washing','wash'],'usually = normalerweise. Also Simple Present mit -es.'],
  ['c','___ Tom working at the moment?','Is',['Does','Do'],'Bei Fragen mit -ing stellst du am, is oder are nach vorn.'],
  ['t','What ___ she wearing today?',['is'],'be','Bei she: is wearing.'],
  ['x','They are *play* football now.','playing','Nach are brauchst du hier die Form mit -ing.'],
  ['x','Look, it *rains* again!','is raining','Look zeigt: Es passiert gerade. Also: it is raining.'],
  ['o','Was machst du gerade?','What are you doing?','Reihenfolge: Fragewort, are, Person, Verb mit -ing.']
]},
{ id:'pa', part:1, name:'Simple Past', de:'Was gestern war', test:[0,3],
  rule:`<p>Für Dinge, die <b>vorbei</b> sind. Regelmäßige Verben bekommen <b>-ed</b>:</p>
    <ul><li>play<b>ed</b>, watch<b>ed</b></li><li>live, live<b>d</b> · stop, stop<b>ped</b> · tidy, tid<b>ied</b></li></ul>
    <p>be wird zu <b>was</b> (I, he, she, it) oder <b>were</b> (you, we, they).</p>
    <p>Signalwörter: yesterday, last week, two days ago, in 2020</p>`,
  items:[
  ['c','Yesterday we ___ football.','played',['play','have played'],'yesterday = vorbei. Also Simple Past mit -ed.'],
  ['t','Last night I ___ a film.',['watched'],'watch','last night = vorbei: watched.'],
  ['c','I ___ at home last night.','was',['were','am'],'Bei I, he, she, it heißt es was.'],
  ['t','She ___ her room yesterday.',['tidied'],'tidy','Konsonant + y wird zu -ied: tidied.'],
  ['c','My friends ___ very tired yesterday.','were',['was','are'],'My friends = they. Also were.'],
  ['t','The rain ___ ten minutes ago.',['stopped'],'stop','Kurzer Vokal: Das p verdoppelt sich, stopped.'],
  ['c','We ___ in Berlin in 2020.','lived',['live','have lived'],'in 2020 ist ein fester Zeitpunkt in der Vergangenheit. Also Simple Past.'],
  ['t','Two days ago I ___ to my friend on the phone.',['talked'],'talk','ago = vor. Das ist vorbei: talked.'],
  ['c','Welches Signalwort passt zum Simple Past?','ago',['now','every day'],'two days ago = vor zwei Tagen. Das ist vorbei.'],
  ['x','We *visit* our grandparents last weekend.','visited','last weekend ist vorbei. Also visited.'],
  ['x','They *was* at the beach yesterday.','were','Bei they heißt es were.'],
  ['o','Letzte Woche war das Wetter toll.','Last week the weather was great.','Nach der Zeitangabe geht es im Englischen mit dem Subjekt weiter, nicht mit dem Verb.']
]},
{ id:'ir', part:1, name:'Unregelmäßige Verben', de:'go, went und ihre Freunde', test:[2,12],
  rule:`<p>Viele wichtige Verben bekommen kein -ed. Diese Formen musst du auswendig lernen. Ein paar Gruppen helfen dir:</p>
    <ul><li>buy, b<b>ought</b> · think, th<b>ought</b> · bring, br<b>ought</b></li><li>drink, dr<b>a</b>nk · sing, s<b>a</b>ng · swim, sw<b>a</b>m</li><li>speak, sp<b>o</b>ke · write, wr<b>o</b>te · drive, dr<b>o</b>ve</li></ul>`,
  items: IRREGULAR.map(([v,p,d]) => ['t', `${v} (${d}): Yesterday they ___.`, [p], v,
    v==='read' ? 'Geschrieben gleich, aber die Vergangenheit klingt wie „red“.' : `${v}, ${p}. Ein unregelmäßiges Verb, ohne -ed.`])
},
{ id:'di', part:1, name:'did und didn’t', de:'Fragen und Verneinung im Simple Past', test:[1,2],
  rule:`<p>In der Vergangenheit heißt der Helfer für alle Personen <b>did</b>.</p>
    <ul><li><b>Did</b> you see him?</li><li>I <b>didn't</b> see him.</li></ul>
    <p>did zeigt schon die Vergangenheit. Danach kommt die <b>Grundform</b>: Did you <b>go</b>? (nicht: went)</p>
    <p>Bei was und were brauchst du kein did: Were you at home?</p>`,
  items:[
  ['c','___ you see the film yesterday?','Did',['Do','Were'],'yesterday = Vergangenheit. Der Helfer heißt Did.'],
  ['c','I ___ go to school yesterday.',"didn't",["don't","wasn't"],"Verneinung in der Vergangenheit: didn't + Grundform."],
  ['t','Did she ___ the bus this morning?',['catch'],'catch','Nach did kommt immer die Grundform: catch, nicht caught.'],
  ['c','“Did they win?” “No, they ___.”',"didn't",["don't","weren't"],"In der Kurzantwort wiederholst du den Helfer: No, they didn't."],
  ['t',"He didn't ___ his homework last night.",['do'],'do',"didn't ist der Helfer, do ist hier das normale Verb in der Grundform."],
  ['c','___ you at home last night?','Were',['Did','Was'],'at home ist kein Verb. Hier brauchst du be: Were you at home?'],
  ['t','What ___ you do last weekend?',['did'],'do, does oder did?','last weekend = vorbei. Also did.'],
  ['x','Did you *went* to the party?','go','Nach Did kommt die Grundform: go.'],
  ['x',"We didn't *saw* the teacher.",'see',"Nach didn't kommt die Grundform: see."],
  ['t','It ___ warm yesterday. It was really cold.',["wasn't",'was not'],'be + not',"be braucht kein did: It wasn't warm."],
  ['o','Wo hast du das gekauft?','Where did you buy that?','Reihenfolge: Fragewort, did, Person, Grundform.'],
  ['o','Sie hat mich nicht angerufen.',"She didn't call me.","didn't + Grundform: didn't call."]
]},
{ id:'pl', part:1, name:'Plural und ’s', de:'Mehrzahl und wem etwas gehört', test:[0,3],
  rule:`<p>Mehrzahl: meistens <b>-s</b>, nach s, x, ch und sh <b>-es</b>. Aus Konsonant + y wird <b>-ies</b>.</p>
    <p>Ein paar musst du lernen: children, men, women, feet, teeth, mice, people.</p>
    <p>Mit Apostroph zeigst du, <b>wem etwas gehört</b>:</p>
    <ul><li>eine Person: Tom<b>'s</b> bike</li><li>mehrere: my parents<b>'</b> room</li><li>Plural ohne s: the children<b>'s</b> toys</li></ul>`,
  items: PLURALS.map(([s,p,w]) => ['t', `one ${s}, two ___`, [p], s, w]).concat([
  ['c','das Fahrrad von Tom',"Tom's bike",['Toms bike',"Toms' bike"],"Bei einer Person: Name + 's. Im Englischen immer mit Apostroph."],
  ['c','das Zimmer meiner Eltern',"my parents' room",["my parent's room",'my parents room'],'Zwei Eltern: Das Wort endet schon auf s, also nur der Apostroph dahinter.'],
  ['x',"I have two *sister's*.",'sisters','Das ist nur die Mehrzahl. Da kommt kein Apostroph hin.'],
  ['x','There are five *womans* in the room.','women','woman ist unregelmäßig: women.'],
  ['c','das Spielzeug der Kinder',"the children's toys",["the childrens' toys",'the childrens toys'],"children hat kein Plural-s. Deshalb kommt 's dahinter."],
  ['c','I need some ___.','information',['informations','an information'],'information hat im Englischen keine Mehrzahl.']
])},
{ id:'kl', part:1, name:'Kleine Wörter', de:'a/an, some/any, much/many, this/these', test:[4,8],
  rule:`<ul><li><b>an</b> steht vor einem gesprochenen Vokal: an apple, an hour (stummes h), aber a uniform</li>
    <li><b>some</b> in normalen Sätzen und beim Anbieten</li><li><b>any</b> bei Verneinung und in den meisten Fragen</li>
    <li><b>many</b>: zählbar (many books) · <b>much</b>: nicht zählbar (much water)</li>
    <li>hier: <b>this</b>, Mehrzahl <b>these</b> · dort: <b>that</b>, Mehrzahl <b>those</b></li></ul>`,
  items:[
  ['c',"I'd like ___ apple, please.",'an',['a','many'],'apple beginnt mit einem Vokal. Also an.'],
  ['c','She has ___ dog.','a',['an','many'],'dog beginnt mit einem Konsonanten. Also a.'],
  ['c','He waited for ___ hour.','an',['a','many'],'Das h in hour spricht man nicht. Du hörst einen Vokal, also an.'],
  ['c','We have ___ milk in the fridge.','some',['any','many'],'Normaler Satz ohne Verneinung: some.'],
  ['c',"We haven't got ___ bread.",'any',['some','many'],'Verneinung: any.'],
  ['c','Are there ___ questions?','any',['much','a'],'In den meisten Fragen steht any.'],
  ['c','Would you like ___ tea?','some',['many','an'],'Du bietest etwas an. Dann steht auch in der Frage some.'],
  ['c','How ___ friends are coming?','many',['much','any'],'Freunde kann man zählen: many.'],
  ['c','How ___ money do you have?','much',['many','any'],'money ist im Englischen nicht zählbar: much.'],
  ['c',"There isn't ___ water in the bottle.",'much',['many','some'],'Wasser kann man nicht zählen: much.'],
  ['c','She wears ___ uniform at school.','a',['an','many'],'uniform klingt am Anfang wie „ju“. Das ist kein Vokal, also a.'],
  ['c','Look at ___ birds over there!','those',['this','that'],'Mehrzahl und weiter weg: those.'],
  ['c','___ book here is great.','This',['These','Those'],'Ein Buch, ganz nah: This.'],
  ['x',"I haven't got *some* time.",'any','Verneinung: any.'],
  ['x','How *much* books have you got?','many','Bücher kann man zählen: many.']
]},
{ id:'pf', part:2, name:'Present Perfect', de:'have done, mit since und for', test:[0],
  rule:`<p><b>have / has + 3. Form</b>: I <b>have seen</b> it. She <b>has gone</b>.</p>
    <p>Für Dinge, die bis jetzt wichtig sind, oder wenn egal ist, <b>wann</b> sie passiert sind.</p>
    <ul><li><b>since</b> + Zeitpunkt: since 2019, since Monday</li><li><b>for</b> + Zeitraum: for five years</li></ul>
    <p>Signalwörter: ever, never, just, already, yet. Bei yesterday und ago nimmst du das Simple Past.</p>`,
  items:[
  ['c','I have never ___ sushi.','eaten',['ate','eat'],'Nach have kommt die 3. Form: eat, ate, eaten.'],
  ['c','She ___ just arrived.','has',['have','does'],'Bei he, she, it heißt es has.'],
  ['c','We have lived here ___ 2019.','since',['for','ago'],'2019 ist ein Zeitpunkt: since.'],
  ['c','They have been friends ___ five years.','for',['since','ago'],'five years ist ein Zeitraum: for.'],
  ['t','Have you ever ___ to London?',['been'],'be','be, was/were, been.'],
  ['c','I ___ him yesterday.','saw',['have seen','seen'],'yesterday sagt genau, wann. Also Simple Past.'],
  ['t','Oh no, I have ___ my keys!',['lost'],'lose','lose, lost, lost.'],
  ['c','Have you finished your homework ___?','yet',['ago','since'],'yet heißt in Fragen „schon“ und steht am Ende.'],
  ['c','We have known Ben ___ a long time.','for',['since','ago'],'a long time ist ein Zeitraum: for.'],
  ['t','She has ___ three emails today.',['written'],'write','write, wrote, written.'],
  ['x','I have *saw* this film three times.','seen','see, saw, seen. Nach have kommt die 3. Form.'],
  ['x','He *have* already done his homework.','has','Bei he heißt es has.'],
  ['o','Warst du schon mal in London?','Have you ever been to London?','Reihenfolge: Have, Person, ever, 3. Form.']
]},
{ id:'mo', part:2, name:'müssen und dürfen', de:'have to, mustn’t, be allowed to, be able to', test:[2],
  rule:`<ul><li><b>have to / must</b> = müssen</li><li><b>mustn't</b> = nicht <b>dürfen</b> (Achtung!)</li>
    <li><b>don't have to</b> = nicht müssen</li><li><b>be allowed to</b> = dürfen</li><li><b>be able to / can</b> = können</li></ul>
    <p>Vergangenheit: I <b>had to</b> go. · I <b>was allowed to</b> go. · I <b>could</b> swim.</p>`,
  items:[
  ['c','We ___ wear a uniform at our school. It’s a rule.','have to',['has to','are able to'],'Es ist eine Regel, also müssen. Bei we: have to.'],
  ['c','My sister ___ to do her homework now.','has',['have','must'],'Vor to steht has oder have. Bei she: has to.'],
  ['c','You ___ use your phone in class. It’s forbidden!',"mustn't",["don't have to",'have to'],"Es ist verboten: mustn't = nicht dürfen."],
  ['c','Tomorrow is Sunday. We ___ go to school.',"don't have to",["mustn't",'have to'],"Es ist nicht nötig: don't have to = nicht müssen."],
  ['c',"You mustn't run here. Was heißt das?",'Du darfst hier nicht rennen.',['Du musst hier nicht rennen.','Du kannst hier nicht rennen.'],"mustn't klingt wie „muss nicht“, heißt aber „darf nicht“."],
  ['c','Are you ___ to stay up late?','allowed',['allow','must'],'dürfen = be allowed to.'],
  ['t','Yesterday I ___ to help my dad.',['had'],'have','Vergangenheit von have to: had to.'],
  ['c','She ___ already swim when she was four.','could',['can','must'],'Vergangenheit von can: could.'],
  ['c',"I wasn't able ___ the door.",'to open',['open','opening'],'Nach able kommt to + Grundform.'],
  ['x','He *musts* go home now.','must','must bekommt nie ein s, auch nicht bei he, she, it.'],
  ['o','Ich darf heute nicht ausgehen.',"I'm not allowed to go out today.",'nicht dürfen = be not allowed to.']
]},
{ id:'if', part:2, name:'will und if', de:'Zukunft und Wenn-Sätze', test:[2],
  rule:`<p>Zukunft: <b>will + Grundform</b>. It will rain. Verneint: <b>won't</b>.</p>
    <p>Wenn-Sätze: im if-Teil <b>Simple Present</b>, im anderen Teil <b>will</b>.</p>
    <ul><li>If it <b>rains</b>, we <b>will stay</b> at home.</li></ul>
    <p>Merke: Im if-Teil steht kein will.</p><p>I will heißt „ich werde“. „Ich will“ heißt I want to.</p>`,
  items:[
  ['c','I think it ___ rain tomorrow.','will',['wills','is'],'Vermutung über die Zukunft: will + Grundform.'],
  ['c','If it rains, we ___ at home.','will stay',['stayed','would stay'],'if-Teil im Simple Present, im anderen Teil will.'],
  ['c',"If you ___ hungry, I'll make you a sandwich.",'are',['will be','were'],'Im if-Teil steht kein will, sondern Simple Present.'],
  ['c',"She ___ come to the party tomorrow. She's ill.","won't",["willn't","doesn't"],"will + not wird zu won't."],
  ['c','I will help you. Was heißt „I will“?','Ich werde',['Ich will','Ich würde'],'Falscher Freund: „Ich will“ heißt I want to.'],
  ['t',"If she ___ for the test, she'll get a good mark.",['studies'],'study','if-Teil: Simple Present. Bei she wird study zu studies.'],
  ['t','If we miss the bus, we ___ late.',['will be',"'ll be"],'be','Im Hauptteil steht will + Grundform: will be.'],
  ['t','What ___ you do if you win the match?',['will'],'Zukunft','Im Hauptteil steht will.'],
  ['x','If she *come* to the party, I will be happy.','comes','if-Teil: Simple Present. Bei she mit s: comes.'],
  ['x','If you are late, the teacher *is* be angry.','will','Im Hauptteil: will + Grundform. Also will be angry.'],
  ['o','Wenn du willst, helfe ich dir.',"If you want, I'll help you.",'if-Teil: Simple Present. Hauptteil: will.']
]},
{ id:'re', part:2, name:'who, which, myself', de:'Relativsätze und -self-Wörter', test:[0],
  rule:`<p>Mehr über jemanden oder etwas sagen:</p>
    <ul><li>Personen: <b>who</b> · Dinge: <b>which</b> · beides geht: <b>that</b></li></ul>
    <p>mich / dich / sich selbst: <b>myself, yourself, himself, herself, itself, ourselves, yourselves, themselves</b></p>
    <p>Achtung: sich treffen heißt nur meet, sich fühlen nur feel.</p>`,
  items:[
  ['c','The girl ___ lives next door is from Spain.','who',['which','what'],'Das Mädchen ist eine Person: who.'],
  ['c','This is the bike ___ I got for my birthday.','which',['who','what'],'Das Fahrrad ist ein Ding: which.'],
  ['c','A waiter is someone ___ brings the food.','who',['which','where'],'someone ist eine Person: who.'],
  ['c','I like films ___ are funny.','that',['who','what'],'Filme sind Dinge: which oder that. what geht hier nicht.'],
  ['c','Ouch! I’ve cut ___!','myself',['me','mine'],'Ich habe mich selbst geschnitten: myself.'],
  ['c','They enjoyed ___ at the party.','themselves',['them','theirselves'],'enjoy themselves = sich amüsieren. Die Form theirselves gibt es nicht.'],
  ['c','Tom and I painted the room ___.','ourselves',['us','ourself'],'Tom and I = we. Dazu gehört ourselves.'],
  ['t','She looked at ___ in the mirror and smiled at her own face.',['herself'],'…self','Sie sieht sich selbst: herself.'],
  ['t','He taught ___ to play the guitar, without a teacher.',['himself'],'…self','Er hat es sich selbst beigebracht: himself.'],
  ['c','We often meet ___ the station. (Wir treffen uns oft am Bahnhof.)','at',['us at','ourselves at'],'sich treffen heißt einfach meet, ohne us oder ourselves.'],
  ['x','The man *which* lives here is a doctor.','who','Der Mann ist eine Person: who.'],
  ['x',"Be careful, Ben! Don't hurt *you*!",'yourself','Ben soll sich nicht selbst wehtun: yourself.']
]}
];

/* since / for / ago */
TOPICS.push({ id:'fs', part:2, soon:true, name:'for, since, ago', de:'Seit wann und wie lange?', test:[0],
  rule:`<ul><li><b>since</b> + Startpunkt: since Monday, since 2019</li><li><b>for</b> + Dauer: for two days, for a year</li>
    <li>Dauer + <b>ago</b> = vor: two days ago</li></ul>
    <p>Geht es bis heute? Dann <b>have / has + 3. Form</b>:</p>
    <ul><li>I <b>have lived</b> here <b>since</b> 2019.</li><li>I <b>have lived</b> here <b>for</b> five years.</li></ul>
    <p>Bei <b>ago</b> ist es vorbei, also Simple Past: I <b>moved</b> here two years <b>ago</b>.</p>`,
  items:[
  ['c','I have had this phone ___ Christmas.','since',['for','ago'],'Christmas ist ein Startpunkt: since.'],
  ['c','She has been ill ___ three days.','for',['since','ago'],'three days ist eine Dauer: for.'],
  ['z','I have known Mia ___ 2021.','since',['for','ago'],'2021','2021 ist ein Startpunkt: since.'],
  ['z','I have played tennis ___ two years.','for',['since','ago'],'two years','two years ist eine Dauer: for.'],
  ['s','Startpunkt oder Dauer?',[['since',['Monday','2020','last summer']],['for',['two weeks','an hour','a long time']]],'Startpunkt: since. Dauer: for.'],
  ['m','Was heißt das?',[['since Monday','seit Montag'],['for two days','seit zwei Tagen'],['two days ago','vor zwei Tagen'],['on Monday','am Montag']],'„seit“ heißt since oder for. Startpunkt: since. Dauer: for.'],
  ['z','I met Ben two weeks ___.','ago',['since','for'],'two weeks','ago = vor. Es steht hinter der Zeit.'],
  ['c','I got my dog two years ___.','ago',['since','for'],'ago = vor. Es steht hinter der Zeit.'],
  ['b','Was passt zu „since“?',['yesterday','my birthday',"8 o'clock"],['ten minutes','a month','three years'],'since braucht einen Startpunkt. Eine Dauer passt zu for.'],
  ['x','I *live* here since 2019.','have lived','Von 2019 bis heute: have + 3. Form.'],
  ['q','How long have you had your dog?','For three years.',['Since three years.','Three years ago.'],'three years ist eine Dauer: for.'],
  ['c','We ___ friends since last year.','have been',['are','were'],'Seit letztem Jahr bis heute: have + 3. Form.'],
  ['b','Was passt zu „for“?',['five minutes','a week','ten years'],['Friday','2018','last night'],'for braucht eine Dauer. Ein Startpunkt passt zu since.'],
  ['t','She has ___ at this school for two years.',['been'],'be','be, was/were, been. Nach has kommt die 3. Form.'],
  ['h','He has been here for an hour.',['since','have'],'an hour ist eine Dauer: for.'],
  ['z','Dad has worked there ___ April.','since',['for','ago'],'April','April ist ein Startpunkt: since.'],
  ['x','I have known her *since* five years.','for','five years ist eine Dauer: for.'],
  ['q','When did you get your phone?','Two months ago.',['For two months.','Since two months.'],'When fragt nach dem Zeitpunkt: vor zwei Monaten, two months ago.'],
  ['z','We moved here a year ___.','ago',['since','for'],'a year','Der Umzug ist vorbei: ago mit Simple Past.'],
  ['s','Welche Zeitform passt dazu?',[['Simple Past',['two days ago','yesterday','last week']],['Present Perfect',['since May','since 2020','not yet']]],'Vorbei: Simple Past. Bis heute: Present Perfect.'],
  ['c','I saw Tom an hour ___.','ago',['since','for'],'Vor einer Stunde: an hour ago.'],
  ['p','Was gehört zusammen?',[['since','Startpunkt'],['for','Dauer'],['ago','vor'],['already','schon']],'since: Startpunkt. for: Dauer. ago: vor.'],
  ['o','Ich kenne ihn seit zwei Jahren.','I have known him for two years.','Dauer bis heute: have known und for.']
]});

/* Playful exercises. They are added after each topic's own list. */
const PLAY = {
sp:[
  ['s','Braucht das Verb ein s?',[['mit s',['he','she','my dog']],['ohne s',['we','they','you']]],'He, she, it, das s muss mit!'],
  ['m','Verbinde mit der he-Form.',[['go','goes'],['watch','watches'],['cry','cries'],['have','has']],'Nach o und ch kommt -es, aus y wird -ies. have wird zu has.'],
  ['q','What do you do on Sundays?','I play tennis.',['I plays tennis.','I playing tennis.'],'Bei I kommt kein s: I play.'],
  ['b','Was passt zu „he“?',['plays','goes','likes'],['play','have','do'],'Bei he muss das s mit.'],
  ['h','My sister goes to bed at nine.',['go','night'],'My sister = she. Also goes.']],
do:[
  ['q','Do you like pizza?','Yes, I do.',['Yes, I like.','Yes, I does.'],'In der Kurzantwort wiederholst du den Helfer: do.'],
  ['s','do oder does?',[['do',['you','they','your friends']],['does',['he','it','your sister']]],'Bei he, she, it heißt es does.'],
  ['m','Verbinde Frage und Antwort.',[['Do you swim?','Yes, I do.'],['Does he swim?','Yes, he does.'],['Do they swim?','Yes, they do.'],['Does she swim?','Yes, she does.']],'Die Antwort nimmt den Helfer aus der Frage.'],
  ['q','Does your brother play football?',"No, he doesn't.",["No, he don't.",'No, he plays not.'],"Bei he heißt es doesn't."],
  ['h',"She doesn't like cheese.",["don't",'likes'],"Bei she: doesn't. Danach die Grundform."]],
pp:[
  ['s','Welche Zeitform passt dazu?',[['Simple Present',['always','every day','often']],['Progressive',['now','at the moment','Look!']]],'Regelmäßig: Simple Present. Gerade jetzt: Present Progressive.'],
  ['m','Verbinde mit der ing-Form.',[['run','running'],['make','making'],['play','playing'],['lie','lying']],'run verdoppelt das n. Bei make fällt das e weg. Aus ie wird y.'],
  ['q','What are you doing?',"I'm making a cake.",['I make a cake.','I making a cake.'],'Gerade jetzt: am, is oder are + ing.'],
  ['b','Was ist richtig geschrieben?',['swimming','writing','playing'],['swiming','writeing','runing'],'swim und run verdoppeln den letzten Buchstaben. Bei write fällt das e weg.'],
  ['h','They are playing in the garden.',['is','play'],'Bei they heißt es are.']],
pa:[
  ['s','was oder were?',[['was',['I','he','the dog']],['were',['we','you','my friends']]],'I, he, she, it: was. Alle anderen: were.'],
  ['m','Verbinde mit der Vergangenheit.',[['play','played'],['stop','stopped'],['try','tried'],['like','liked']],'stop verdoppelt das p. Bei try wird y zu -ied.'],
  ['b','Was passt zum Simple Past?',['yesterday','last week','in 2020'],['now','every day','tomorrow'],'Das Simple Past erzählt, was vorbei ist.'],
  ['q','What did you do at the weekend?','I visited my grandma.',['I visit my grandma.','I have visit my grandma.'],'Das Wochenende ist vorbei: visited.'],
  ['h','We watched a film last night.',['watch','light'],'last night ist vorbei: watched.']],
ir:[
  ['m','Verbinde mit der Vergangenheit.',[['go','went'],['see','saw'],['buy','bought'],['take','took']],'Diese vier brauchst du ständig.'],
  ['p','Finde Verb und Vergangenheit.',[['think','thought'],['come','came'],['make','made'],['find','found']],'think, thought · come, came · make, made · find, found'],
  ['b','Was ist Vergangenheit?',['bought','ran','knew'],['bring','sleep','win'],'buy, bought · run, ran · know, knew'],
  ['m','Verbinde mit der Vergangenheit.',[['eat','ate'],['drink','drank'],['write','wrote'],['give','gave']],'eat, ate · drink, drank · write, wrote · give, gave'],
  ['h','He bought a new bike.',['buy','blue'],'buy, bought.'],
  ['p','Finde Verb und Vergangenheit.',[['fly','flew'],['swim','swam'],['tell','told'],['say','said']],'fly, flew · swim, swam · tell, told · say, said']],
di:[
  ['b','Was passt? „Did you ___?“',['go','see','eat'],['went','saw','ate'],'Nach did kommt immer die Grundform.'],
  ['q','Did you see the match?',"No, I didn't.",["No, I didn't saw.","No, I don't saw."],"Kurzantwort mit did: No, I didn't."],
  ['m','Verbinde Frage und Antwort.',[['Where did he go?','To the park.'],['When did he go?','At six.'],['Who did he meet?','His friends.'],['What did he eat?','A burger.']],'where = wo oder wohin, when = wann, who = wer oder wen, what = was'],
  ['h',"I didn't go to school.",['went',"don't"],"Nach didn't kommt die Grundform: go."],
  ['q','Where did you go?','I went to the zoo.',['I goed to the zoo.','I go to the zoo.'],'In der Antwort steht die Vergangenheit: went.']],
pl:[
  ['p','Finde Einzahl und Mehrzahl.',[['child','children'],['foot','feet'],['mouse','mice'],['man','men']],'Diese vier sind unregelmäßig.'],
  ['s','Welche Endung in der Mehrzahl?',[['-s',['dog','book']],['-es',['bus','box']],['-ies',['baby','city']]],'Nach s und x kommt -es. Aus Konsonant + y wird -ies.'],
  ['m','Verbinde mit der Mehrzahl.',[['tooth','teeth'],['knife','knives'],['woman','women'],['party','parties']],'tooth, teeth · knife, knives · woman, women · party, parties'],
  ['b','Was ist Mehrzahl?',['people','children','feet'],['person','tooth','man'],'one person, two people · one child, two children · one foot, two feet'],
  ['h',"This is my sister's room.",['these','rooms'],"Wem gehört es? Name oder Person + 's."]],
kl:[
  ['s','a oder an?',[['a',['dog','book','uniform']],['an',['apple','egg','hour']]],'Es zählt, was du hörst: a uniform („ju“), an hour (das h ist stumm).'],
  ['b','Was kann man zählen?',['apple','book','friend'],['milk','money','rice'],'Zählbar: many. Nicht zählbar: much.'],
  ['q','Have you got any pets?',"No, I haven't got any.",["No, I haven't got some.","No, I haven't got no."],'In der Verneinung steht any.'],
  ['s','much oder many?',[['much',['water','money','time']],['many',['friends','books','apples']]],'Zählbar: many. Nicht zählbar: much.'],
  ['h','There are some apples on the table.',['any','is'],'Mehrere Äpfel: There are some.']],
pf:[
  ['m','Verbinde mit der 3. Form.',[['go','gone'],['see','seen'],['eat','eaten'],['do','done']],'go, went, gone · see, saw, seen · eat, ate, eaten · do, did, done'],
  ['s','have oder has?',[['have',['I','we','my friends']],['has',['he','Mia','my cat']]],'Bei he, she, it heißt es has.'],
  ['q','Have you ever been to London?',"No, I haven't.",["No, I didn't.","No, I don't."],'Die Antwort nimmt den Helfer aus der Frage: have.'],
  ['p','Finde Verb und 3. Form.',[['write','written'],['be','been'],['lose','lost'],['take','taken']],'write, wrote, written · be, was, been · lose, lost, lost · take, took, taken'],
  ['h','I have never seen snow.',['saw','ever'],'Nach have kommt die 3. Form: seen.']],
mo:[
  ['m','Was heißt das?',[['have to','müssen'],["mustn't",'nicht dürfen'],["don't have to",'nicht müssen'],['be able to','können']],"Achtung: mustn't heißt nicht dürfen!"],
  ['q','Can you come to the cinema?','Sorry, I have to study.',['Sorry, I has to study.','Sorry, I must to study.'],'Bei I: have to. Nach must steht kein to.'],
  ['p','Was gehört zusammen?',[['be allowed to','dürfen'],['had to','musste'],['could','konnte'],['must','müssen']],'be allowed to: dürfen. had to: musste. could: konnte.'],
  ['h',"You don't have to help me.",["mustn't",'has'],"don't have to = nicht müssen."]],
if:[
  ['s','Wo steht das im Wenn-Satz?',[['if-Teil',['it rains','she calls','we win']],['Hauptteil',["I'll help","we'll be late","he'll come"]]],'Im if-Teil steht kein will. Im Hauptteil steht will.'],
  ['m','Verbinde die Sätze.',[['If it rains,',"we'll stay at home."],["If I'm hungry,","I'll eat something."],['If we win,',"we'll have a party."],["If you're cold,",'you can have my jacket.']],'if-Teil: Simple Present. Hauptteil: will oder can.'],
  ['q','What will you do if it rains?',"I'll watch a film.",['I watched a film.','I watching a film.'],"Zukunft: I'll = I will."],
  ['h',"I won't forget your birthday.",['want',"don't"],"won't = will not."]],
re:[
  ['s','Person oder Ding?',[['who',['the girl','my teacher','the man']],['which',['the bike','a film','the book']]],'Personen: who. Dinge: which.'],
  ['m','Was gehört zusammen?',[['I','myself'],['he','himself'],['we','ourselves'],['they','themselves']],'I, myself · he, himself · we, ourselves · they, themselves'],
  ['q','Who is that?',"That's the boy who lives next door.",["That's the boy which lives next door.","That's the boy what lives next door."],'Der Junge ist eine Person: who.'],
  ['p','Was gehört zusammen?',[['you','yourself'],['she','herself'],['it','itself'],['you two','yourselves']],'Eine Person: yourself. Mehrere: yourselves.'],
  ['h','He taught himself to swim.',['herself','thought'],'Er hat es sich selbst beigebracht: himself.']]
};
for (const t of TOPICS) if (PLAY[t.id]) t.items.push(...PLAY[t.id]);

/* Vocabulary: [English, German, short explanation, example sentence]. A slash separates several right answers.
   Themes with school:true also appear directly on the Themen page. */
const VOCAB = [
{ id:'va', name:'Schule', items:[
  ['subject','Schulfach','Zum Beispiel Mathe, Englisch oder Sport.','My favourite subject is art.'],
  ['timetable','Stundenplan','Da steht, wann du welches Fach hast.',"What's on our timetable today?"],
  ['mark','Note','Die bekommst du für einen Test.','I got a good mark in English.'],
  ['mistake','Fehler','Etwas, das nicht richtig ist.','I made only one mistake.'],
  ['break','Pause','Freie Zeit zwischen den Stunden.','We play football in the break.'],
  ['exercise book','Heft','Darin schreibst du im Unterricht.','Open your exercise book, please.'],
  ['pencil case','Federmäppchen','Darin sind deine Stifte.','My pencil case is blue.'],
  ['to explain','erklären','So reden, dass es jemand versteht.','Can you explain this word?'],
  ['to repeat','wiederholen','Etwas noch einmal sagen oder machen.','Please repeat the sentence.'],
  ['to improve','verbessern','Besser werden.','I want to improve my English.'],
  ['to borrow','sich ausleihen','Du nimmst etwas und gibst es zurück.','Can I borrow your pen?'],
  ['to lend','verleihen','Du gibst etwas und bekommst es zurück.','Can you lend me your ruler?'],
  ['to pass','bestehen','Einen Test schaffen.','I hope I pass the test.'],
  ['to fail','durchfallen','Einen Test nicht schaffen.',"Don't worry, you won't fail."],
  ['to forget','vergessen','Nicht mehr daran denken.',"Don't forget your homework!"],
  ['difficult','schwierig','Das Gegenteil von easy.','This question is difficult.']]},
{ id:'vh', name:'Schulsachen', school:true, items:[
  ['pen','Kugelschreiber','Damit schreibst du, meistens in Blau.','Can I have a blue pen?'],
  ['pencil','Bleistift','Den kannst du wieder wegradieren.','I draw with a pencil.'],
  ['book','Buch','Darin kannst du lesen.','This book is really good.'],
  ['rubber / eraser','Radiergummi','Damit machst du Bleistift wieder weg.','Can I use your rubber?'],
  ['ruler','Lineal','Damit ziehst du gerade Linien.','Draw a line with your ruler.'],
  ['pencil sharpener / sharpener','Anspitzer','Er macht deinen Bleistift wieder spitz.','Where is my pencil sharpener?'],
  ['fountain pen','Füller','Er schreibt mit Tinte.','She writes with a fountain pen.'],
  ['felt-tip / felt tip / felt-tip pen / felt tip pen','Filzstift','Damit malst du bunte Bilder.','I need a red felt-tip.'],
  ['highlighter','Textmarker','Damit machst du wichtige Wörter bunt.','Use a yellow highlighter.'],
  ['scissors','Schere','Damit schneidest du Papier. Immer Plural!','Where are my scissors?'],
  ['glue','Klebstoff','Damit klebst du etwas fest.','I need some glue.'],
  ['paper','Papier','Darauf schreibst oder malst du.','Can I have some paper, please?'],
  ['schoolbag / school bag','Schultasche','Darin trägst du alles zur Schule.','My schoolbag is so heavy!'],
  ['folder','Ordner','Darin sammelst du lose Blätter.','Put it in your folder.'],
  ['notebook','Notizbuch','Darin schreibst du deine Ideen auf.','I write everything in my notebook.'],
  ['dictionary','Wörterbuch','Da schaust du neue Wörter nach.','Look it up in a dictionary.'],
  ['calculator','Taschen\u00adrechner','Er rechnet für dich.','You can use a calculator.'],
  ['compasses / compass','Zirkel','Damit zeichnest du Kreise. Meistens Plural!','Draw a circle with your compasses.'],
  ['lunch box / lunchbox','Brotdose','Darin ist dein Essen für die Pause.','There is an apple in my lunch box.'],
  ['water bottle','Trinkflasche','Daraus trinkst du in der Pause.','My water bottle is empty.']]},
{ id:'vi', name:'Klassenzimmer', school:true, items:[
  ['classroom','Klassen\u00adzimmer','Dort hast du Unterricht.','Our classroom is very big.'],
  ['desk','Schreibtisch','Daran sitzt du und schreibst.','Put your books on the desk.'],
  ['chair','Stuhl','Darauf sitzt du.','We need two more chairs.'],
  ['board','Tafel','Daran steht, was du abschreiben sollst.','Look at the board, please.'],
  ['chalk','Kreide','Damit schreibt man an die Tafel.','There is no chalk left.'],
  ['sponge','Schwamm','Er macht die Tafel sauber.','The sponge is wet.'],
  ['shelf','Regal','Dort stehen die Bücher. Plural: shelves!','The books are on the shelf.'],
  ['bin','Mülleimer','Dort landet der Abfall.','Throw it in the bin.'],
  ['worksheet','Arbeitsblatt','Ein Blatt mit Übungen.','Please finish the worksheet.'],
  ['homework','Hausaufgaben','Die machst du nach der Schule. Kein Plural!','Have you done your homework?'],
  ['lesson','Unterrichts\u00adstunde','Sie dauert oft 45 Minuten.','The first lesson starts at eight.'],
  ['headteacher / head teacher','Schulleitung','Er oder sie ist Chef der Schule.','Our headteacher is very friendly.'],
  ['classmate','Mitschüler','Er oder sie geht in deine Klasse.','I like my classmates.'],
  ['gym','Turnhalle','Dort hast du Sport.','We play basketball in the gym.'],
  ['canteen','Mensa','Dort gibt es Mittagessen.','We have lunch in the canteen.'],
  ['playground','Schulhof','Dort bist du in der Pause.','They are in the playground.'],
  ['library','Bücherei','Dort kannst du Bücher ausleihen.','I often read in the library.']]},
{ id:'vb', name:'Freunde und Gefühle', items:[
  ['angry','wütend','Wenn dich etwas richtig ärgert.','Why are you so angry?'],
  ['proud','stolz','Wenn dir etwas gut gelungen ist.','My parents are proud of me.'],
  ['worried','besorgt','Wenn du dir Sorgen machst.','Mum is worried about you.'],
  ['jealous','eifersüchtig','Wenn du haben willst, was andere haben.','He is jealous of his brother.'],
  ['bored','gelangweilt','Wenn du nichts zu tun hast.',"I am bored. Let's go out!"],
  ['excited','aufgeregt','Wenn du dich riesig auf etwas freust.','We are excited about the trip.'],
  ['lonely','einsam','Wenn du dich allein fühlst.','She feels lonely in the new town.'],
  ['surprised','überrascht','Wenn du etwas nicht erwartet hast.','I was surprised to see him.'],
  ['to trust','vertrauen','Glauben, dass jemand ehrlich ist.','You can trust me.'],
  ['to argue','streiten','Mit Worten, nicht mit Fäusten.','They argue all the time.'],
  ['to apologize / to apologise','sich entschuldigen','Sorry sagen.','You should apologize to her.'],
  ['to promise','versprechen','Sagen, dass du es ganz sicher machst.',"I promise I'll help you."],
  ['secret','Geheimnis','Das darf niemand wissen.','Can you keep a secret?'],
  ['advice','Rat','Du sagst, was jemand tun soll. Kein Plural!','Thank you for your advice.'],
  ['neighbour / neighbor','Nachbar','Wohnt gleich nebenan.','Our neighbour has got a cat.'],
  ['friendship','Freundschaft','Das, was Freunde verbindet.','Friendship is important to me.']]},
{ id:'vc', name:'Reisen und Stadt', items:[
  ['journey','Reise','Der Weg von einem Ort zum anderen.','The journey took five hours.'],
  ['luggage','Gepäck','Koffer und Taschen. Kein Plural!','Where is our luggage?'],
  ['platform','Bahnsteig','Dort wartest du auf den Zug.','The train leaves from platform two.'],
  ['station','Bahnhof','Dort halten die Züge.',"Let's meet at the station."],
  ['airport','Flughafen','Dort starten Flugzeuge.','The airport is very big.'],
  ['map','Stadtplan','Er zeigt dir den Weg.','Look at the map!'],
  ['sights','Sehens\u00adwürdigkeiten','Zum Beispiel Big Ben in London.','We saw all the sights.'],
  ['abroad','im Ausland','In einem anderen Land.','My aunt lives abroad.'],
  ['to arrive','ankommen','Das Ziel erreichen.','We arrive at six.'],
  ['to get lost','sich verlaufen','Den Weg nicht mehr finden.','It is easy to get lost here.'],
  ['to cross','überqueren','Auf die andere Seite gehen.','Cross the street here.'],
  ['to turn left','links abbiegen','Das Gegenteil ist turn right.','Turn left at the church.'],
  ['straight on','geradeaus','Nicht links und nicht rechts.','Go straight on.'],
  ['opposite','gegenüber','Auf der anderen Seite.','The bank is opposite the park.'],
  ['bridge','Brücke','Sie führt über einen Fluss.','Walk over the bridge.'],
  ['traffic lights','Ampel','Rot, gelb, grün. Immer Plural!','Stop at the traffic lights.']]},
{ id:'vd', name:'Essen und Alltag', items:[
  ['meal','Mahlzeit','Frühstück, Mittagessen oder Abendessen.','Dinner is my favourite meal.'],
  ['vegetables','Gemüse','Karotten, Erbsen und so weiter.','Eat your vegetables!'],
  ['meat','Fleisch','Vegetarier essen das nicht.',"She doesn't eat meat."],
  ['spicy','scharf','Es brennt auf der Zunge.','This soup is very spicy.'],
  ['delicious','köstlich','Es schmeckt richtig gut.','The cake is delicious!'],
  ['thirsty','durstig','Wenn du etwas trinken willst.','I am thirsty. Can I have some water?'],
  ['recipe','Rezept','Da steht, wie man etwas kocht.',"This is my grandma's recipe."],
  ['bill','Rechnung','Die bezahlst du im Restaurant.','Can we have the bill, please?'],
  ['plate','Teller','Darauf liegt dein Essen.','Put the pizza on a plate.'],
  ['fridge','Kühlschrank','Darin bleibt die Milch kalt.','The milk is in the fridge.'],
  ['to order','bestellen','Im Restaurant sagen, was du willst.','I would like to order a burger.'],
  ['to tidy up','aufräumen','Alles wieder an seinen Platz tun.','I have to tidy up my room.'],
  ['to wash up','abwaschen','Teller und Tassen sauber machen.','Can you help me wash up?'],
  ['to wake up','aufwachen','Aufhören zu schlafen.','I wake up at seven.'],
  ['to get dressed','sich anziehen','T-Shirt, Hose, Socken: fertig!','Get dressed, we are late!'],
  ['rubbish','Müll','Der kommt in die Tonne.','Please take out the rubbish.']]},
{ id:'ve', name:'Freizeit und Medien', items:[
  ['message','Nachricht','Die schickst du mit dem Handy.','I sent you a message.'],
  ['screen','Bildschirm','Darauf schaust du gerade.','My screen is broken.'],
  ['advert','Werbung','Sie will, dass du etwas kaufst.','This advert is funny.'],
  ['pocket money','Taschengeld','Geld, das du von deinen Eltern bekommst.','I get my pocket money on Friday.'],
  ['competition','Wettbewerb','Der Beste gewinnt.','Our band won the competition.'],
  ['goal','Tor','Beim Fußball: Der Ball ist drin!','She scored a goal.'],
  ['coach','Trainer','Er oder sie trainiert dein Team.','Our coach is really nice.'],
  ['opponent','Gegner','Gegen den spielst du.','Our opponent was too strong.'],
  ['audience','Publikum','Die Leute, die zuschauen.','The audience loved the show.'],
  ['stage','Bühne','Dort stehen die Schauspieler.','The singer is on stage.'],
  ['to join','mitmachen','Dazukommen, zum Beispiel in ein Team.','Do you want to join our team?'],
  ['to practise / to practice','üben','Immer wieder machen, bis es klappt.','I practise the guitar every day.'],
  ['to choose','auswählen','Eins von mehreren nehmen.','You can choose a colour.'],
  ['to spend','ausgeben','Mit Geld bezahlen.',"Don't spend all your money!"],
  ['to record','aufnehmen','Ton oder Video speichern.',"Let's record a video."],
  ['to cheer','jubeln','Laut rufen, weil du dich freust.','The fans cheer for their team.']]},
{ id:'vf', name:'Natur', items:[
  ['environment','Umwelt','Die Natur um uns herum.','We must help the environment.'],
  ['to protect','schützen','Aufpassen, dass nichts passiert.','We have to protect the animals.'],
  ['pollution','Verschmutzung','Schmutz in Luft oder Wasser.','Pollution is a big problem.'],
  ['forest','Wald','Dort stehen ganz viele Bäume.','There are deer in the forest.'],
  ['field','Feld','Dort wächst zum Beispiel Mais.','The cows are in the field.'],
  ['lake','See','Wasser mit Land drum herum.','We swam in the lake.'],
  ['river','Fluss','Er fließt bis ins Meer.','The river is very long.'],
  ['coast','Küste','Dort trifft das Land auf das Meer.','They live on the coast.'],
  ['wave','Welle','Surfer lieben sie.','That was a huge wave!'],
  ['island','Insel','Land mit Wasser drum herum.','Britain is an island.'],
  ['thunderstorm','Gewitter','Mit Blitz und Donner.','I am afraid of thunderstorms.'],
  ['sunset','Sonnen\u00aduntergang','Abends wird der Himmel rot.','What a beautiful sunset!'],
  ['dangerous','gefährlich','Das Gegenteil von safe.','Sharks can be dangerous.'],
  ['to feed','füttern','Einem Tier Essen geben.','Can I feed your axolotl?'],
  ['to grow','wachsen','Größer werden.','Plants need water to grow.'],
  ['to hunt','jagen','Tiere fangen, um sie zu fressen.','Lions hunt at night.']]},
{ id:'vg', name:'Kleine Helfer', items:[
  ['maybe','vielleicht','Du bist nicht sicher.','Maybe he is ill.'],
  ['suddenly','plötzlich','Ganz schnell und überraschend.','Suddenly the door opened.'],
  ['almost','fast','Nicht ganz, aber nah dran.','I am almost ready.'],
  ['instead','stattdessen','Etwas anderes dafür.',"Let's walk instead."],
  ['although','obwohl','Etwas passiert trotzdem.','Although it rained, we had fun.'],
  ['until','bis','Dann hört es auf.','Wait until I come back.'],
  ['while','während','Zwei Dinge zur gleichen Zeit.','I listen to music while I cook.'],
  ['usually','normalerweise','Meistens ist es so.','I usually get up at seven.'],
  ['still','immer noch','Es hat nicht aufgehört.','Are you still hungry?'],
  ['without','ohne','Das Gegenteil von with.',"I can't live without music."],
  ['enough','genug','Mehr brauchst du nicht.','We have enough time.'],
  ['together','zusammen','Nicht allein.',"Let's do it together."],
  ['again','wieder','Noch einmal.','Can you say that again?'],
  ['between','zwischen','In der Mitte von zwei Dingen.','I sit between Mia and Tom.'],
  ['through','durch','Auf der einen Seite rein, auf der anderen raus.','We walked through the park.'],
  ['because','weil','Du sagst den Grund.','I am tired because I got up early.']]}
];
