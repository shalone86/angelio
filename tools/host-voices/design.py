"""Designs new host voices with Qwen on the Mac, two takes each (a and b), then reads real lines from the app, for the owner to choose from.
Run: ~/catechism-voices/.venv/bin/python tools/host-voices/design.py <out folder> [host,host]. Safe to run again: only what's missing. A chosen take goes in refs/<host>.wav."""
import json, os, shutil, subprocess, sys, time
HERE, HOME = os.path.dirname(os.path.abspath(__file__)), os.path.expanduser("~/catechism-voices"); SHOP = os.path.join(HERE, "../../workshop/three"); OUT = sys.argv[1]
os.environ["HF_HOME"] = HOME + "/hf"; os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
END = " For a children's math game. Natural pitch, never squeaky or sped up. Very clear words, neutral American accent, friendly and never scary."
WHO = {
 # Fraction Feast, by grade
 "chick": ("A sunny young woman's voice, light and gentle, a little bouncy, like a favorite kindergarten helper.", "A cheerful boy of about ten, clear and natural, happy to share.", ["Fair shares are equal parts.", "Every part is the same size.", "Yes, that's fair!"]),
 "fox": ("A clever young man's voice, quick, smooth and playful, with a grin.", "A warm, witty man's voice, medium low, relaxed, a friendly storyteller.", ["Count the equal parts.", "Two parts are halves, three are thirds, four are fourths.", "What are the parts called?"]),
 "owl": ("A wise, kind older woman's voice, calm and clear, like a beloved librarian.", "A thoughtful middle-aged woman's voice, rich and soft, unhurried.", ["The bottom number says how many equal parts.", "Tap where one half goes on the number line.", "Look closely, and take your time."]),
 "eagle": ("A confident woman's voice, strong, bright and steady, like a good coach.", "A bold, clear man's voice, steady and encouraging, like a pilot.", ["Equal fractions name the same amount.", "Three fourths is the same as six eighths.", "You've got this!"]),
 "lion": ("A big, noble, warm man's voice, deep and full, kind like a good king.", "A deep, gentle, smiling man's voice with a slight rumble, relaxed.", ["Read it slowly.", "Sam read two eighths of a book on Monday.", "What is one half of one fourth?"]),
 # Maps & Grids, by grade
 "duck": ("A friendly, funny woman's voice, medium pitch, lively and chatty.", "A funny, good-natured young man's voice, medium pitch, lively and chatty.", ["Find the picture left of the frog.", "Move two right and one up to the carrot!", "You found it!"]),
 "horse": ("A friendly cowboy, an easygoing man's voice, medium low and sunny, neutral accent.", "A cheerful, hearty man's voice, energetic, like a trail guide.", ["Use the map key. Tap the church!", "Go two North and one West to the library.", "North is up, and south is down."]),
 "giraffe": ("An elegant, gentle woman's voice, medium low, smooth and graceful.", "A curious, friendly woman's voice, clear and medium pitch, a little amused.", ["A right angle is a square corner.", "Is it bigger or smaller than a square corner?", "Opposite sides match."]),
 "beaver": ("A cheerful builder, a sturdy man's voice, medium pitch, busy and upbeat.", "A kindly older man's voice, a grandfather in his workshop, warm and patient.", ["First go across, then go up.", "Count the cubes in one layer.", "Three times two times two is twelve cubes."]),
 # The main Angelio voice: home pages, the games and stickers, in place of Cloudflare's. The owner picks one.
 "main-1": ("A warm young mother's voice, bright and smiling, medium pitch, like reading to her children.", "A warm young father's voice, friendly and smiling, medium low, like reading to his children.", ["Hi! Welcome to Angelio.", "Keep going with Short a and i!", "Pick a floor of the Bell Tower!", "Someone is knocking at the monastery gate!", "You sang the whole song! Here is your gold star."]),
 "main-2": ("A gentle, joyful woman's voice, soft and clear, medium low, like a kind religious sister teaching.", "A gentle, joyful man's voice, calm and clear, like a kind young priest talking with children.", ["Hi! Welcome to Angelio.", "Keep going with Short a and i!", "Pick a floor of the Bell Tower!", "Someone is knocking at the monastery gate!", "You sang the whole song! Here is your gold star."]),
 "main-3": ("A lively woman's voice, playful and full of wonder, clear and quick, like a favorite storyteller.", "A lively man's voice, playful and full of wonder, clear, like a favorite storyteller.", ["Hi! Welcome to Angelio.", "Keep going with Short a and i!", "Pick a floor of the Bell Tower!", "Someone is knocking at the monastery gate!", "You sang the whole song! Here is your gold star."]),
}
# Voices he already chose, for new animals (his rule: a voice may come back in another app, never twice in one app; no animal hosts two apps; men and women equal).
# Animal: (voice A, voice B, lines). Within an app all of A and B are different, so any choice keeps the rule. Women: cat elephant sheep squirrel-a chick owl duck giraffe; men: the rest.
REUSE = {
 # Measure & Time, by grade
 "mouse": ("cat", "chick", ["Which one is longer?", "Line them up at the same start.", "The watermelon is heavier, so its side goes down."]),
 "donkey": ("beaver", "lion", ["Start at zero, and read the number at the end.", "A quarter is twenty-five cents.", "The minute hand is on the three, so it is quarter past."]),
 "goose": ("duck", "sheep", ["Perimeter is the distance all the way around.", "The movie starts at two fifteen and ends at three.", "Count the squares inside to find the area."]),
 "pig": ("bear", "songbird", ["There are twelve inches in one foot.", "Put the numbers in order, then find the middle one.", "You pay five dollars. How much change do you get?"]),
 # Doubles, by grade
 "frog": ("rabbit-b", "fox", ["Four and four make eight.", "Share them equally into two baskets.", "Double it, then add one more."]),
 "dog": ("squirrel-a", "chick", ["Three groups of four make twelve.", "Count by fives with me.", "Good work, you found it!"]),
 "cow": ("elephant", "sheep", ["Share twelve onto three plates.", "Double, double, and double again.", "How many are on each plate?"]),
 "goat": ("horse", "eagle", ["Forty-four children make teams of six.", "How many are left over?", "Break the big number into tens and ones."]),
 "octopus": ("owl", "giraffe", ["Multiply first, then add.", "Ten tenths make one whole.", "Six boxes of eight is forty-eight."]),
 # Grammar, by grade
 "penguin": ("rabbit-b", "songbird", ["A sentence starts with a capital letter.", "Which word names a person, a place, or a thing?", "Good work, you found the noun!"]),
 "parrot": ("cat", "duck", ["Today I run. Yesterday I ran.", "Say it out loud. Does it sound right?", "An adjective tells what kind."]),
 "deer": ("lion", "horse", ["Put quotation marks around the words she said.", "Which word joins the two sentences?", "Look closely, and take your time."]),
 "wolf": ("sheep", "giraffe", ["Two sentences ran together. Where should the first one stop?", "Tap the word that is out of place.", "Read it again, nice and slowly."]),
 "swan": ("owl", "elephant", ["The story starts in the past, so it stays in the past.", "Use a comma after the opening words.", "That sentence is clear and strong."]),
 # Regroup, by grade
 "monkey": ("fox", "beaver", ["Ten ones make one ten.", "Do we need to trade?", "It moves left, to the tens."]),
 "otter": ("chick", "squirrel-a", ["Start with the ones.", "Ten tens make one hundred.", "Six is not enough, so trade one ten for ten ones."]),
 "panda": ("bear", "eagle", ["Is it closer to four hundred, or five hundred?", "Zero has nothing to give, so go to the next lane.", "Now check it by adding."]),
 "zebra": ("sheep", "cat", ["Line up the thousands first.", "Which number is greater?", "Ten times as much moves the digit one place left."]),
 "dolphin": ("songbird", "horse", ["Line up the decimal points.", "Ten hundredths make one tenth.", "Four dollars and seventy-five cents, plus two dollars."]),
 # Letter Lane, by grade
 "alligator": ("songbird", "rabbit-b", ["Say a word slowly. What do you hear first?", "Tap the drum for each beat.", "Yes! Hat rhymes with cat!"]),
 "koala": ("chick", "squirrel-a", ["Tap each letter, then blend!", "Let's build the word pig.", "You read it all by yourself!"]),
 # Read Aloud, by grade
 "turtle": ("beaver", "bear", ["Sound it out, nice and slowly.", "The frog jumped into the pond.", "Which picture goes with the word?"]),
 "unicorn": ("cat", "sheep", ["We rode our bikes home after the game.", "Two letters work together to make one sound.", "Now read the whole sentence."]),
 "dragon": ("lion", "fox", ["Some letters are silent, like the k in knee.", "What does this word mean?", "Look at the words around it for a clue."]),
 "flamingo": ("giraffe", "duck", ["Break the long word into parts.", "The dolphin jumped high out of the waves.", "The ending tells you who does it."]),
 "whale": ("elephant", "owl", ["Many long words grow from one small root.", "The telescope helps us look at the stars far away.", "Take your time, and read it with feeling."]),
 # Spelling, by grade
 "clown-fish": ("chick", "duck", ["Which one is spelled right?", "She packed her lunch in a bag.", "You spelled it, letter by letter!"]),
 "seal": ("horse", "songbird", ["The word is snow.", "Sunday is the day we go to church.", "What's missing?"]),
 "raccoon": ("fox", "rabbit-b", ["Change the y to i, then add the ending.", "Tap the words in ABC order.", "Which one comes first?"]),
 "tiger": ("owl", "giraffe", ["These two words sound the same.", "Which word fits the sentence?", "Your jokes make me laugh."]),
 "gorilla": ("bear", "lion", ["Listen to the whole word first.", "The letter you can't hear is still there.", "Spell it one part at a time."]),
 # Writing Skills, by grade
 "ladybug": ("squirrel-a", "cat", ["A complete sentence tells who and what happened.", "Start with a capital, and end with a mark.", "Which sentence matches this picture?"]),
 "crab": ("rabbit-b", "beaver", ["First, next, then, last.", "Two short sentences can make one better sentence.", "Dear Grandma, thank you for the book."]),
 "peacock": ("eagle", "horse", ["A topic sentence tells the main idea.", "Which sentence does not belong?", "Put the paragraph in order."]),
 "polar-bear": ("elephant", "sheep", ["Pick a word that paints a picture.", "Clap the beats in each line.", "Tell what happened, from beginning to end."]),
 "crow": ("giraffe", "owl", ["Your first sentence is the hook.", "Give a reason, and then an example.", "That essay is clear and strong."]),
}
ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else list(WHO)  # design.py <out folder> mouse,donkey: just these
T = "Hello, friend! I am so happy you came to play with me today. Let's look at something fun together, and you can tell me what you see."
MEN = {"lion-a": 150, "horse-b": 165, "eagle-b": 165, "duck-b": 175, "beaver-a": 165, "main-1-a": 255, "main-2-a": 245, "main-3-a": 255, "main-3-b": 165}  # these takes came out too high for a man: try more seeds until the middle pitch (Hz) is at or under this
def pitch(a, sr):
    import numpy as np
    o, n = [], sr // 25
    for i in range(0, len(a) - n * 2, n):
        w = a[i:i + n * 2] - a[i:i + n * 2].mean()
        if np.sqrt((w ** 2).mean()) < .02: continue
        c = np.correlate(w, w, "full")[len(w) - 1:]; lo, hi = sr // 450, sr // 70; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .45 * c[0]: o.append(sr / k)
    return float(np.median(o)) if o else 999
def busy(): return subprocess.run(["pgrep", "-f", "qwen_say.py"], capture_output=True).returncode == 0
t0 = time.time(); os.makedirs(f"{OUT}/refs", exist_ok=True)
for _ in range(40):
    if not busy(): break
    time.sleep(3)
todo = [(k, t) for k in ONLY if k in WHO for t in "ab" if not os.path.exists(f"{OUT}/refs/{k}-{t}.wav")]
if todo:
    import mlx.core as mx, numpy as np
    from mlx_audio.audio_io import write as audio_write
    from mlx_audio.tts import load
    m = load("mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16")
    for k, t in todo:
        best = None
        for more in range(6 if f"{k}-{t}" in MEN else 1):
            mx.random.seed(700 + list(WHO).index(k) * 2 + "ab".index(t) + more * 100); res = list(m.generate_voice_design(text=T, language="English", instruct=WHO[k]["ab".index(t)] + END))
            x = np.concatenate([np.array(r.audio).reshape(-1) for r in res]); hz = pitch(x, res[0].sample_rate)
            if best is None or hz < best[0]: best = (hz, x, more)
            if hz <= MEN.get(f"{k}-{t}", 999): break
        hz, a, more = best; audio_write(f"{OUT}/refs/{k}-{t}.wav", a, res[0].sample_rate); open(f"{OUT}/refs/{k}-{t}.txt", "w").write(T + "\n"); print("seed", more, "pitch", round(hz), end=" ")
        print("designed", k, t, round(len(a) / res[0].sample_rate, 1), "s long,", round(time.time() - t0), "s", flush=True)
    del m
for k in ONLY:
    if k in REUSE:
        for t, voice in zip("ab", REUSE[k]):
            for ext in ("wav", "txt"): shutil.copy(f"{HERE}/refs/{voice}.{ext}", f"{OUT}/refs/{k}-{t}.{ext}")
    for t in "ab":
        d = f"{OUT}/wav/{k}-{t}"; os.makedirs(d, exist_ok=True)
        if all(os.path.exists(f"{d}/{n}.wav") for n in range(3)): continue
        r = subprocess.run([sys.executable, "-I", f"{SHOP}/qwen_say.py", HOME, f"{OUT}/refs/{k}-{t}.wav", d], input=json.dumps((WHO.get(k) or REUSE[k])[2]), text=True, capture_output=True)
        print("spoke" if not r.returncode else "FAILED " + r.stderr[-300:], k, t, round(time.time() - t0), "s", flush=True)
print("ALL DONE", flush=True)
