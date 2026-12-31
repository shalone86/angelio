# Open Hymnal Project (openhymnal.org, public domain, ABC text) -> Songbook entries for hymns.js.
#   python -I abc.py OpenHymnal.abc            prints every hymn in WANT as JSON (notes, verse 1 and the last verse)
# Lines break where WANT says (/), and every note must get a syllable or "_" or it stops.
import re,sys,json
WANT={
 'first-noel':('80','D',"The first Noel the angel did say / Was to certain poor shepherds in fields as they lay; / In fields where they lay tending their sheep, / On a cold winter's night that was so deep. / Noel, Noel, Noel, Noel, / Born is the King of Israel."),
 'away-manger':('58','F',"Away in a manger, no crib for a bed, / The little Lord Jesus laid down His sweet head. / The stars in the sky looked down where He lay, / The little Lord Jesus, asleep on the hay."),
 'what-child':('84','D',"What Child is this who, laid to rest / On Mary's lap is sleeping? / Whom angels greet with anthems sweet, / While shepherds watch are keeping? / This, this is Christ the King, / Whom shepherds guard and angels sing; / Haste, haste, to bring Him laud, / The Babe, the Son of Mary."),
 'little-town':('76','F',"O little town of Bethlehem, / how still we see thee lie! / Above thy deep and dreamless sleep / the silent stars go by. / Yet in thy dark streets shineth / the everlasting Light; / The hopes and fears of all the years / are met in thee tonight."),
 'god-rest-ye':('63','G',"God rest ye merry, gentlemen, / let nothing you dismay, / Remember Christ our Savior / was born on Christmas Day; / To save us all from Satan's pow'r / when we were gone astray. / O tidings of comfort and joy, / comfort and joy; / O tidings of comfort and joy."),
 'joy-world-full':('68','D',"Joy to the world, the Lord is come! / Let earth receive her King; / Let ev'ry heart prepare Him room, / And Heav'n and nature sing, / And Heav'n and nature sing, / And Heav'n, and Heav'n, and nature sing."),
 'risen-today':('130','C',"Jesus Christ is ris'n today, Alleluia! / Our triumphant holy day, Alleluia! / Who did once, upon the cross, Alleluia! / Suffer to redeem our loss, Alleluia!"),
 'christ-lord-risen':('127','F',"Christ, the Lord, is risen today, Alleluia! / Sons of men and angels say, Alleluia! / Raise your joys and triumphs high, Alleluia! / Sing, ye heavens, and earth, reply, Alleluia!"),
 'crown-him':('189','D',"Crown Him with many crowns, / the Lamb upon His throne. / Hark! How the heav'nly anthem drowns / all music but its own. / Awake, my soul, and sing / of Him who died for thee, / And hail Him as thy matchless King / through all eternity."),
 'praise-to-the-lord':('302','G',"Praise to the Lord, the Almighty, / the King of creation! / O my soul, praise Him, for He is / thy health and salvation! / All ye who hear, / now to His temple draw near; / Praise Him in glad adoration."),
 'all-the-saints':('248','G',"For all the saints, who from their labors rest, / Who Thee by faith before the world confessed, / Thy Name, O Jesus, be forever blessed. / Alleluia, Alleluia!"),
 'mortal-flesh':('174','F',"Let all mortal flesh keep silence, / And with fear and trembling stand; / Ponder nothing earthly minded, / For with blessing in His hand, / Christ our God to earth descendeth, / Our full homage to demand."),
}
SIG=dict(C='',G='F',D='FC',F='b'); DEG='CDEFGAB'; SEMI=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11); MAJ=[0,2,4,5,7,9,11]; N=['do','re','mi','fa','sol','la','ti']
def midi(tok,key,bar):
    m=re.match(r"([_^=]*)([A-Ga-g])([,']*)",tok); a,l,o=m.groups(); L=l.upper(); p=60+SEMI[L]+(12 if l.islower() else 0)+12*(o.count("'")-o.count(',')); k=(L,p)
    if a: bar[k]=a.count('^')-a.count('_')
    base=(1 if key!='F' and L in SIG[key] else -1 if key=='F' and L=='B' else 0)
    return p+bar.get(k,base)
def tok(p,do):
    d=p-do; o,s=divmod(d,12); sh=''
    if s not in MAJ: s-=1; sh='#'
    return N[MAJ.index(s)]+("'"*o if o>0 else ','*-o)+sh, MAJ.index(s)+7*o
def ln(x):
    m=re.match(r'(\d*)(/*)(\d*)$',x); a,s,b=m.groups(); v=float(a or 1)
    return v/float(b) if b else v/2**len(s)
def notes(line,key):
    line=re.sub(r'\[V:[^\]]*\]|\[Q:[^\]]*\]|![^!]*!|"[^"]*"','',line); out=[]; bar={}
    for m in re.finditer(r"\||\[([^\]|]+)\]|([_^=]*[A-Ga-g][,']*)([\d/]*)|z([\d/]*)",line):
        if m.group(0)=='|': bar={}; continue
        if m.group(1):
            c=re.findall(r"([_^=]*[A-Ga-g][,']*)([\d/]*)",m.group(1)); ps=[(midi(a,key,bar),ln(b)) for a,b in c]; out.append(list(max(ps)))
        elif m.group(2): out.append([midi(m.group(2),key,bar),ln(m.group(3))])
        elif out: out[-1][1]+=ln(m.group(4))      # a rest belongs to the note before it
    return out
clean=lambda w:re.sub(r"[^a-z']",'',w.lower())
def hymn(id,B):
    x,key,brk=WANT[id]; b=B[x].split('%%newpage')[0]; v=re.search(r'^\[V: *(\S+?)\]',b,re.M).group(1)
    M=[];S={};q=int(re.search(r'\[Q:1/4=(\d+)\]',b).group(1)); L=b.split('\n'); i=0
    while i<len(L):
        if re.match(r'\[V: *'+v+r'\]',L[i]):
            ns=notes(L[i],key); at=len(M); M+=ns; i+=1; k=0; single=[]
            while i<len(L) and L[i].startswith('w:'):
                t=L[i][2:].strip(); m=re.match(r'(\d+)\.~?',t); num=None
                if m: num=int(m.group(1)); t=t[m.end():]
                order=S.setdefault('order',[]); 
                if num and num not in order: order.append(num)
                single.append(t); i+=1
            for j,t in enumerate(single):
                w=re.sub(r'_',' * ',t).split(); assert len(w)<=len(ns),(id,at,len(w),len(ns),t)
                w=['_' if y=='*' else y for y in w]+['_']*(len(ns)-len(w)); S.setdefault(j,{})[at]=w
            S.setdefault('n',[]).append((at,len(ns),len(single)))
        else: i+=1
    ord_=S['order']; full=lambda j:sum((S[j].get(at,S[0][at]) if c>1 or j==0 else S[0][at] for at,n,c in S['n']),[])
    V=[full(j) for j in range(len(ord_))]; pick=[0]+([len(V)-1] if len(V)>1 else [])
    # where verse 1's lines end
    ends=[];pos=0
    for part in brk.split('/'):
        want=''.join(clean(w) for w in part.split()); got=''
        while got!=want or (pos<len(M) and V[0][pos]=='_'):
            if got==want and V[0][pos]!='_': break
            assert len(got)<=len(want) and want.startswith(got),(id,part,got); got+=clean(V[0][pos]) if V[0][pos]!='_' else ''; pos+=1
        ends.append(pos)
    assert pos==len(M),(id,pos,len(M))
    do={'C':60,'D':62,'F':65,'G':67}[key]; lines=[];last=[];a=0; rng=[]
    for e in ends:
        n=[];w=[[] for _ in pick]
        for k in range(a,e):
            hold=k>a and M[k][0]==M[k-1][0] and all(V[p][k]=='_' for p in pick)
            if hold: n[-1][1]+=M[k][1]; continue
            n.append([M[k][0],M[k][1]]); [w[z].append(V[p][k]) for z,p in enumerate(pick)]
        f=lambda b:'' if b==1 else ':'+('%g'%b).lstrip('0')
        T=[(tok(p,do),b) for p,b in n]; rng+=[t[0][1] for t in T]; lines.append(dict(n=' '.join(t[0]+f(b) for t,b in T),w=' '.join(w[0]))); last.append(' '.join(w[-1])); a=e
    r=dict(id=id,key=key,bpm=q,lines=lines,range=[min(rng),max(rng)],stanzas=ord_)
    if len(pick)>1: r['last']=last
    return r
if __name__=='__main__':
    t=open(sys.argv[1],encoding='latin-1').read(); B={re.search(r'X:\s*(\d+)',b).group(1):b for b in re.split(r'\n(?=X:)',t)[1:]}
    out=[]
    for id in WANT:
        try: h=hymn(id,B)
        except AssertionError as e: print('!!',id,e,file=sys.stderr); continue
        out.append(h); print('##',id,h['key'],h['bpm'],h['range'],h['stanzas'],file=sys.stderr)
        for l,k in zip(h['lines'],h.get('last',['']*99)): print('  ',l['n'],'\n     ',l['w'],'\n     ',k,file=sys.stderr)
    json.dump(out,sys.stdout,ensure_ascii=False)
