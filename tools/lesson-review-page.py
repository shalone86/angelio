# One page per draft lesson for the owner to play, with the yellow Notes button (tools/lesson-notes-panel.html). Make each page a
# private artifact with a `notes` collection only its owner can read and write. The Studio must be running (STUDIO_PORT, else 5178).
# python3 tools/lesson-review-page.py <outdir> <course>/<lesson>="Saint John" [more]
import os, pathlib, re, sys, urllib.parse, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = os.environ.get("STUDIO_PORT", "5178")
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
panel = (ROOT / "tools/lesson-notes-panel.html").read_text()
for arg in sys.argv[2:]:
    lesson, name = arg.split("=", 1)
    html = urllib.request.urlopen(f"http://localhost:{PORT}/three?id={urllib.parse.quote(lesson)}&download=1").read().decode()
    title = re.search(r"<title>.*?</title>", html, re.S).group(0)
    html = html.replace(title, f"<title>{name} (draft)</title>", 1)
    i = html.rindex("</body>")
    f = out / (lesson.split("/")[-1] + ".html")
    f.write_text(html[:i] + panel + html[i:])
    print(f, round(len(html) / 1e6, 1), "MB, voices:", html.count("data:audio"))
