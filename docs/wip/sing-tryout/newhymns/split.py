# English of Christ Is Risen, the Trisagion and Lord Have Mercy, one syllable a note (was a whole line at a time). Run once.
P='/home/user/angelio/apps/belltower/public/js/hymns.js'; s=open(P).read()
def sec(id): i=s.index(f'id: "{id}"'); return i,s.index('\n  },\n',i)
def r(id,pairs):
    global s
    i,j=sec(id); b=s[i:j]
    for a,c,*n in pairs: assert b.count(a)==(n[0] if n else 1),(id,a,b.count(a)); b=b.replace(a,c)
    s=s[:i]+b+s[j:]
long='ti, do re re re re re re re re re re re do mi re do:2'
r('christ-risen-1906',[
 ('t: "Let God arise, and let his enemies be scattered,"','w: "Let God a- rise, and let his en- _ e- mies be scat- tered,"'),
 (f'n: "{long}", t: "and let them also that hate him flee before him."','n: "ti, do re re re re re re do mi re do:2", w: "and let them al- so that hate him flee be- fore him."'),
 ('t: "Christ is risen from the dead,"','w: "Christ _ is ris- en from the dead, _ _ _ _"',2),
 ('t: "trampling down Death by death,"','w: "tram- pling down Death by death,"',2),
 ('t: "and upon those in the tomb"','w: "and up- on those in the tomb"',2),
 ('t: "bestowing life."','w: "be- stow- _ ing life."',2),
 ('t: "This is the day which the Lord hath made:"','w: "This is the day which the Lord _ hath made:"'),
 ('n: "ti, do re re re re re re do mi re do:2", t: "we will rejoice and be glad in it."','n: "ti, do re re re do mi re do:2", w: "we will re- joice and be glad in it."'),
 ('          "i da bi- žat ot li- ca je- ho ne- na- vi- dja- šči- ji je- ho.",',f'          {{ n: "{long}", w: "i da bi- žat ot li- ca je- ho ne- na- vi- dja- šči- ji je- ho." }},')])
r('trisagion',[('t: "O Holy God,"','w: "O Ho- ly God,"'),('t: "Holy Mighty,"','w: "Ho- ly Might- y,"'),
 ('n: "re mi fa sol la:2", t: "Holy Immortal One,"','n: "re mi fa sol sol la:2", w: "Ho- ly Im- mor- tal One,"'),
 ('n: "sol:2 fa fa mi:2", t: "have mercy upon us."','n: "sol sol sol fa fa mi:2", w: "have mer- cy up- on us."'),
 ('        "svja- tyj bez- smert- nyj,",','        { n: "re mi fa sol la:2", w: "svja- tyj bez- smert- nyj," },'),
 ('        "po- mi- luj nas.",','        { n: "sol:2 fa fa mi:2", w: "po- mi- luj nas." },'),
 ])
r('lord-have-mercy',[('t: "Amen."','w: "A- _ men."'),('n: "re:2 re re mi re:2 do:2", t: "Lord, have mercy."','n: "re:2 re re mi re:2 do:2", w: "Lord, _ _ have mer- cy."'),
 ('n: "mi:2 fa sol:2 mi fa mi re:2 do:2", t: "Lord, have mercy."','n: "mi:2 fa sol:2 mi fa mi re:2 do:2", w: "Lord, _ have mer- _ _ _ cy."'),('t: "To thee, O Lord."','w: "To thee, O _ Lord."')])
open(P,'w').write(s)
p='/home/user/angelio/docs/wip/sing-tryout/clone/verses.py';s=open(p).read()
a=",onlyb=('only-begotten',50,'ps',None,None),";assert s.count(a)==1
s=s.replace(a,a+"pascha=('christ-risen-1906',55,'ps',None,None),tris=('trisagion',50,'ps',None,None),mercy=('lord-have-mercy',55,'ps',None,None),")
a=" enthrone=";s=s.replace(a," wast='W AH1 S T',beloved='B IH0 L AH1 V AH0 D',mystically='M IH1 S T IH0 K AH0 L IY0',invisibly='IH0 N V IH1 Z AH0 B L IY0',upborne='AH0 P B AO1 R N',"+a.strip(),1);open(p,'w').write(s)
