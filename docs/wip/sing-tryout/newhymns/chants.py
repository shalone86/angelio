# Adds three 1906 Prostopinije chants to hymns.js (Slavonic as printed, Hapgood's English fitted). Run once.
import json
P='/home/user/angelio/apps/belltower/public/js/hymns.js'; q=lambda s:json.dumps(s,ensure_ascii=False)
ENG='English: Isabel F. Hapgood, Service Book, 1906.'
def entry(id,key,title,tune,bpm,extra,note,L,C):
    assert len(L)==len(C),(id,len(L),len(C))
    for n,w in L+C: assert len(n.split())==len(w.split()),(id,w,len(n.split()),len(w.split()))
    f=lambda n,w,i:f'{" "*i}{{ n: {q(n)}, w: {q(w)} }},\n'
    return '  {\n'+''.join(f'    // {x}\n' for x in note)+f'    id: "{id}", key: "{key}", title: {q(title)}, tune: {q(tune)},\n    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906. {ENG}",\n    bpm: {bpm}, {extra}, eastern: true, songbook: true,\n    lines: [\n'+''.join(f(n,w,6) for n,w in L)+'    ],\n    langs: {\n      cu: { verses: [[\n'+''.join(f(n,w,8) for n,w in C)+'      ]] },\n    },\n  },\n'
# --- Theophany troparion, tone 1
T=entry('theophany-troparion','Bb','When in Jordan (Theophany)','Tone 1 troparion (Prostopinije)',104,'seasons: null, shelf: "christmas"',[
 'The Theophany troparion (January 6). Tone 1 troparion melody read from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 1, 2 flats',
 'ending on G, so do is B flat; its B natural and F sharp (do# and sol,#) only the Songbook sings. The book gives the tone once, with',
 "its sample words; each phrase here keeps its notes and sings the reciting note as often as these words need. English: Hapgood's",
 'Service Book (1906), the Hymn of the Feast, as printed. Slavonic: the usual church text, Rusyn spelling.'],[
 ("la, ti, do ti, do re mi mi re do# re:2","When in Jor- dan thou wast bap- tized, O _ Lord,"),
 ("mi re:2 do ti, do re mi mi mi mi re do ti,:3","the wor- ship of the Trin- i- ty was made man- i- fest."),
 ("do do re:2 do ti, do re re mi:2 re re re re:2","For the voice of the Fa- ther bare wit- ness un- to thee,"),
 ("mi:2 re do ti, la, ti,:2 ti, ti,:2","call- ing thee his be- lov- ed Son,"),
 ("la, ti, do ti, do re mi:2 mi re do# re:2","and the Spir- it, in the form of a _ Dove,"),
 ("mi mi:2 re do ti, do re do ti,:3","con- firmed the stead- fast- ness of that word:"),
 ("do do:2 re re:2 re re do:1.5 ti,:.5 la, do ti,:2 la,:2","O Christ our God, who didst man- i- fest thy- _ self,"),
 ("re re re mi:2 mi mi mi:2 re do ti,:2 la, sol,# la,:2","and dost en- light- en the world, glo- ry to _ _ thee."),
],[
 ("la, ti, do ti, do re mi mi mi mi mi mi re do# re:2","Vo Jor- da- ňi kre- šča- ju- šču- sja Te- bi, Ho- spo- _ di,"),
 ("re:2 do ti, do re mi mi mi mi re do ti,:3","Troj- če- sko- je ja- vi- sja po- klo- ne- ni- je:"),
 ("do re:2 do ti, do re:2 re mi mi mi mi mi re:2 re","ro- di- te- ľev bo hlas svi- di- teľ- stvo- va- še Te- bi,"),
 ("mi mi:2 re do do do do:2 ti, la, la, ti,:2 ti,","voz- ľub- len- na- ho Ťa Sy- na i- me- nu- ja,"),
 ("la, ti, do ti, re mi re do# re:2","i Duch v~vi- ďi ho- lu- bi- _ ňi,"),
 ("mi mi:2 re do ti, do re re mi mi re do ti,:3","iz- vi- stvo- va- še slo- ve- se u- tver- žde- ni- je:"),
 ("do do:2 re do:1.5 ti,:.5 la, do ti,:2 la,:2","jav- lej- sja Chri- _ ste Bo- _ že,"),
 ("re re:2 re mi mi:2 re do ti,:2 la, sol,# la,:2","i mir pro- svi- ščej, sla- va Te- _ _ bi."),
])
# --- Cherubic Hymn No. 1
P2="mi:2 sol:2 fa:2 mi:2 re:2 re:2"; P3="mi mi re re sol sol fa fa"; P4="sol sol la ti do' ti la sol"; P5="sol la sol fa mi:2"
rep=("mi mi re re sol sol fa fa","mys- ti- cal- ly rep- re- sent- ing,"); tri=("mi mi re re sol:2 fa fa","Trin- i- ty the thrice-- ho- ly"); care=("mi:2 re re sol:2 fa fa","all cares ter- res- tri- al")
AL=[("sol sol la ti do' ti la sol","Al- le- lu- ia, al- le- lu- ia,"),("sol la sol fa:2 mi:2","al- _ le- lu- ia.")]
cu1=(P3,"Che- ru- vi- mi taj- no, taj- no,"); cu2=(P3,"Troj- ci, Troj- ci tri- svja- tu- ju"); cu3=(P3,"ny- ňi, ny- ňi ži- tej- sku- ju")
K=entry('cherubic-hymn','D','The Cherubic Hymn','Cherubic Hymn No. 1 (Prostopinije)',88,'seasons: null',[
 'Cherubic Hymn No. 1 read note for note from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 164 (D major, so do is D), with its',
 "Church Slavonic words one per note, repeats and all. English: Hapgood's Service Book (1906), page 94, as printed, fitted by ear to",
 'the same phrases (it repeats words where the Slavonic does, and the line before "Alleluia" is sung twice to fit all its words).'],[
 ("sol sol sol la:2 fa sol la sol:2","Let us, the Cher- _ _ u- bim,"),("mi:2 sol sol fa:2 mi mi re:2 re:2","mys- ti- cal- ly rep- re- sent- ing,"),rep,rep,
 ("sol sol la ti do' ti la sol","rep- re- sent- _ ing, _ _ _"),(P5,"rep- re- sent- _ ing,"),
 ("sol sol sol sol la:2 fa sol la sol:2","and un- to the Life-- _ _ giv- ing"),("mi:2 sol sol fa:2 mi:2 re:2 re:2","Trin- i- ty the thrice-- ho- ly"),tri,tri,
 ("sol:2 la ti do' ti la sol","chant in- ton- ing, _ _ _"),(P5,"chant _ in- ton- ing,"),
 ("sol sol sol la:2 fa sol la sol:2","all cares ter- res- _ _ tri- al"),(P2,"all cares ter- res- tri- al"),care,care,
 ("sol:2 la ti do' ti la sol","now lay a- side, _ _ _"),(P5,"now lay a- side. _"),
 ("sol sol sol la fa sol la sol:2","That we may raise _ _ on high"),("mi sol fa mi re:4","the King _ of all,"),(P3,"like con- quer- or on shield and spears,"),
 ("mi mi re:2 sol sol fa:2 mi re:2 sol sol fa fa:2","by the An- gel- ic Hosts in- vis- i- bly up- borne."),*AL],[
 ("sol sol sol la:2 fa sol la sol:2","I- že Che- ru- vi- _ _ mi"),(P2,"Che- ru- vi- mi taj- no,"),cu1,cu1,(P4,"ob- ra- zu- ju- šče, _ _ _"),(P5,"ob- ra- zu- ju- šče,"),
 ("sol sol sol la:2 fa sol la sol:2","i ži- vo- tvo- rja- _ _ ščej"),(P2,"Troj- ci tri- svja- tu- ju"),cu2,cu2,(P4,"pisň pri- no- sja- šče, _ _ _"),(P5,"pisň pri- no- sja- šče,"),
 ("sol:2 sol la:2 fa sol la sol:2","vsja- ku- ju ny- _ _ ňi"),(P2,"ny- ňi ži- tej- sku- ju"),cu3,cu3,(P4,"ot- ver- žim pe- čaľ, _ _ _"),(P5,"ot- ver- žim pe- čaľ."),
 ("sol:2 sol la fa sol la sol:2","Ja- ko da Ca- _ _ rja,"),("mi sol fa mi re:2 re:2","Ca- rja vsich pod- i- mem,"),(P3,"an- hel- ski- mi ne- vi- di- mo"),("mi mi re:2 sol sol fa fa","do- ri- no- si- ma čin- mi."),
 ("sol sol la ti do' ti la sol","Al- li- lu- ja, al- li- lu- ja,"),("sol la sol fa:2 mi:2","al- _ li- lu- ja.")])
# --- O Only-begotten Son (the second, plainer setting)
O=entry('only-begotten','D','O Only-begotten Son','Only-begotten Son, second setting (Prostopinije)',104,'seasons: null',[
 'The second setting of "Jedinorodnyj" read note for note from Cerkovnoje Prostopinije (Uzhhorod, 1906), page 158 (D major, so do is',
 "D), with its Church Slavonic words one per note. English: Hapgood's Service Book (1906), as printed, fitted by ear to the same",
 'phrases: notes added or dropped where the words need it.'],[
 ("do re mi mi mi:2 mi mi re mi fa sol:2","Glo- ry to the Fa- ther, and to the _ Son,"),
 ("re re re sol:2 fa:2 mi:2 re:2 do:2","and to the Ho- ly Spir- _ it,"),
 ("mi:2 mi mi re mi fa sol:2","now, and ev- _ _ _ er,"),
 ("re re re la:2 fa:2 mi fa:2 mi:2 re:2 do:2","and un- to a- ges of a- ges. A- men."),
 ("re re re re sol:2 re do ti, la,:2 sol,:2","O On- ly-- be- got- _ _ _ _ ten"),
 ("sol:3 sol sol:2 fa:2 mi:2","Son, and Word of God!"),
 ("re:2 mi re ti, re:2 re re re mi re do re mi:2 mi:2","Thou who art im- mor- tal yet didst deign for our sal- va- tion"),
 ("sol sol sol:2 fa fa:3 mi:2","to be- come in- car- nate"),
 ("re mi re mi fa:2 mi fa sol:2 fa fa fa mi:2","of the Ho- ly Birth-- _ _ _ giv- er of God"),
 ("re:2 mi re re mi fa:2 mi fa sol:2 fa mi:2","and ev- er-- vir- gin Mar- _ _ _ _ y;"),
 ("re mi re re:2 ti, do re mi mi mi:3","and with- out change of es- sence wast made man;"),
 ("sol sol:2 sol fa mi:2 mi mi re re:3","who al- so wast cru- ci- fied for us,"),
 ("mi mi:3 la, la,:3","O Christ our God,"),
 ("mi:2 mi mi mi:2 mi mi:2","tram- pling down Death by death;"),
 ("sol sol sol:2 sol sol sol la sol fa mi:2","who art one of the Ho- ly Trin- i- ty"),
 ("fa fa fa:2 mi sol sol sol fa:2 mi:2","and art glo- ri- fied with the Fa- ther"),
 ("mi mi sol sol fa mi sol:3 fa mi:2","and the Ho- ly Spir- it: Save _ us."),
],[
 ("do re mi:2 mi:2 mi re mi fa sol:2","Sla- va Ot- cu, i _ _ Sy- nu,"),
 ("re:2 sol:2 fa:2 mi:2 re:2 do:2","i svja- to- mu Du- chu,"),
 ("mi:2 mi:2 mi:2 mi re mi fa sol:2","i ny- ňi, i _ _ pri- sno,"),
 ("re:2 la:2 fa:2 mi:2 fa:2 mi:2 re:2 do:2","i vo vi- ki vi- kov, a- miň."),
 ("re:2 re re sol:2 re do ti, la,:2 sol,:2","Je- di- no- rod- _ _ _ _ nyj"),
 ("sol:2 sol sol sol:2 fa fa mi:2","Sy- ne, i Slo- ve Bo- žij,"),
 ("re:2 mi re re ti, do re:2 re re re mi re re re:2 do re mi:2 mi:2","bez- smer- ten syj, i iz- vo- li- vyj spa- se- ni- ja na- še- ho ra- di"),
 ("sol:2 sol:2 fa:3 fa mi:2","vo- plo- ti- ti- sja"),
 ("re:2 mi re re re mi fa:2 mi fa sol:2 fa mi:2","ot svja- ty- ja Bo- ho- ro- _ _ _ di- cy"),
 ("re:2 mi re re mi fa:2 mi fa sol:2 fa mi:2","i pri- sno- ďi- vy Ma- _ _ _ ri- i,"),
 ("re:2 mi re re re ti, do re mi:2 mi mi mi:2","ne- pre- lož- no vo- _ če- lo- vi- či- vyj- sja,"),
 ("sol sol:3 fa:2 mi mi:3 re re:2","ras- pnyj- sja, ras- pnyj- sja že,"),
 ("mi:3 mi mi:3 la, la,:2","Chri- ste Bo- že naš,"),
 ("mi:2 mi mi mi:2 mi mi:2","smer- ti- ju smerť po- prav,"),
 ("sol:2 sol:2 sol:2 sol la sol fa mi","je- din syj svja- ty- ja Troj- cy,"),
 ("fa:2 fa:2 mi sol sol fa mi:2","spro- slav- ľa- je- myj Ot- cu"),
 ("mi:2 mi:2 sol sol fa mi sol:3 fa mi:2","i svja- to- mu Du- chu, spa- si nas."),
])
s=open(P).read()
def after(s,a,t): i=s.index(f'id: "{a}"'); j=s.index('\n  },\n',i)+6; return s[:j]+t+s[j:]
s=after(s,'three-kings',T); s=after(s,'come-let-us-worship',K+O) if 'id: "come-let-us-worship"' in s else 1/0
open(P,'w').write(s)
