' Angelio for Roku: opens straight into the lesson. All the play is in components/LessonScene.brs
sub Main(args as dynamic)
    info = CreateObject("roAppInfo")
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.SetMessagePort(port)
    scene = screen.CreateScene("LessonScene")
    screen.Show()
    scene.observeField("done", port)
    if args <> invalid and args.clip <> invalid then scene.from = args.clip.toInt() ' only for trying things out
    scene.base = info.GetValue("clips_url") + info.GetValue("lesson") + "/"
    while true
        msg = Wait(0, port)
        if type(msg) = "roSGScreenEvent" then
            if msg.isScreenClosed() then return
        else if type(msg) = "roSGNodeEvent" then
            if msg.getField() = "done" then screen.Close()
        end if
    end while
end sub
