# Does any line of a finished hymn sound like a word kids shouldn't hear? (An early "emotion" was heard as something awful.)
#   python rude.py <hymn-id> ...     both listeners, whole hymn in 25 s pieces. A hit at a piece's edge can be a cut-off word
#   ("Holy Fa-" in Holy God, checked Dec 31: fine): listen to that spot whole before worrying.
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__)); exec(open(D+'/words.py').read().split('for id in sys.argv')[0])
BAD=re.compile(r"\b(abort\w*|shit\w*|fuck\w*|bitch\w*|ass|asses|asshole|damn\w*|crap\w*|sex\w*|rape\w*|naked|porn\w*|piss\w*|penis|vagina|boob\w*|tits?|whore\w*|slut\w*|bastard\w*|cock\w*|dick\w*|nazi\w*|suicid\w*|nigg\w*|fag\w*|cunt\w*|hell|satan\w*|kill\w*|dildo|orgas\w*|retard\w*)\b")
for id in sys.argv[1:]:
    y,_=librosa.load(W+f'done-{id}.wav',sr=16000); hits=[]
    for s in range(0,len(y),20*16000):
        for g in hear(y[s:s+25*16000]):
            t=' '.join(g); hits+=[f"{s//16000}s: ...{t[max(0,m.start()-25):m.end()+15]}..." for m in BAD.finditer(t)]
    print(id,hits or 'clean',flush=True)
