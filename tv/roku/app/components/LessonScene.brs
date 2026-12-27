' Plays a lesson made by tv/roku/film.mjs: clip, question, clip, question... Clip i ends where question i waits.
' mode: loading | clip (playing) | wait (at a question) | end | error

sub init()
    for each id in ["video", "still", "shade", "spot", "question", "ask", "askBack", "cards", "pause", "cover", "note", "ending", "title", "pulse", "slow"]
        m[id] = m.top.findNode(id)
    end for
    m.mode = "loading"
    m.beacon = false
    m.cued = -1
    m.video.observeField("state", "onState")
    m.video.observeField("position", "onPosition")
    m.slow.observeField("fire", "onSlow")
    m.video.setFocus(true)
end sub

' ---- getting the lesson

sub load()
    m.mode = "loading"
    m.note.text = ""
    m.cover.visible = true
    m.slow.control = "start"
    m.task = CreateObject("roSGNode", "LoadTask")
    m.task.observeField("text", "onLesson")
    m.task.url = m.top.base + "lesson.json"
    m.task.control = "RUN"
end sub

sub onSlow()
    if m.cover.visible and m.mode <> "error" then m.note.text = "Getting your lesson..."
end sub

sub onLesson()
    lesson = ParseJson(m.task.text)
    if lesson = invalid then
        fail()
        return
    end if
    m.lesson = lesson
    m.title.text = lesson.title
    begin()
    if m.top.from > 0 and m.top.from < lesson.clips.count() then play(m.top.from, 0)
end sub

sub fail()
    m.video.control = "stop"
    clearCards()
    m.mode = "error"
    m.cued = -1
    m.pause.visible = false
    m.cover.visible = true
    m.note.text = "We can't reach the lesson. Press OK to try again."
end sub

sub begin()
    m.orders = {}
    m.ending.visible = false
    m.shade.visible = false
    clearCards()
    play(0, 0)
end sub

' ---- clips

sub cue(i as integer)
    clip = CreateObject("roSGNode", "ContentNode")
    clip.url = m.top.base + m.lesson.clips[i].video
    clip.streamFormat = "mp4"
    m.video.content = clip
    m.cued = i
end sub

sub play(i as integer, at as float)
    m.mode = "clip"
    m.i = i
    m.question_ = invalid
    if i < m.lesson.asks.count() then m.question_ = m.lesson.asks[i]
    m.covered = true ' the last picture stays up until the new clip moves
    m.from = at
    if m.cued <> i then
        m.video.control = "stop"
        cue(i)
    end if
    if at > 0 then m.video.seek = at
    m.video.control = "play"
end sub

sub onState()
    state = m.video.state
    if state = "error" and m.mode <> "loading" and m.mode <> "error" then
        ? "video error "; m.video.errorCode; " "; m.video.errorMsg
        fail()
    else if state = "finished" and m.mode = "clip" then
        clipEnd()
    end if
end sub

sub onPosition()
    if m.mode <> "clip" or m.video.state <> "playing" then return
    p = m.video.position
    if m.covered then
        if p <= 0 then return
        m.covered = false
        m.cover.visible = false
        m.still.opacity = 0
        m.still.uri = m.top.base + m.lesson.clips[m.i].still
        if not m.beacon then
            m.beacon = true
            m.top.signalBeacon("AppLaunchComplete")
        end if
    end if
    if m.out <> invalid and p >= m.out then clearCards()
    if m.out = invalid and m.question_ <> invalid then draw(p)
    if p >= m.lesson.clips[m.i].seconds - 0.12 then m.still.opacity = 1
end sub

sub clipEnd()
    m.still.opacity = 1
    if m.question_ = invalid then
        finish()
        return
    end if
    m.mode = "wait"
    m.out = invalid
    draw(9999)
    showFocus()
    if m.i + 1 < m.lesson.clips.count() then
        cue(m.i + 1)
        m.video.control = "prebuffer"
    end if
end sub

' Left and Right move 10 seconds inside the clip, never past a question
sub skip(by as integer)
    p = m.video.position
    last = m.lesson.clips[m.i].seconds - 1
    if m.question_ <> invalid then last = m.question_.askAt
    if by > 0 and p >= last then return
    q = p + by
    if q > last then q = last
    if q < 0 then q = 0
    if m.out = invalid then clearCards()
    m.video.seek = q
    if m.video.state = "paused" then pauseOrGo()
end sub

sub pauseOrGo()
    if m.video.state = "paused" then
        m.pause.visible = false
        m.video.control = "resume"
    else if m.video.state = "playing" then
        m.pause.visible = true
        m.video.control = "pause"
    end if
end sub

' ---- questions

sub clearCards()
    m.cards.removeChildrenIndex(m.cards.getChildCount(), 0)
    m.list = invalid
    m.out = invalid
    m.ready = false
    m.aimed = false
    m.focus = 0
    m.question.visible = false
    m.spot.visible = false
    m.pulse.control = "stop"
end sub

' What the question shows p seconds into the clip: each card comes in, and is lit, as it is read
sub draw(p as float)
    q = m.question_
    if q.kind = "tap" then
        if p >= m.lesson.clips[m.i].seconds - 0.6 and not m.spot.visible then
            m.spot.translation = [q.x, q.y]
            m.spot.visible = true
            m.pulse.control = "start"
            m.ready = true
        end if
        return
    end if
    if p < q.askAt then return
    if m.list = invalid then deal()
    now = -1
    all = true
    for i = 0 to m.list.count() - 1
        c = m.list[i]
        if p >= c.at then
            if not c.node.shown then c.node.shown = true
            if now < 0 then
                now = i
            else if c.at > m.list[now].at then
                now = i
            end if
        else
            all = false
        end if
    end for
    if all then m.ready = true
    if not m.aimed then
        for i = 0 to m.list.count() - 1
            c = m.list[i]
            if not c.out then
                if i = now then look(c, "read") else look(c, "idle")
            end if
        end for
    end if
end sub

sub look(c as object, how as string)
    if c.node.look <> how then c.node.look = how
end sub

' Lays the cards out, in a new order each time the lesson is played (True and False stay put)
sub deal()
    q = m.question_
    key = m.i.toStr()
    if m.orders[key] = invalid then m.orders[key] = shuffle(q.choices)
    m.list = []
    x = q.x
    y = q.y
    for each n in m.orders[key]
        choice = q.choices[n]
        node = m.cards.createChild("Card")
        node.info = { w: choice.w, h: choice.h, text: choice.text, lines: choice.lines, fs: q.fs }
        node.translation = [x, y]
        m.list.push({ node: node, at: choice.at, right: choice.right, out: false })
        if q.dir = "row" then x = x + choice.w + q.gap else y = y + choice.h + q.gap
    end for
    if q.ask <> invalid then
        high = 52 * q.ask.lines + 28
        m.ask.height = high
        m.ask.text = q.ask.text
        m.askBack.width = 690
        m.askBack.height = high
        m.question.translation = [q.ask.x, q.y - high - 24]
        m.question.visible = true
    end if
end sub

function shuffle(choices as object) as object
    order = []
    for i = 0 to choices.count() - 1
        order.push(i)
    end for
    if LCase(choices[0].text) = "true" or LCase(choices[0].text) = "false" then return order
    for i = order.count() - 1 to 1 step -1
        j = Rnd(i + 1) - 1
        t = order[i]
        order[i] = order[j]
        order[j] = t
    end for
    return order
end function

sub showFocus()
    if m.list = invalid then return
    m.aimed = true
    for i = 0 to m.list.count() - 1
        c = m.list[i]
        if not c.out then
            if i = m.focus then look(c, "focus") else look(c, "idle")
        end if
    end for
end sub

' To the next card that way that hasn't been tried
sub move(by as integer)
    i = m.focus + by
    while i >= 0 and i < m.list.count()
        if not m.list[i].out then
            m.focus = i
            exit while
        end if
        i = i + by
    end while
    showFocus()
end sub

sub choose()
    if m.question_ <> invalid and m.question_.kind = "tap" then
        clearCards()
        onward()
        return
    end if
    showFocus()
    c = m.list[m.focus]
    if c.right then
        for each other in m.list
            if not other.out then other.node.look = "dim"
        end for
        c.node.look = "right"
        m.out = m.question_.outAt
        onward()
    else
        c.out = true
        c.node.look = "idle"
        c.node.shake = true
        before = m.focus
        move(1)
        if m.focus = before then move(-1)
    end if
end sub

sub onward()
    m.ready = false
    m.still.opacity = 1
    play(m.i + 1, 0)
end sub

' ---- the end

sub finish()
    clearCards()
    m.mode = "end"
    m.shade.visible = true
    m.ending.visible = true
    m.list = []
    x = 500
    for each name in ["Play again", "Done"]
        node = m.cards.createChild("Card")
        node.info = { w: 440, h: 126, text: name, lines: 1, fs: 48 }
        node.translation = [x, 740]
        node.shown = true
        m.list.push({ node: node, out: false })
        x = x + 480
    end for
    showFocus()
end sub

' ---- the remote (Back leaves the app, * is Roku's own menu: both are left to Roku)

function onKeyEvent(key as string, press as boolean) as boolean
    if not press or key = "back" or key = "options" then return false
    ok = key = "OK" or key = "play"
    if m.mode = "error" then
        if ok then load()
    else if m.mode = "end" then
        if key = "left" or key = "up" then
            move(-1)
        else if key = "right" or key = "down" then
            move(1)
        else if ok and m.focus = 0 then
            begin()
        else if ok then
            m.top.done = true
        end if
    else if m.mode = "wait" or m.mode = "clip" then
        steer(key, ok)
    end if
    return true
end function

sub steer(key as string, ok as boolean)
    if m.pause.visible then
        if ok then
            pauseOrGo()
            return
        end if
    else if m.ready and key <> "replay" and key <> "rewind" and key <> "fastforward" then
        if ok then
            choose()
        else if m.list <> invalid then
            if key = "left" or key = "up" then move(-1)
            if key = "right" or key = "down" then move(1)
        end if
        return
    end if
    if m.mode = "wait" then
        if key = "replay" or key = "rewind" then ' hear the question again
            clearCards()
            cue(m.i)
            m.video.control = "prebuffer" ' takes the place of the next clip's
            play(m.i, m.question_.askAt)
        end if
    else if m.covered then
        return
    else if ok then
        pauseOrGo()
    else if key = "left" or key = "rewind" or key = "replay" then
        skip(-10)
    else if key = "right" or key = "fastforward" then
        skip(10)
    end if
end sub
