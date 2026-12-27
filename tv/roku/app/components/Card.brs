sub init()
    for each id in ["all", "shadow", "back", "ring", "dot", "tick", "label", "fade", "shaker"]
        m[id] = m.top.findNode(id)
    end for
    m.shaker.observeField("state", "onShaken")
end sub

sub onInfo()
    c = m.top.info
    for each part in [m.shadow, m.back]
        part.width = c.w
        part.height = c.h
    end for
    m.ring.width = c.w + 16
    m.ring.height = c.h + 16
    m.top.scaleRotateCenter = [c.w / 2, c.h / 2]
    m.dot.translation = [23, (c.h - 46) / 2]
    m.tick.translation = m.dot.translation
    font = CreateObject("roSGNode", "Font")
    font.uri = "pkg:/fonts/Nunito-ExtraBold.ttf"
    font.size = c.fs
    m.label.font = font
    m.label.translation = [87, 0]
    m.label.width = c.w - 87
    m.label.height = c.h
    m.label.maxLines = c.lines
    m.label.text = c.text
    onLook()
end sub

sub onLook()
    look = m.top.look
    lit = look = "read" or look = "focus"
    m.ring.visible = lit
    if look = "read" then m.ring.blendColor = "0xF2B84BFF" else m.ring.blendColor = "0x9A6BE0FF"
    grow = 1
    if lit and m.back.width > 0 then grow = 1 + 16 / m.back.width
    m.top.scale = [grow, grow]
    if look = "dim" then m.top.opacity = 0.38 else m.top.opacity = 1
    m.tick.visible = look = "right"
    if look = "right" then
        m.back.blendColor = "0xF2B84BFF"
        m.dot.blendColor = "0x2A1A10FF"
        m.label.color = "0x2A1A10FF"
    else
        m.back.blendColor = "0xFFF6E4FF"
        if look = "focus" then m.dot.blendColor = "0x6A2FA3FF" else m.dot.blendColor = "0xCDB8E2FF"
        m.label.color = "0x2A1A3AFF"
    end if
end sub

sub onShown()
    if m.top.shown then
        m.fade.control = "start"
    else
        m.fade.control = "stop"
        m.all.opacity = 0
    end if
end sub

sub onShake()
    m.shaker.control = "start"
end sub

' A wrong card shakes first, then goes pale
sub onShaken()
    if m.shaker.state = "stopped" and m.top.look <> "right" then m.top.look = "dim"
end sub
