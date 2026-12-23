"""Voices for James, Martha, Mary Magdalene and the reworded lines (Dec 23, 2026). Waits while any other chat is voicing,
before every speaker. Writes only in refs/, wav2/ and out2/ here. Run with ~/catechism-voices/.venv/bin/python."""
import json, os, subprocess, sys, time
HERE, HOME = "/Users/shalone/saints-voices", "/Users/shalone/catechism-voices"
SHOP = "/Users/shalone/angelio-nicholas/workshop/three"
os.environ["HF_HOME"] = HOME + "/hf"
os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ["PATH"]
SAY = json.loads(r'''{
"men-saints": [
"But John stayed, close to Jesus' mother, the Virgin Mary.",
"So John took the Virgin Mary into his home, and cared for her like his own mother.",
"Jesus gives her to us, too.",
"Peter, the Virgin Mary, or a little lamb?",
"The Virgin Mary!",
"John looked inside, and he believed.",
"Who got to the tomb first?",
"Then Andrew saw a boy who had some food with him.",
"This is James.",
"He was a fisherman, like his brother John.",
"One day they were in their boat, mending their nets, when Jesus came by and called them.",
"James didn't wait!",
"He left the boat, and he followed Jesus.",
"What was James doing when Jesus called him?",
"Mending nets, baking bread, or sleeping?",
"Mending nets!",
"James became one of Jesus' closest friends.",
"One day, Jesus took Peter, James, and John up a high mountain.",
"And there, right in front of them, Jesus changed.",
"His clothes became dazzling white!",
"Two holy men from long ago stood with him, Moses and Elijah.",
"Then a cloud came over them, and God the Father spoke from the cloud.",
"This is my beloved Son.",
"Listen to him.",
"Where did James see Jesus shine?",
"In a boat, on a mountain, or in a cave?",
"On a mountain!",
"After Jesus went up to heaven, James told everyone the good news.",
"That took courage.",
"King Herod wanted the friends of Jesus to stop.",
"But James would not be quiet about Jesus.",
"So the king had him killed.",
"James was the first of the twelve apostles to give his life for Jesus.",
"That makes him a martyr, and now he is with Jesus in heaven.",
"What is a martyr?",
"Someone who catches fish, someone who climbs mountains, or someone who gives his life for Jesus?",
"Someone who gives his life for Jesus!",
"Old stories say that James once went all the way to Spain to tell people about Jesus, and that his friends brought his body back there.",
"Today, people walk for days and days to pray at his church, in the city of Santiago.",
"They follow a special sign.",
"Tap the shell that shows them the way!",
"What shows the way to Saint James' church?",
"A shell, a crown, or a fish?",
"A shell is the sign of Saint James.",
"People who walk there are called pilgrims.",
"A pilgrim is someone who goes on a trip to pray.",
"That's why James has a walking stick and a hat!",
"What is a pilgrim?",
"Someone on a trip to pray, someone who sells hats, or someone who is lost?",
"In the West, Saint James's feast is July twenty-fifth, and in Byzantine churches, April thirtieth.",
"Saint James, pray for us!"
],
"jesus": [
"Martha, Martha, you are anxious and worried about many things.",
"I am the resurrection and the life.",
"Do you believe this?",
"Take away the stone!",
"Lazarus, come out!",
"Woman, why are you weeping?",
"Mary!",
"Go and tell my brothers!"
],
"saint-thomas": [
"I have to see him and touch him!",
"Then I will believe it."
],
"saint-james": [
"Jesus is risen!"
],
"king-herod": [
"Be quiet!"
],
"women-saints": [
"This is Martha.",
"She lived in a village called Bethany with her brother, Lazarus, and her sister, who was named Mary.",
"They were good friends of Jesus.",
"One day, Jesus came to visit!",
"Martha wanted everything to be just right.",
"She cooked and she cleaned, and she hurried here and there.",
"But her sister sat down by Jesus, and listened to him.",
"Who came to visit Martha?",
"A king, Jesus, or a lost sheep?",
"Jesus!",
"Martha was tired, and a little upset.",
"Jesus loved Martha.",
"He answered her gently,",
"Martha's work was good.",
"But Jesus was right there!",
"Listening to Jesus comes first.",
"Then we can work with a happy heart.",
"What comes first?",
"A clean house, a big supper, or listening to Jesus?",
"Listening to Jesus!",
"Then one day, Lazarus became very sick, and he died.",
"Martha was so sad.",
"When she heard that Jesus was coming, she went out to meet him.",
"Jesus said,",
"And he asked her,",
"Martha answered,",
"Who did Martha say Jesus is?",
"The Son of God, a fisherman, or a king of Rome?",
"The Son of God!",
"They went to the tomb.",
"He prayed to his Father.",
"Then he called out in a loud voice,",
"And Lazarus walked out of the tomb.",
"He was alive!",
"What did Jesus say to Lazarus?",
"Go to sleep, come out, or catch some fish?",
"Come out!",
"After that, they made a supper for Jesus.",
"Lazarus sat at the table with him.",
"And what did Martha do?",
"She served the food!",
"She served with love, and she knew who Jesus was.",
"East and West, we ask Saint Martha to help everyone who cooks and cleans and cares for guests.",
"Help Martha serve!",
"Tap the basket of bread!",
"What did Martha do at the supper?",
"She served, she slept, or she sang?",
"Let's remember!",
"Five quick questions.",
"Great remembering!",
"In the West, Saint Martha's feast is July twenty-ninth, with her sister and her brother.",
"In Byzantine churches, it is June fourth.",
"How can you help at home today?",
"Saint Martha, pray for us!",
"This is Mary Magdalene.",
"She came from a town called Magdala, by the lake.",
"She had suffered for a long, long time, until Jesus set her free!",
"After that, she followed Jesus from town to town, and she helped him and his friends.",
"Who set Mary Magdalene free?",
"A doctor, Jesus, or a king?",
"When Jesus was on the cross, Mary Magdalene stayed near him, with the Virgin Mary and John.",
"Then came Sunday morning, while it was still dark.",
"She went to the tomb, and the stone was rolled away!",
"She stood outside and cried.",
"Someone came up behind her.",
"She thought it was the gardener.",
"Then he said her name.",
"Now she knew.",
"It was Jesus!",
"Mary Magdalene was the first to see him, there in the garden.",
"Who did she think Jesus was, at first?",
"The gardener, a soldier, or a shepherd?",
"The gardener!",
"Then Jesus gave her a job.",
"So she went to the apostles, and she told them,",
"The word apostle means someone who is sent.",
"Jesus sent her to tell the apostles!",
"That's why the Church calls her the Apostle to the Apostles.",
"What did she tell the apostles?",
"I have lost my jar, i have seen the Lord, or supper is ready?",
"I have seen the Lord!",
"In the East, people tell an old story about her.",
"They say she went all the way to Rome, to see the emperor.",
"She held out an egg, and she told him,",
"The emperor laughed.",
"And guess what?",
"The egg turned red!",
"Tap the red egg!",
"In the old story, what color did the egg turn?",
"Blue, green, or red?",
"The story of the egg is not in the Bible.",
"But many families still color their Easter eggs red, to say that Christ is risen.",
"Why is she called the Apostle to the Apostles?",
"She caught the most fish, she was very tall, or Jesus sent her to tell them?",
"East and West both celebrate Saint Mary Magdalene on July twenty-second.",
"Who can you tell that Jesus is risen?",
"Saint Mary Magdalene, pray for us!"
],
"saint-martha": [
"Lord, tell her to help me!",
"Yes, Lord.",
"I have come to believe that you are the Messiah, the Son of God."
],
"mary-magdalene": [
"I have seen the Lord.",
"Christ is risen!"
],
"emperor": [
"That egg will turn red first!"
]
}''')
WHO = {
    "saint-james": "A strong, warm fisherman of about thirty-five with a bold, open baritone voice. Brave and glad, with a neutral American accent. Natural, not theatrical.",
    "saint-martha": "A capable, warm-hearted woman in her thirties with a clear, lively mid-pitched voice. Sincere and direct, with a neutral American accent. Natural, not theatrical.",
    "mary-magdalene": "A woman of about thirty with a soft, warm, glowing voice, full of wonder and joy. Clear and gentle, with a neutral American accent. Natural, not theatrical.",
    "king-herod": "A proud, grumpy king of about fifty with a deep, stern, nasal voice. Bossy but not scary, for a children's story, with a neutral American accent.",
    "emperor": "A big old emperor of about seventy with a rich, booming, amused voice. Grand and a little silly, for a children's story, with a neutral American accent.",
}
T = "Come and sit with me by the water, friends. The morning is quiet, and the boats are coming home. I have something good to tell you, and I want you to remember it."
clip = lambda who: f"{SHOP}/voices/{who}.wav" if who in ("men-saints", "women-saints") else f"{HERE}/refs/{who}.wav"
for who in SAY:
    if who not in WHO and not os.path.exists(clip(who)): sys.exit(f"no clip for {who}: {clip(who)}")

def turn():
    quiet = 0
    for _ in range(720):                   # up to 2 hours
        quiet = 0 if subprocess.run(["pgrep", "-f", "qwen_say.py"], capture_output=True).returncode == 0 else quiet + 1
        if quiet >= 3: return
        if quiet == 0: print("waiting for the other chat's voices", flush=True)
        time.sleep(10)
    sys.exit("another chat was still voicing after 2 hours")

turn()
todo = [k for k in WHO if not os.path.exists(clip(k))]
if todo:
    import mlx.core as mx, numpy as np
    from mlx_audio.audio_io import write as audio_write
    from mlx_audio.tts import load
    m = load("mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16")
    for i, k in enumerate(WHO):
        if k not in todo: continue
        mx.random.seed(320 + i)
        res = list(m.generate_voice_design(text=T, language="English", instruct=WHO[k]))
        a = np.concatenate([np.array(r.audio).reshape(-1) for r in res])
        audio_write(clip(k), a, res[0].sample_rate)
        open(f"{HERE}/refs/{k}.txt", "w").write(T + "\n")
        print("designed", k, round(len(a) / res[0].sample_rate, 1), "s", flush=True)
    del m
os.makedirs(f"{HERE}/out2", exist_ok=True)
for who, lines in SAY.items():
    d = f"{HERE}/wav2/{who}"; os.makedirs(d, exist_ok=True)
    if not all(os.path.exists(f"{d}/{n}.wav") for n in range(len(lines))):
        turn(); print("speaking", who, len(lines), flush=True)
        subprocess.run([sys.executable, "-I", f"{SHOP}/qwen_say.py", HOME, clip(who), d], input=json.dumps(lines), text=True, check=True)
    for n in range(len(lines)):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/{n}.wav", "-c:a", "aac", "-b:a", "96k", f"{HERE}/out2/{who}-{n}.m4a"], check=True)
print("ALL DONE", flush=True)
