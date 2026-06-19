Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Projects\pk\packages\portal"
WshShell.Run "cmd /c npx.cmd next start -p 3000", 0, False
