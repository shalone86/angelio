# Puts abc.py's hymns into apps/belltower/public/js/hymns.js, each group after the hymn named in AFTER. Run once.
import json,sys
H={h['id']:h for h in json.load(open(sys.argv[1]))}; P='/home/user/angelio/apps/belltower/public/js/hymns.js'
SRC=' Notes and words: Open Hymnal Project (openhymnal.org, public domain) from '
I={
 'first-noel':('The First Noel','THE FIRST NOWELL','Traditional English carol.','The Methodist Sunday School Hymnal (1911), hymn 66','christmas',1),
 'away-manger':('Away in a Manger','MUELLER','Words: Philadelphia, 1885; last verse John T. McFarland. Tune: James R. Murray, 1887.','Hymnal for American Youth (1919), hymn 84','christmas',1),
 'little-town':('O Little Town of Bethlehem','ST. LOUIS','Words: Phillips Brooks, 1867. Tune: Lewis H. Redner, 1868.','The Chapel Hymnal (1898)','christmas',0),
 'what-child':('What Child Is This?','GREENSLEEVES','Words: William C. Dix, 1865. Tune: English, 16th century.','The Sunday School Hymnal and Service Book (1871)','christmas',0),
 'god-rest-ye':('God Rest Ye Merry, Gentlemen','GOD REST YE MERRY','Traditional English carol.','Carols Old and Carols New (1918 printing), carol 722','christmas',1),
 'joy-world-full':('Joy to the World','ANTIOCH','Words: Isaac Watts, 1719. Tune: arranged by Lowell Mason, 1836.','Lowell Mason\'s setting','christmas',1),
 'risen-today':('Jesus Christ Is Risen Today','EASTER HYMN','Words: Latin, 14th century, tr. 1749; last verse Charles Wesley, 1740. Tune: Lyra Davidica, 1708.','Church Praise (1885), hymn 91','easter',1),
 'christ-lord-risen':('Christ the Lord Is Risen Today','LLANFAIR','Words: Charles Wesley, 1739. Tune: Robert Williams, 1817.','John Roberts\'s setting (1837)','easter',0),
 'crown-him':('Crown Him with Many Crowns','DIADEMATA','Words: Matthew Bridges, 1852. Tune: George J. Elvey, 1868.','the Appendix to Hymns Ancient and Modern (1869), hymn 318','easter',0),
 'praise-to-the-lord':('Praise to the Lord, the Almighty','LOBE DEN HERREN','Words: Joachim Neander, 1680, tr. Catherine Winkworth, 1863. Tune: 1665.','The Chorale Book for England (1863), hymn 9',None,1),
 'all-the-saints':('For All the Saints','SINE NOMINE','Words: William W. How, 1864. Tune: Ralph Vaughan Williams, 1906.','The English Hymnal (1906)',None,1),
 'mortal-flesh':('Let All Mortal Flesh Keep Silence','PICARDY','Words: Liturgy of St. James, tr. Gerard Moultrie, 1864. Tune: French carol.','The English Hymnal (1906), hymn 318',None,1),
}
AFTER={'christmas':'joy-world','easter':'lord-have-mercy',None:'faith-of-our-fathers'}
FIX=[('$1D$2~',''),('child- ren','chil- dren'),('straight- aw- ay','straight- a- way'),('re- jo- iced','re- joic- ed'),('des- cend','de- scend'),('glor- ious','glo- rious'),('Follow- ing','Fol- l\'wing')]
def q(s): return json.dumps(s,ensure_ascii=False)
def fix(s):
    for a,b in FIX: s=s.replace(a,b)
    return s.strip()
def entry(id):
    t,tune,cr,src,sh,plain=I[id]; h=H[id]; L=[(l['n'],fix(l['w'])) for l in h['lines']]; V=[fix(x) for x in h['last']]
    sharp=any('#' in n for n,_ in L); vs=[q(x) for x in V]
    if id=='all-the-saints':            # the last verse starts lines 2 and 3 a beat early ("The saints", "The King")
        n0,w0=L[0]; assert n0.endswith('mi:3 mi') and w0.endswith('rest, _') and V[0].endswith('day; The'); L[0]=(n0[:-7]+'mi:4',w0[:-2])
        vs[0]='{ n: %s, w: %s }'%(q(n0[:-3]),q(V[0][:-4])); vs[1]='{ n: %s, w: %s }'%(q('mi '+L[1][0]),q('The '+V[1]))
    if sharp or not sh: s='seasons: null'+(f', shelf: "{sh}"' if sh else '')
    else: s=f'seasons: ["{sh}"]'
    key=f' key: "{h["key"]}",'
    o=f'  {{\n    //{SRC}{src}.\n    //{" Printed sharps, so only the Songbook sings it." if sharp else ""} Verses 1 and {h["stanzas"][-1]} (first and last there).\n'
    o+=f'    id: "{id}",{key} title: {q(t)}, tune: "{tune}", credit: {q(cr)},\n    bpm: {h["bpm"]}, {s}, songbook: true,\n    lines: [\n'
    o+=''.join(f'      {{ n: {q(n)}, w: {q(w)} }},\n' for n,w in L)+'    ],\n    verses: [\n      [\n'+''.join(f'        {v},\n' for v in vs)+'      ],\n    ],\n  },\n'
    return o
s=open(P).read()
for g,a in AFTER.items():
    i=s.index(f'id: "{a}"'); j=s.index('\n  },\n',i)+6; s=s[:j]+''.join(entry(x) for x in I if I[x][4]==g)+s[j:]
open(P,'w').write(s)
