sub init()
    m.top.functionName = "load"
end sub

' The lesson's list of clips and questions; "" if it can't be reached in 10 seconds
sub load()
    port = CreateObject("roMessagePort")
    web = CreateObject("roUrlTransfer")
    web.SetMessagePort(port)
    web.SetCertificatesFile("common:/certs/ca-bundle.crt")
    web.InitClientCertificates()
    web.SetUrl(m.top.url)
    text = ""
    if web.AsyncGetToString() then
        msg = Wait(10000, port)
        if type(msg) = "roUrlEvent" then
            if msg.GetResponseCode() = 200 then text = msg.GetString()
        else
            web.AsyncCancel()
        end if
    end if
    m.top.text = text
end sub
