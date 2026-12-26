"""How a line on screen is said by the hosts: numbers, fractions, signs and arrows as words. python3 tools/host-voices/spoken.py runs its checks."""
import re
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
PART = {2: "half", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth", 12: "twelfth", 15: "fifteenth", 20: "twentieth", 100: "hundredth"}
def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + num(n % 100) if n % 100 else "")
    return num(n // 1000) + " thousand" + (" " + num(n % 1000) if n % 1000 else "")
def parts(n, many): return ("halves" if n == 2 else PART[n] + "s") if many else PART[n]
ORD = {1: "first", 2: "second", 3: "third", 5: "fifth", 8: "eighth", 9: "ninth", 12: "twelfth"}
def nth(n):
    if n > 20 and n % 10: return TENS[n // 10] + "-" + nth(n % 10)
    return ORD.get(n) or (num(n)[:-1] + "ieth" if num(n).endswith("y") else num(n) + "th")
def dollars(m):
    d, c = int(m[1].replace(",", "")), int(m[2] or 0); D, C = f"{num(d)} dollar{'' if d == 1 else 's'}", f"{num(c)} cent{'' if c == 1 else 's'}"
    return f"{D} and {C}" if d and c else C if c else D
def clock(m): return f"{num(int(m[1]))} " + ("o'clock" if m[2] == "00" else "oh " + num(int(m[2])) if m[2][0] == "0" else num(int(m[2])))
FRAC = {"½": "one half", "¼": "one fourth", "¾": "three fourths", "⅛": "one eighth", "⅜": "three eighths", "⅝": "five eighths", "⅞": "seven eighths", "⅓": "one third", "⅔": "two thirds"}
def measures(t):
    """Money, clock times, dates and mixed numbers (Measure & Time, Doubles)."""
    t = re.sub(r" \((?:sq )?(?:ft|yd|m|cm|mm|km|in|g|kg|L|mL|oz|lb)\)", "", t); t = t.replace("goes in ( )", "goes in parentheses").replace("write it sq ft", "write it S, Q, F, T").replace("sq ft", "square feet")
    t = re.sub(r"\b([AP])M\b\.?", r"\1.M.", t); t = re.sub(r":00 (?=[AP]\.M\.)", " ", t)
    t = re.sub(r"\$(\d+) Dollar", r"\1 Dollar", t); t = re.sub(r"\$([\d,]*\d)(?:\.(\d\d))?", dollars, t)
    t = re.sub(r"(\d+)¢", lambda m: f"{num(int(m[1]))} cent{'' if m[1] == '1' else 's'}", t)
    t = re.sub(r"\b(\d{1,2}):(\d\d)\b(?: o'clock)?", clock, t)
    while re.search(r"\d,\d{3}\b", t): t = re.sub(r"(\d),(\d{3})\b", r"\1\2", t)
    t = re.sub(r"(\d|[½¼¾⅛⅜⅝⅞]) in (?=has|is|equals|=|\+|→)", r"\1 inches ", t)
    t = re.sub(r"(\d)([½¼¾⅛⅜⅝⅞⅓⅔])", lambda m: m[1] + (" and a half" if m[2] == "½" else " and " + FRAC[m[2]]), t)
    for a, b in FRAC.items(): t = t.replace(a, b)
    t = re.sub(r"\b(\d+)(?:st|nd|rd|th)\b", lambda m: nth(int(m[1])), t)
    t = re.sub(r"((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? )(1[1-9]|20)(\d\d)\b", lambda m: m[1] + num(int(m[2])) + " " + (num(int(m[3])) if int(m[3]) > 9 else "oh " + num(int(m[3]))), t)  # a year
    t = re.sub(r"\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})\b", lambda m: f"{m[1]} {nth(int(m[2]))}", t)
    t = re.sub(r"\b(Mon|Tue|Wed|Thu|Fri)\b", lambda m: {"Mon": "Monday", "Tue": "Tuesday", "Wed": "Wednesday", "Thu": "Thursday", "Fri": "Friday"}[m[1]], t)
    t = t.replace("tap / Slide", "tap the Slide buttons").replace("~", "about ").replace("↔", "and").replace("•", "").replace("(÷ by", "(divide by").replace("× =", "× what =")
    return re.sub(r"\s/\s|(?<=[a-z])/(?=[a-z])", " or ", t)
NAMES = dict(zip("BCDFGHJKLMNOPQRSTUVWXYZ", "Bee,See,Dee,Eff,Jee,Aitch,Jay,Kay,Ell,Em,En,Oh,Pee,Cue,Are,Ess,Tee,You,Vee,Double you,Ex,Why,Zee".split(",")))
STATES = {"TX": "Texas", "OH": "Ohio", "WI": "Wisconsin"}
def spoken(t):
    if t.strip(" .!?").lower() == "pear": return "Pair."  # the same sound; by itself "Pear." comes out as "peer"
    if t.strip(" .!?").upper() in NAMES: return NAMES[t.strip(" .!?").upper()] + "."  # a letter by itself, by its name (the voice often says nothing for "T.")
    t = t.replace("…", ".").replace("&", " and ").replace("—", ", ").replace(" – ", ", ")
    t = re.sub(r"equals \?%\.?", "equals what percent?", t); t = re.sub(r"÷ \?\.?", "÷ what?", t)      # the blank to fill in
    t = t.replace("0.0_", "0.0, then one more number").replace("top/bottom", "top and bottom").replace("left/right", "left and right")
    t = t.replace("is it is less than, is more than, or equals", "is it less than, more than, or equal").replace("is it is more than, is less than, or equals", "is it more than, less than, or equal")
    t = t.replace("Is it is less than, is more than, or equals", "Is it less than, more than, or equal").replace("Is it is more than, is less than, or equals", "Is it more than, less than, or equal").replace("The answer is equals", "They are equal")
    t = re.sub(r"\b([A-Z]{2}) (\d{5})\b", lambda m: STATES.get(m[1], m[1]) + ", " + " ".join("oh" if c == "0" else ONES[int(c)] for c in m[2]), t)  # TX 78704, on an envelope
    t = re.sub(r"\bSt\. (?=[A-Z])", "Saint ", t)
    t = t.replace("Assisi", "Uhseesee")  # the owner says it uh-SEE-see
    t = measures(t)
    t = re.sub(r"\(\s*\)", "", t)                                                       # the picture in brackets
    t = re.sub(r"\((\d+), ?(\d+)\)", r"\1, \2", t)                                    # (3, 2): an address on the grid
    t = re.sub(r"\(([^)]*)\)", r", \1,", t)
    t = re.sub(r"(\d+)/(\d+)", lambda m: f"{num(int(m[1]))} {parts(int(m[2]), m[1] != '1')}" if int(m[2]) in PART else f"{num(int(m[1]))} over {num(int(m[2]))}", t)
    t = re.sub(r"\b(\d+)(?:ths|rds|nds|sts)\b", lambda m: parts(int(m[1]), True) if int(m[1]) in PART else m[0], t)
    t = re.sub(r"(\d+)\.(\d+)", lambda m: f"{num(int(m[1]))} point {' '.join(ONES[int(c)] for c in m[2])}", t)
    t = re.sub(r"\b([A-J])(\d)\b", r"\1 \2", t)
    for a, b in (("×", "times"), ("÷", "divided by"), ("+", "plus"), ("−", "minus"), ("=", "equals"), ("<", "is less than"), (">", "is more than"), ("→", ", then "), ("↑", "")): t = t.replace(a, f" {b} ")
    t = re.sub(r"(?<=\d) - (?=\d)", " minus ", t)
    t = re.sub(r"\d+", lambda m: num(int(m[0])), t); t = re.sub(r"\b[A-Z]{4,}\b", lambda m: m[0].lower(), t)  # LEFT is a word, not letters
    t = re.sub(r"\s+", " ", re.sub(r"\s+([,.!?;:])", r"\1", t)); t = re.sub(r",(\s*[,.!?;:])", r"\1", t).strip(" ,")
    t = t[0].upper() + t[1:]
    t = re.sub(r"[:;,]\.?$", ".", re.sub(r"([!?])\.$", r"\1", t.strip())).replace("divided by by", "divided by").replace("Divided by by", "Divided by")
    return t if re.search(r"[.!?]$", t) else t + "."
LONE = ONES[:11]
def key(t):
    """The same words as hostKey in kit/host-voice.js."""
    t = re.sub(r"[.!?…:,\s]+$", "", re.sub(r"\s+", " ", t.lower()).strip()); return LONE[int(t)] if t.isdigit() and int(t) <= 10 else t
def lid(t):
    """lineId in kit/tts.js, of a key."""
    h = 0x811c9dc5
    for ch in t: h = ((h ^ ord(ch)) * 0x01000193) & 0xffffffff
    s = ""
    while h: s, h = "0123456789abcdefghijklmnopqrstuvwxyz"[h % 36] + s, h // 36
    return "line-" + (s or "0")
if __name__ == "__main__":
    for a, b in {"Austin, TX 78704": "Austin, Texas, seven eight seven oh four.", "We ask St. Francis.": "We ask Saint Francis.", "Read Thu (20) and Tue (15).": "Read Thursday, twenty, and Tuesday, fifteen.", "4 + 2 equals 6, and the pieces stay 5ths: six fifths.": "Four plus two equals six, and the pieces stay fifths: six fifths.", "Half of 5 is 2.5.": "Half of five is two point five.",
                 "Count by the bigger one: 5, 10, 15…": "Count by the bigger one: five, ten, fifteen.", "The Church is at C2": "The Church is at C two.", "Go to (3, 2)!": "Go to three, two!", "3/8 of 120": "Three eighths of one hundred twenty.",
                 "1 + 3 = 4 blocks!": "One plus three equals four blocks!", "one fifth equals ?%.": "One fifth equals what percent?", "one eighth means 1 ÷ ?.": "One eighth means one divided by what?", "Half past 2, or 2:30!": "Half past two, or two thirty!", "10:05 + 25 minutes": "Ten oh five plus twenty-five minutes.", "$3.75 + $2.50 = $6.25.": "Three dollars and seventy-five cents plus two dollars and fifty cents equals six dollars and twenty-five cents.",
                 "3½ in has 1 X mark, 1¢": "Three and a half inches has one X mark, one cent.", "500 grams + 500 grams = 1,000 grams": "Five hundred grams plus five hundred grams equals one thousand grams.", "It ends at 2:00 PM.": "It ends at two P.M.", "Is it 7:30 AM or PM?": "Is it seven thirty A.M. or P.M.?", "Double 12 is:": "Double twelve is.", "The 3rd is June 18.": "The third is June eighteenth.", "Mass on July 4, 1776.": "Mass on July fourth, seventeen seventy-six.", "1/2": "One half.", "You found the School ( ).": "You found the School."}.items(): assert spoken(a) == b, (a, spoken(a), b)
    print("spoken: ok")
