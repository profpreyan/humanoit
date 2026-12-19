; Inno Setup script. Built by .github/workflows/windows-installer.yml.
#define AppVersion GetEnv("HUMANOIT_VERSION")

[Setup]
AppId={{6B0E3F5A-7C1D-4E8B-9A2F-3D5C7E9A1B42}
AppName=Humanoit
AppVersion={#AppVersion}
AppPublisher=Humanoit (local build)
DefaultDirName={localappdata}\Programs\Humanoit
DefaultGroupName=Humanoit
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
OutputDir=..\output\installer
OutputBaseFilename=Humanoit-Setup
Compression=lzma2/ultra64
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

UninstallDisplayName=Humanoit

[Files]
Source: "..\output\stage\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{autodesktop}\Humanoit"; Filename: "{app}\node\node.exe"; Parameters: """{app}\app\windows-app\launcher.mjs"""; WorkingDir: "{app}\app"
Name: "{group}\Humanoit"; Filename: "{app}\node\node.exe"; Parameters: """{app}\app\windows-app\launcher.mjs"""; WorkingDir: "{app}\app"

[Run]
Filename: "{app}\node\node.exe"; Parameters: """{app}\app\windows-app\launcher.mjs"""; WorkingDir: "{app}\app"; Description: "Start Humanoit now"; Flags: postinstall nowait
