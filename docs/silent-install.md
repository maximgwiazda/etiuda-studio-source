# Installing Etiuda Studio silently

For the administrator whose deployment tool installs Studio. Board 980.

Which command to use depends on the account the deployment tool runs as:

- **From the system account, or elevated with nobody signed in:** `etiuda-studio-<version>-setup.exe /S /allusers`
  installs once for every account on the machine, into `C:\Program Files\Etiuda Studio`. Bare `/S` does the same here:
  a silent run with neither switch, by the system account or by an administrator's elevated process in session 0,
  where no person's desktop is, installs for all users. Tested on GitHub's Windows runner, under a test identity (this
  installer under another app id): pushed silently as the system account into Program Files, a standard account's
  first start, and the removal as the system account.
- **In the person's own account:** `etiuda-studio-<version>-setup.exe /S /currentuser` installs for that account alone
  and opens no window. Tested the same way, over an older version.
- **Bare `/S` anywhere else follows the account that runs it**, as it always has: for that account alone, unless an
  all-users copy is already registered. Pass `/currentuser` or `/allusers` rather than leaving the choice to the account.

`/D=<folder>` installs somewhere else; it goes last, unquoted. An all-users install gives every account the shortcuts,
and its uninstall takes them away. Studio registers no file type and no link.

Install for all users into Program Files, or into a folder that only this computer's administrators can change: the
members of its Administrators group (S-1-5-32-544), a domain group among them included, the administrator who installs,
SYSTEM (S-1-5-18), TrustedInstaller (its service SID), and Domain Admins and Enterprise Admins (any domain's SIDs ending
-512 and -519). Its parent folder must be the same, and one of them must own both. The installer refuses any other
folder, whether a group or a single account could change it, and a folder whose permissions it cannot read. A silent
install then ends with exit code 27 before anything is copied, and its failure log names the account and the right it
holds.

The uninstaller takes `/S` the same way, as the `QuietUninstallString` the installer registers, and keeps each
person's data. For an all-users install that is
`"C:\Program Files\Etiuda Studio\Uninstall Etiuda Studio.exe" /allusers /S`, written out in full for a tool that does
not expand variables. The exit code says what to do next:

| Code | Meaning | What to do |
|---|---|---|
| 0 | Installed, or uninstalled. A Windows older than 7, or a 32-bit Windows, is refused and can also end with 0 | Nothing, on a supported machine |
| 1618 | Etiuda Studio could not be moved aside during the swap, or another Etiuda Studio installer was running in any session | Retry later |
| 740 | An all-users run could not get administrator rights | Run it elevated, or install per account with `/currentuser` |
| 2 | The folder already holds other files and no earlier Etiuda Studio, or another failure the installer caught | Look at that machine |
| 20 | The install folder is a drive root | Name a folder inside it |
| 21 | The folder beside the install for the new files could not be made in about a minute | Look at that machine |
| 22 | The program or its uninstaller was not among the files written beside the install | Look at that machine |
| 23 | A file the package lists was not there, or the list itself could not be read | Look at that machine |
| 24 | A file the package lists stayed open in another program for about a minute | Look at that machine |
| 25 | A file the package lists was written at another size than the list gives | Look at that machine |
| 26 | The old version could not be moved back after a failed swap | Look at that machine |
| 27 | An all-users install named a folder that accounts other than administrators can change, or whose parent they can, or whose permissions could not be read | Install into Program Files, or a folder only administrators can change |
| 28 | A step of the install failed for a reason no other code covers, such as a file that could not be written | Look at that machine |
| 29 | The install was cancelled before it finished | Run it again |
| 30 | An all-users run found Etiuda Studio open in another person's session, so nothing was asked to close | Retry later |
| 31 | Etiuda Studio was still open in the installing account after being asked to close for about 20 seconds | Retry later |

An update writes the new files to `<folder>.setup-staging` beside the install first and checks locked files there; only once every file the package lists (`etiuda-files.ini`) is there, at its size, does it ask the open copy to close and swap the folders by two renames (`<folder>.setup-previous`), so a failed upgrade leaves the old version as it was until the deployment tool retries. A folder of that name which Setup did not make is left as it is, and `<folder>.setup-staging.1` is used instead. Anything in the folder that the old version's own list does not name goes straight back into it. The old version waits in `<folder>.setup-previous` until the new one has started; an account that cannot write there, as with an all-users install, leaves it for the next update or the uninstall. A deployment tool that names a folder inside or above the registered one keeps the old copy there, no longer registered, to be removed by hand.

An all-users install looks for an open copy in every session, and asks only the installing account's own copy to
close: another person's is never closed, so the run ends with 30 and the deployment tool tries again later. That
look comes first, before anything is asked or closed, so the installing account's own copy stays open when it ends. A
per-user install looks in its own account alone, since another account's copy runs from that account's own folder.
An all-users install started already elevated, with no person's own instance to act through, leaves that account's
per-user copy to its own uninstaller, run silently as that account the next time it signs in, keeping its data.

1618 and 740 are the codes Windows itself uses for these cases; the deployment tool still needs them mapped, 1618, 30 and 31 to a
retry and 740, 2 and 20 to 29 to a failure. A run that does not finish, on any of these codes, 1618 included, also appends a few lines to `etiuda-setup-failure.log` in the temp folder of the account that ran it (the code, the file or folder it could not open or make, Windows' own code where the step has one, and the time), for IT to send; a run that finishes writes nothing.

## Detecting it, and packaging it

- **Detection** is a registry rule in the 64-bit view: the value `DisplayVersion` under
  `HKEY_LOCAL_MACHINE\Software\Microsoft\Windows\CurrentVersion\Uninstall\69f2428c-ec33-5124-b853-13e5f8a63aec` for an
  all-users install, or the same path under `HKEY_CURRENT_USER` for a per-user one. The key comes from the app's id
  and stays the same from version to version; `InstallLocation` beside it is the folder.
- **`DisplayVersion` is the version the build carries.** Every build so far carries the same version, so detect that
  the value exists rather than compare it, until releases carry numbers of their own.
- **The package is the one setup file**, with nothing beside it, and the install reaches no host on the network.
- **The installer is unsigned until a certificate is in place**, so a machine that allows only signed publishers needs
  each build allowed by its hash.
- **There is no installer log of the NSIS build.** The one that electron-builder bundles is compiled without logging, so the
  exit code is the record, with the deployment tool's own log beside it, and `etiuda-setup-failure.log` above for a failed run.

## Machine policy

Studio reads its AI service from string values under `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Etiuda`: `AiProvider`
(`openai`, `anthropic`, `google`, `azure` or `compatible`), `AiEndpoint`, `AiModel` and `AiKey`. A value set there
stands over the person's own setting, which shows it and cannot change it.

Where `Managed` is on in the same key, Studio offers the service these values name, or none. A person's own service, address
and model are not used, and are not deleted: when `Managed` is taken away, the person's own choice counts again after Studio's next start. `AiProvider` and `AiModel` are needed, and
`AiEndpoint` for `azure` and `compatible`. Without `AiKey` the person enters the key they were given, used at that address
alone, and removed once the values name another address, or none. A key they had saved before, even for the very same address, is not used there, and is not deleted.

A key set by machine policy is readable by every user of that machine, so prefer a gateway address that needs no key,
or a key limited to this use.

The DWORD `StudioNoUpdateCheck` set to 1 in the same key switches off Studio's hourly look for a new version: Studio then
asks for no version note and offers none. The switch is read on Windows only. It reads the value and never writes it, and a per-user value does nothing.
