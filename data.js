/* All learning content. Edit here to change or add exercises.

   Exercise types:
     ['c', sentence, right answer, [wrong answers], German explanation]     tap the answer
     ['t', sentence, [accepted answers], hint, German explanation]          type the answer
     ['o', German sentence, English sentence, German explanation]           put words in order
     ['x', sentence with the *wrong* word, correction, German explanation]  find the mistake
   ___ is the gap.

   Saved progress is stored by position (topic id + number), so add new exercises
   at the END of a list and don't reorder the old ones.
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
