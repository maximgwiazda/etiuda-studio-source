/* run: wall 60 min */
/* STUDIO'S SIDE OF THE RELAY, PART BY PART (board 900, relay slice 1, step 5).
 *
 *     node tests/relay-studio.mjs        exit code is the number of failed checks, capped at 63
 *
 * Each part against the relay as the pinned engine builds it, in this process (tests/relay-lab.mjs), with a desk beside
 * Studio made of the pinned channel layer:
 *   rs1  the mirror beside each led team: a team on the relay keeps its folder at <user data>/relay/<relay team id>/, where
 *        the watch and every led-team read find it
 *   rs2  the relay's space, made by the lead's signed request; the same request under another key is refused
 *   rs3  the channel out and in: Studio's team file and edition reach a desk's mirror, the desk's file reaches Studio's
 *        mirror, live and after the desk was offline; the floors survive a restart, so an older file replayed is refused
 *   rs4  the roster's desks enrolled with the relay, and a desk taken off withdrawn, its session refused
 *   rs5  the head: the shape the desk accepts, signed, written while Studio runs, shown with the newest edition and its
 *        time and blocking nothing, and written again after five minutes or when an edition moves. Newest is the greatest
 *        rev, so an older file of the same catalog that sorts first is not the one named
 *   RETIRED with the hand-carried link, each because its subject was the relay invitation (its token, wraps, copies, link, states,
 *        cancel, the lead's answer to a desk that asked by one, and a desk's withdrawal under one): rs6, rs11, rs914a to rs914c, s3wrap,
 *        s3until, s3move, s3name, s3row, s3cancel, s3link, s3shell, s3shellused, s3shellthrow, s3copies, s3copyui, s3first, s922r,
 *        s922a, s922said, s922floor, s922move, s922cover, rs934a, rs987, g2s35, g2s45, h2g to h2i and rse4a to rse4j. A desk now asks
 *        at the standing door (rsA4 and the legs after it); one already on the roster is placed there (studioLead's roster).
 *   rs7  F1 through Studio's own agreement: after the lead takes a desk off with a new key, a desk offline through the move
 *        reaches the new team file and key with no step, by the box whose public half the team file names as lead.box
 *   rs8  F2: a desk since removed keeps what it stored while trusted as its record, in the totals and never live; what it
 *        sends after the removal is no figure and no row
 *   rs8r F-kappa1: a blob a removed desk seals after its removal, under a counter below it and under one past it, is refused
 *        at the channel and never reaches the mirror; Studio says that desk is no longer on the team; what it stored
 *        while trusted stays its record; a file that desk then writes on a folder share lands in the mirror, and statsFor carries
 *        it to the statistics screen, which says it is not counted
 *   rs8s F2 on the statistics page: a file of a desk since removed that Studio cannot place before the removal is listed
 *        as missing from the figures with its reason, in English and in Polish
 *   rs9  nothing private leaves Studio unsealed: the relay keeps no team id, catalog word, path or name in the clear
 *   rs9h a team file sealed while the key file cannot be read waits, and then goes with every computer's line
 *   rs9k nor any of Studio's keys: its signing key, box secret, team keys, a desk line's key and the passphrase are found nowhere the relay or the disk holds, and nowhere in what Studio sends
 *        (each call's headers and body, and each socket frame), beside two controls that are found
 *   rs10 Studio's one door to the network refuses any address but the relay's
 *   rs10a outside app.asar, ETIUDA_RELAY_ORIGIN set to etiuda.dev/relay-staging/v1/ sends there and refuses /relay/v1/
 *   rs10b the same value with the file inside app.asar is ignored, so only /relay/v1/ is reached
 *   rs10c a value that is not that shape (http, another host, no /v1/, an extra segment, an uppercase letter) is ignored
 *   rs10d a team made under the override names that address in its team file, and one already written keeps its own
 *   rs10e a dot-dot URL is refused at the request door and at the socket door from inside app.asar
 *   rs10f the same URL with %2e%2e is refused at both doors from inside app.asar
 *   rs10g a plain good URL is still sent from inside app.asar, and its socket opens
 *   rts1 an ordinary build holding a team a test service build made on staging's relay keeps it calmly: the
 *        sync finishes without a throw, nothing is called for that team and no door is set for it, the Desks screen says so in the
 *        copywriter's words (syncNote "elsewhere"), and the team's record otherwise, its key and its mirror are byte for byte what
 *        they were; the control, a team on the relay this build reaches, drops a stale "elsewhere"
 *   rts2 a team's relay address is set as a door at the licence service only where the service's own judge (service/licence/core.mjs
 *        doorRelayOk) takes it: a record that only resolves to the relay (a dot or dot-dot segment, the default port) is left out,
 *        since the service would refuse the whole set for it; the relay's address with and without its slash is set
 *   rsm9a the head names only editions the team's lead key signed: a plain file at the root, one
 *        sealed under the team key and unsigned, and one signed by another key leave the head where it was, whatever rev and
 *        date they claim; a file that will not open keeps what the head named for a catalog the team still lists; CONTROLS:
 *        the lead's next edition moves the head, and a catalog whose file is gone while every file opens leaves it
 *   rsm9b a handover re-signs under the new key only editions the old lead key signed, so a plain file planted at the root
 *        before it is not signed by the new lead and not named in the head the handover writes
 *   rsm9c the doors set at the licence service never drop a team's door for another team's (finding 2): past the
 *        service's 16 a further team's door is left out and said, and the doors the service already holds stay as they were
 *   rs10t no call through that door can hang: a relay that never sends its headers, or stops after one chunk of its body, is
 *        cut at its bound (30 s plus the request's body at 32 KiB/s before the headers, 30 s of silence after them) and the
 *        call throws; a body that keeps moving, longer in all than the bound, completes with every byte; a quick answer
 *        leaves no timer behind
 *   rs12 the shell's own triggers: the runner built as shell/main.js builds it, synced once as at launch and never again,
 *        carries an edition publishProject writes into the mirror to a desk of the team
 *   rs2u a desk's in-use.ec, written through the channel, is named by listUses on the mirror, and both watches see it
 *   rs2a a desk's catalog-answer.ec, written through the channel, is imported from the mirror as from a share
 *   rs2t a desk's stats.estat, written through the channel, is counted only under the roster's key
 *   rs2e a desk's own *.ec edit, written through the channel, is a review row read from the mirror
 *   rs2d a replayed, a misplaced and a removed desk's file are each dropped and said, and a desk the loaded roster
 *        has left off is not owed an answer that is not the record it stored while trusted
 *   rs911 before an epoch move that drops a desk, Studio catches its mirror up and waits; offline, or a catch-up
 *        that did not finish (the since list not 200, or a listed blob served as anything but 200, 404 or 410),
 *        the move goes ahead and the lead is told the statistics may leave out what the desk sent since the last catch-up.
 *        A listed blob answered 401 is judged by the fetch the channel makes after it reopens the session: that retry
 *        let through is a catch-up that finished, and the lead is not told
 *        Two of a desk's files listed, the second blob answered 503, is a catch-up that did not finish.
 *        A session reopened before the since page, so a hello and a session are among the calls, still returns
 *        Through the pinned client, which holds a desk's listed file and fetches it once the list is read: a held file
 *        answered 503 after the last page, a 503 on the second page's file of a list of more than one page, and a file
 *        the channel still holds at idle with every call answered 200, are each not a catch-up; CONTROLS: a since page
 *        answered 503 with no good page after it, and a file fetched on its own page and answered 503, are not; an
 *        ordinary whole catch-up is
 *   rs2l the shell's own landDue, driven by the window's focus, lands an answer a removed desk stored while trusted;
 *        the removal record is what makes that answer due
 *   rs911h the member-remove reply carries the catch-up sentence when that catch-up did not run
 *   rs911p offline, Remove of a person on two computers keeps both removals waiting, not only the pressed desk's
 *   rs911s in step, a Remove whose write meets another computer's move to the same key number is a removal that waits, never an error
 *   rsro8 a person on two computers removed offline: both wait, both shown waiting, and both come off once online; rsro8c, the
 *        same press online
 *   rsro11 a change of the team made on two computers at once is kept from both, whichever file stands
 *   rsro12 End team on a computer that has not read what the leader's other one added is refused, offline and once in step
 *   rsro13 a team ended on one computer is said so on the other, where End goes through whatever its copy holds
 *   rstk1 to rstk3 a team's key and people sent to the licence service: after a change the relay holds, owed over a restart, past a later one held
 *   rsro14 a key this computer made and the relay never took is set aside though the team has gone past its number;
 *   rsro10 several people removed at once while this computer is offline wait together and come off together, under one new key;
 *        rsro10l, the team changed on the lead's other computer meanwhile: one who left is let go of, one admitted again stays
 *   rsro18 a removal of someone with no computer waits, and is said to wait, where the leader's record is not written or the relay does not take it; it is made by itself
 *        at the next sync, and the leader's other computer then holds the record and lists the person no more
 *   rsro19 where a computer on the team has no known person, the list and the removal's answer name it, and the answer names only who was taken off
 *   rsro17 an erased person's computers, taken off by the licence check with nobody pressing, are marked done by the removal's own answer and the leader is told once how many
 *   rsro16 someone on the team with no computer on it is listed and removed by their pseudonym, alone or beside a computer, and does not come back
 *   rsro15 a removal from a team with no catalog, online and later by itself, is any other team's, and End follows once nobody is left
 *   rsrt1 the licence service is told of every removal: of a desk off the file already, of one Studio stopped in before its note, and never twice
 *   rsro9 an edition sent under the computer's own key, set aside after a fork, goes again under the key that stands; rsro9f,
 *        its first reseal refused, ends the same, and a later removal on that team goes through
 *   rs4w a withdrawal the relay refuses once, after an epoch move that drops a desk, is sent again at the next sync,
 *        and that desk's hello is then refused removed
 *   rs2b the relay's space, refused once on the first signed request, is made at the next sync
 *   rsring a ring with a key written at the mirror's root rides inside the next signed team file to a desk, and a key
 *        then taken out is out of the next one
 *   rsA4door board 980, A4, the relay team's standing door: posted at the licence reference by the lead's signed call while it is
 *        signed in, once, closed by an empty list once it is not, and never for a Studio that never signed in
 *   rsA4 end to end over the lab's relay: a certified desk of a person the lead admitted knocks with no invitation, its request
 *        reaches Studio's mirror (the lead's box handed to the channel), the watch lets it in with nobody acting, the answer joined
 *        reaches it at its door id, its key is enrolled and it reads the team's key; a stranger's certified desk is not let in and
 *        its request is dropped at the relay; a removed person's new desk is not let in until the lead admits that person again
 *   rsA4shell the same through the shell: not signed in, no door; signed in, its sync opens the door, its watch lets in and
 *        answers an admitted person's certified desk and drops a stranger's request
 *   rs926a the lead's choice of the relay, where a team is first made (board 926): one handler in the shell, driven without a
 *        window over the real thread verbs, keeps the team and its key, keeps the mirror through keepRelay with the built-in
 *        address, has the signed team file written there with the relay as its channel, points the project's publish place at
 *        the mirror, and answers with no path, address or relay team id
 *   rs926b a second press makes a second team and the catalog is on both; a throw part way leaves nothing behind (no team, key
 *        or mirror, the project's place as it was)
 *   rs926c a desk of the team the handler made reads its team file and an edition the project published into its own place,
 *        through the lab relay, whose space the runner makes as for any kept relay team
 *   rs926e a Studio with no signing key, asked for the relay, is refused in the gate's sentence and makes nothing: a grant names
 *        a key, so the relay no longer makes the key (board 935, G3; the leg was the first team making it)
 *   rs962s6g board 962 stage 6, U1: a desk on a relay team of two catalogs follows A only once B is taken off (its team file, its
 *        mirror's files, the head), and once A is taken off too the runner deletes the head and the desk holds none
 *   rs962t5 RETIRED 2026-11-26 as a choice: was "the relay's first-team cover offers a team this Studio leads as a third place;
 *        chosen, ... the press asks studio:team-choose". A team is now made on its own and a catalog is put on a team from the
 *        catalog's own page (team-on-its-own ton14), so the cover offers no place: now "the Make a team cover offers no choice of
 *        place, no existing team and no studio:team-choose press, and names no relay team id or address"; since Make a team asks
 *        nothing, the team bubble for it only says a refusal, so it carries no press of its own either
 *   rs926d the page: the Make a team cover names the relay; an
 *        existing team's cover asks nothing; no screen shows the mirror's path, the address or the relay team id
 *   rs926f a press whose thread reply is lost after its writes landed (the team file written, the project's place pointed at it)
 *        is taken back whole, with no team, key, mirror or file left and the project's place and mark as they were, so the
 *        lead's next press makes one team whose key, file and place agree (the test architect's edit E1)
 *   rs926g the same where the store's own write fails after the thread's writes landed
 *   rs926h where the thread cannot be asked to take the writes back, nothing is forgotten: the team, its key, its mirror, its
 *        file and the project's place stay together, and a next press is refused as the project has a team
 *   rs926i (RETIRED 2026-11-26 with studio:team-relay) a project that sealed before (the seal mark alone) is refused in the handler's frame, with nothing written: the teams
 *        file and its keys, the signing key, the relay folder, the share and the project byte for byte as they were (E2)
 *   rs926j (RETIRED 2026-11-26 with studio:team-relay) the same for a project whose folder has a team kept for it (the kept file alone)
 *   rs926k (RETIRED 2026-11-26 with studio:team-relay) the same for a project whose folder holds this Studio's own team file (the file alone)
 *   rsr1a R1 of the test architect's first-hour triage: a project that published rev 1 and then makes a relay team through the
 *        handler has its latest edition and the ring in the mirror before the first sync, sealed as the team's are (carried from the
 *        archive, not published again); a desk admitted at the door holds rev 1, its edition and the ring, at its first catch-up
 *   rsr1b the control: a project that never published moves as before, and the admitted desk gets no catalog and no error
 *   rsr1c an edition signed by another key, or by none, is not carried, and the move is made as before
 *   rsr1d (RETIRED 2026-11-26 with studio:team-relay) a press that fails after the edition was carried is taken back whole, the sealed edition and the ring with it
 *   rsr1e (RETIRED 2026-11-26 with the project half of undoRelayTeam) an undo after the draft id changed takes back the edition carry wrote, named from the archived
 *        catalog id, and a file already in the mirror is left as it was
 *   rsr1f an edition whose signature names the lead key and does not verify is not carried, and the move is made as before
 *   rsce1 board 962 stage 5, section 4: carryEdition into a team's place holding another catalog's file of the same name (sealed
 *        for the team, in the clear, or sealed for a team not held here) is refused in its own frame and writes nothing
 *   rsce2 the control: carryEdition over an older edition of the same catalog, sealed for the team, still writes the latest
 *   rsce3 (RETIRED 2026-11-26 with the carry in startRelayTeam) the same through startRelayTeam: another catalog sealed for the team being made stays byte for byte, the undo included
 *   r2pub the test architect's R2, through the shell's own studio:publish: a lead with a relay team publishes, and the moment the
 *        publish returns, before the watch, a focus or any timer, the relay holds the edition's head and the team file's ring, so a
 *        desk of the team that opens its channel then reads both
 *   rs935a the root a grant traces to is the vendor's (the pinned ROOT_PUB is Studio's embedded key) and the engine's shared vector
 *        holds through Studio's door: both grants under the vector's root, neither under the vendor's, at their end or for another lead
 *   rs935b Studio's create over the vector carries its grant and the lead's signature over the create-2 bytes, the vector's own
 *   rs935c a lead with no grant, an ended one, one for another key, one the root did not sign or a file that is no grant sends no
 *        create and makes no team; a good grant placed afterwards makes it at the next sync
 *   rs935d the same five, through the shell's own handler (studio:team-relay): refused in the licence sentence, nothing written
 *   rs935e a good grant makes the team through the handler and the shell's sync: one create carrying the grant, and the relay keeps
 *        its end and its paid, a paid licence's and a trial's
 *   rs935f the Make a team cover says the licence sentence in English and in Polish when studio:team-new refuses, stays open and
 *        offers no other place
 *   rs920 a removal that keeps the next key and then fails does not seal at that key and does not lock a sealed publish:
 *        no blob at the next epoch is on the relay, a desk's upload at the current epoch is taken, a sealed publish writes,
 *        and the removal retried completes at the next epoch with the same key (board 920)
 *   rs920b a stale pending-key mark is cleared when Studio reads its own team file: a team whose next epoch's file was
 *        written but whose pending mark was left, Studio reads its own team file, and a removed desk writing the old
 *        file back is refused as a rollback with the mark gone
 *   rsC2 a removal whose edition write in the mirror is refused after the team file landed, then one look of the watch: the
 *        edition is at key number 2 and the relay is handed it at epoch 2 (board 974, C2)
 *   rs923c5 a second removal of a re-admitted desk keeps the record of its second tenure: removed at epoch 2 with one key
 *        and files, then removed again at epoch 4 with another key and other files, removedOf gives the epoch-4 record,
 *        and a stale removal at epoch 3 changes nothing
 *   g2s1 board 935, G2 on Studio's side (the test architect's finding: nothing posted a later grant): a trial's team whose lead buys,
 *        the paid grant kept beside the key as the quiet check keeps it, is posted to the team's grant route at the next sync, and
 *        past the trial's end the relay's row holds the paid end, the team works, the lead's session is answered and the runner keeps
 *        the relay's word that it works
 *   g2s2 a paid team kept renewed by the quiet check (a new grant every 25 days) never turns read-only: at days 25, 50, 75 and 100,
 *        past the first grant's read-only time, it works and the lead's session is answered
 *   g2s3 a held grant later than the relay was last told is posted at the next sync, its body the grant alone, and the answer's lapse
 *        taken as where the team stands (no session or since answered meanwhile); nothing posted again while nothing is owed; a told
 *        lapse ending earlier than the held grant is owed again; a team with no record of its last grant is posted once
 *   g2s4 a post the relay refuses (bad-grant, its clock past the grant's end) changes nothing: the relay's row byte for byte, the kept
 *        grant and no lapse from it; the refusal is said where the relay's refusals are said, and the next sync posts it again
 *   rs974lt board 974, a lapsed trial's removal end to end: Studio's removeMember on a trial's team past its end, and Studio's sync
 *        takes the desk's key off at the relay while the team stays lapsed; renewed, the moved team file lands, the removed desk's hello
 *        is answered removed and the desk that stayed is answered a session
 *   g2s8 the relay's word on a session and on since's etiuda-lapse header is kept with no grant posted: a paid team past its
 *        read-only time is kept read-only with the relay's own instants
 *   g2s5 C1 on G2, Studio's side (the design note's section 9, a notice at each step): through the shell's own handlers
 *        (studio:relay-lapse, studio:relay-lapse-seen), working past the grant's end, read-only, a trial's lapse and the sweep are
 *        each handed over with the step's days and the projects' names, still due when fetched again, and once the lead dismissed
 *        it not again, nor after the next sync; the shell tells
 *        the page one is due; the Licence cover's reply and the team's Desks reply carry the step; no file of the mirror or the
 *        project is removed by any step
 *   g2s6 the page says each step with its dates, in the copywriter's words whole, in English and in Polish, on the Licence cover, on the
 *        team's Desks screen and in a notice that opens once for the steps handed over and not when none are, waiting behind another
 *        open cover; where no sweep date was told, the sentence that holds it alone is left out and nothing else changes
 *   g2s7 a team working inside its grant shows nothing new: the shell lists it nowhere, and the Licence cover and the Desks screen
 *        are byte for byte as with no word of the lapse at all, with no notice
 *   g2s9 the test architect's E1: a step counts as told only once the lead closes its notice; a step fetched behind another open
 *        cover, Studio then closed, is shown at the next launch, and closing it there tells it, so a third launch shows it no more
 *   g2s10 E2 (1): after the signing key is made again, the new key's grant is posted once, refused, said as what it is (the relay
 *        renews the team only for the key it was made with), and not posted again until the held grant names another key; the old
 *        key's backup restored, its grant is posted and taken
 *   g2s11 E2 (2): the Licence cover says, after a key made again, that the licence follows the new key and a team on the relay stays
 *        with the key it was made with, in English and in Polish
 *   g2s12 the team after the sweep (the ruling, option (b)): a paid team swept, its lead holding no grant that
 *        covers the day, is made nothing again by any sync: no create and no grant posted, the relay holds the mark alone, the record and the
 *        lapse kept as they were, both desks still told gone
 *   g2s13 the grant renewed after the sweep: the next sync makes the space again under the same relay team id and lead key, the lead's
 *        team file and latest edition are back at the relay, and the roster as it stands is enrolled
 *   g2s14 a desk on the roster with its kept key and team file reads the team again by itself: the new key's team file, the edition
 *        published after the renewal, the team told working, and what it writes reaches Studio
 *   g2s15 a desk taken off while the team was gone is not admitted after the renewal: not enrolled, no session, nothing new read
 *   g2s16 a trial's team swept and then bought is made again as a paid team renewed is, and both its desks come back
 *   g2s17 nothing on the desks or in Studio is deleted at any step of the cycle: every file under Studio's user data folder and each
 *        desk's mirror is still there, and both team keys are kept
 *   g2s18 the page says after the deletion, in the copywriter's words, in English and in Polish, that a renewal brings the team back, and the
 *        earlier steps say where a licence is renewed as she corrected it (Menu, then Settings, then Account)
 *   g2s48 hourly checks post a grant only once its end has moved twelve hours past the relay's, or where the relay's ends within twelve
 *   g2s19 the test architect's H1: a create that makes the space again, its answer lost after the relay made it, is finished at the next
 *        sync: the roster enrolled, the kept desk back
 *   g2s20 another key's create on a swept id is refused swept-other-lead; the lead's own team is not marked taken, and comes back at its next sync
 *   g2s21 the page says a taken place in her words, with the renewal on the Licence cover and the notice, without it on the Desks
 *        screen, in English and in Polish
 *   g2s22 the shell hands a taken place over as its own step: due as a notice, on the Licence cover's list, on the Desks reply
 *   g2s23 his H4: a remake answered 503 unavailable is not taken, and the team comes back at the next sync
 *   g2s24 a team marked taken is asked again at a sync Check now asks for, and comes back once its place is free
 *   g2s25 a create after the sweep answered swept-other-lead (the id kept for its own lead) is the same taken place as
 *        not-enrolled: said once in the copywriter's taken words, and nothing posted for the team again
 *   g2s26 a revoked answer: the sentence is said, the quiet check fetches a grant of the same end from another key (owesGrant
 *        would not post it), the relay accepts that grant, and the sentence is then gone from the cover
 *   g2s27 an empty grantKey, the replacement already on disk, and a revoked hello: that grant is posted
 *   g2s28 a revoked mark clears when the next hello is accepted
 *   g2s29 a revoked hello, then a grant post answered 403 for another reason: the second is said
 *   g2s30 while the fetch is in flight the cover says Studio is fetching
 *   g2sHeld a trial's grant the relay refuses over the team's running paid licence (trial-over-paid) is kept as licenceHeld and said in
 *        the sign-in's words, the relay's row unchanged; a grant the relay takes, or none owed, clears it; the Team page says it in
 *        English and in Polish only while it is held, and the shell's Team page reply carries the mark
 *   g2s31 an hour of empty fetches says the licence was not found, on the cover
 *   g2s32 Check now moves that sentence back to fetching, and a check that finds nothing returns it
 *   g2s33 the test architect's hold 6: a first create refused because another key holds the id is taken, said in the copywriter's
 *        first-create words, in English and in Polish, and not posted again
 *   g2s34 stands for the relay without the tombstone (before pin 9a817191): a swept id another key took is refused, said as taken
 *        in the copywriter's words, and not posted again (goes when the live Worker moves)
 *   g2s36 an empty first fetch says the fetching sentence and not REVOKED_NONE
 *   g2s37 a second fetch comes within the hour and, when it finds a grant, posts it
 *   g2s38 an hour of empty fetches ends on REVOKED_NONE
 *   g2s39 Check now on a revoked team whose fetch finds nothing ends on REVOKED_NONE at once, within the hour
 *   g2s40 after the hour the automatic fetch slows to hourly, not every five minutes for good, and Check now fetches at once
 *   g2s41 a Studio restarted after REVOKED_NONE shows REVOKED_NONE at once, not "fetching" for another hour
 *   g2s42 a second revocation starts its own hour, not the first one's, and remake clears revoked tracking
 *   g2s43 after meetRevoked posts a replacement grant, the call that met revoked is made once more in the same sync
 *   g2s44 a team is never made under a grant whose signer is on the kept revoked list, and leads to fetch
 *   g2s46 a same-end grant under another key is refused and the create probe answers 200, so the record keeps the key
 *        in force; once that key is revoked, the recovery posts the new grant and a hello is accepted
 *   g2s47 a grant of the same end issued later (a desk freed on a trial) is kept, posted once, and the relay refuses the freed
 *        desk's earlier certificate; nothing new is not posted; a record from before the issue was kept is owed once; Entra's
 *        live alone moving is kept and posted once
 *   rsk10 item 10 of the test architect's triage (STRANDS), on the lab relay: a team made on the relay by its lead's key on one
 *        computer; on a new one the lead makes a key and signs in first, and opens the project, whose relay team the relay keeps
 *        under the team key, so the create Studio posts under the new key and grant is refused; the team key, carried by the old
 *        computer's place in the person's store, is taken over the key made here, which is copied aside, and once signed in with
 *        it the grant follows and the relay accepts the team's grant post under it: the space is the lead's again. MOVED (B1b):
 *        was "the team key's backup copy is then restored over the key made here, nothing is sent for the restored key until the
 *        lead signs in again, and once signed in ..."
 *
 *   rse4k the store keeps only a later request record for a desk: an older or equal one is refused and the kept one stands
 *   h2f N1: a second computer, mirror not yet synced, first create refused, is not marked taken as another's and is not told
 *        to remake; after restore and Check now it comes back
 *   h2j a restored key meeting a place truly held by another key says TAKEN_SAID_FIRST, not FIRST_UNREAD_SAID
 *   rs932 board 932 (6): a background sync the relay refuses is said on the Desks screen for that team, in the copywriter's
 *        sentences. team-size, an upload refused bad-signature, replay-counter or epoch (out of step), and rate each show
 *        their line; the third out-of-step look in a row shows the three-in-a-row line in its place; a success between
 *        resets the count; a later success clears the line. The shell's Desks reply carries the kind the runner kept
 *   rs932c team-count on Make a team (studio:team-new; Start a new team here went 2026-11-26, its press is the same Make a
 *        team): the stand-in answers team-count to the create, the cover says the copywriter's sentence in English and in
 *        Polish, from a Team screen with no team and from one showing another lead's team, and nothing is left behind
 *   b984a, b984d, b984b, b984c, b984e, b984f RETIRED (B1b, the key screens go): board 984's restore of a handover's missing old key
 *        from its backup copy, each named with its sentence where the parts stood
 *   rsos every lab lead key the parts make is kept by the operating system (its wrap is the OS wrap), except a
 *        passphrase file a part names on purpose: a key kept wrapped so a wrong passphrase will not open it, or a key file
 *        this Studio cannot open (MOVED (B1b): was "a backup copy, a restore of one, or a key kept wrapped ...")
 *
 * PLANTS. Each part is then taken out once, in its own source line, the check run alone in a child against the planted
 * tree, which must go red, and the file put back and its sha256 compared with the one read before. A plant that leaves its
 * check green, or a file that does not come back byte for byte, is a failure. Throwaway keys and invented words only; a
 * lab folder under scratch/ is left in place. */
process.removeAllListeners("warning");
process.on("warning", () => {});

import { quietSync } from "./reg-stand-on.mjs";
import "./scrypt-once.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import * as Engine from "../src/engine.mjs";
import * as K from "../src/team-store.mjs";
import { makeKeyFile, makePair, osFile, passphraseFile, readKeyFile, unlockKey, openLeadBox, OS_WRAP, signCatalog } from "../src/sign.mjs";
import { newTeam, withName, withChannel, withDesk, withoutDesk, writeTeam, heldTeam, newEpoch, readTeam, teamPath, withRecovery, recoveryOf, withCatalog } from "../src/team.mjs";
import { readStats } from "../src/stats.mjs";
import { relayWorld, makeVault, keyPair, boxPair, agreeWith, deskProgram, settle, until, labDir, put, read, hex, sha, wait,
  placeGrant, GRANT_ROOTS, GRANT_ROOT_PUB, grantKit, deskCert, deskSeat, LAB_LICENCE } from "./relay-lab.mjs";
import { dropPlantsTree } from "./plants-tree.mjs";
import { processStart as lockProcessStart } from "../tools/machine-lock.mjs";
import { seatEnv, keyConfirmed, keyByShell, seatState, seatKeyGone } from "./seated.mjs";
import { publishAt, onTeamRecord, oneTeam, setFolder } from "./plain-publish.mjs";
import { pageLine, markHolder } from "./plant-copy.mjs";
import { cacheMark, dropSince, dropEntry } from "./cache-drop.mjs";
import { ON_RELAY, EMPTY_RING, relayTeamAt } from "./relay-team.mjs";
import { asSent } from "./stats-answer.mjs";
import { dayWords } from "./date-words.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/relay-studio.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SELF = fileURLToPath(import.meta.url);
/* One part, or several separated by commas. Empty runs every part. */
const ONLY = new Set(String(process.env.RELAY_STUDIO_ONLY || process.argv.slice(2).filter((a) => !a.startsWith("-")).join(",") || "").split(",").map((s) => s.trim()).filter(Boolean));
const PLANT_ONLY = process.env.RELAY_STUDIO_PLANT || "";
/* Plant lifts inside a leg skipped under ETIUDA_PLANTS=off, counted with the plant table's at the end. */
let liftsSkipped = 0;
const PASS = "harbour-lamp-passphrase";
const RING = { format: 1, kind: "etiuda-ring", keys: [] };
const nodeRequire = createRequire(import.meta.url);
/* The modules this step adds, asked for one by one, so a tree without them says so leg by leg rather than not at all. */
const asked = async (p) => { try { return await import(p); } catch (e) { return { missing: String(e && e.message || e) }; } };
const Relay = await asked("../src/relay.mjs");
const { deskSnapshot, removedHeld } = await asked("../src/removed.mjs");

/* What this process still has going: a relay runner a leg built, a channel (the shell's or a desk's) and a timer the shell
   or the channel armed. After each leg the harness reads it. Anything still going fails that leg by name, and is stopped
   here so the next leg starts with none of it. */
const liveRunners = [], liveChannels = [], liveTimers = [], shellStops = [], shellRestores = [];
let legName = "", runnerCount = 0, timerDepth = 0;
let realSetTimeout = global.setTimeout, realSetInterval = global.setInterval;
let realClearTimeout = global.clearTimeout, realClearInterval = global.clearInterval;
function untrackTimer(handle) {
  const i = liveTimers.findIndex((t) => t.handle === handle);
  if (i >= 0) liveTimers.splice(i, 1);
}
function ownTimer() {
  /* The channel's own poll is the channel record below, and its stack can name the shell that asked for the sync. Here,
     only a timer the shell armed itself (the five minute watch, the licence checks), which quit has to clear or it starts
     the runner again. */
  const stack = String(new Error().stack || "");
  if (/[/\\]channel\.cjs/.test(stack)) return false;
  return /shell[/\\]main\.js/.test(stack);
}
function armTimerTrack() {
  if (timerDepth === 0) {
    realSetTimeout = global.setTimeout; realSetInterval = global.setInterval;
    realClearTimeout = global.clearTimeout; realClearInterval = global.clearInterval;
    global.setTimeout = function (fn, ms, ...a) {
      const own = ownTimer();
      let handle;
      const wrapped = (...args) => { untrackTimer(handle); return fn(...args); };
      handle = realSetTimeout(wrapped, ms, ...a);
      if (own) liveTimers.push({ label: "timeout " + ms, handle });
      return handle;
    };
    global.setInterval = function (fn, ms, ...a) {
      const own = ownTimer();
      const handle = realSetInterval(fn, ms, ...a);
      if (own) liveTimers.push({ label: "interval " + ms, handle });
      return handle;
    };
    global.clearTimeout = function (handle) { untrackTimer(handle); return realClearTimeout(handle); };
    global.clearInterval = function (handle) { untrackTimer(handle); return realClearInterval(handle); };
  }
  timerDepth++;
}
function disarmTimerTrack() {
  if (timerDepth === 0) return;
  timerDepth--;
  if (timerDepth === 0) {
    global.setTimeout = realSetTimeout; global.setInterval = realSetInterval;
    global.clearTimeout = realClearTimeout; global.clearInterval = realClearInterval;
  }
}
function trackRunner(opts) {
  const runner = Relay.relayRunner(opts);
  runnerCount++;
  const rec = { label: "relay runner " + runnerCount, stopped: false };
  const stop = runner.stop.bind(runner);
  rec.stop = stop;
  runner.stop = (...a) => { rec.stopped = true; return stop(...a); };
  liveRunners.push(rec);
  return runner;
}
const channelApi = Engine.relayRules().channel;
const createChannel = channelApi.createChannel;
channelApi.createChannel = function (opts) {
  const ch = createChannel.apply(this, arguments);
  let team = "", rt = opts && typeof opts.rt === "string" ? opts.rt : "";
  try {
    const pin = opts && typeof opts.pin === "function" ? opts.pin() : null;
    if (pin && pin.teamId) team = String(pin.teamId);
    if (!rt && pin && pin.rt) rt = String(pin.rt);
  } catch { /* the pin is not readable at the moment the channel is made */ }
  const rec = { label: "channel" + (team ? " " + team : "") + (rt ? " " + rt : ""), running: false };
  const start = ch.start.bind(ch), stop = ch.stop.bind(ch);
  rec.stop = stop;
  ch.start = (...a) => { const r = start(...a); rec.running = true; return r; };
  ch.stop = (...a) => { rec.running = false; return stop(...a); };
  liveChannels.push(rec);
  return ch;
};
function leftovers() {
  const out = [];
  for (const r of liveRunners) if (!r.stopped) out.push(r.label);
  for (const c of liveChannels) if (c.running) out.push(c.label);
  for (const t of liveTimers) out.push(t.label);
  return out;
}
async function releaseLeftovers() {
  for (const r of liveRunners) {
    if (r.stopped) continue;
    r.stopped = true;
    try { await r.stop(); } catch { /* the runner is already down */ }
  }
  for (const c of liveChannels) {
    if (!c.running) continue;
    c.running = false;
    try { await c.stop(); } catch { /* the channel is already down */ }
  }
  for (const t of liveTimers.splice(0, liveTimers.length)) {
    try { realClearInterval(t.handle); } catch { /* already gone */ }
    try { realClearTimeout(t.handle); } catch { /* already gone */ }
  }
  while (shellRestores.length) {
    const fn = shellRestores.pop();
    try { fn(); } catch { /* already restored */ }
  }
}

/* THE RELAY MAKES A TEAM ONLY UNDER A GRANT (board 935, slice G3). Every leg that makes a team on the relay places one for its lead
   first, through this: the lab's invented root signs it over the lead's public half and it sits beside the key file, where Studio
   reads relay-grant.json. A runner a leg builds is told the lab's root (GRANT_ROOTS) and a shell it loads STUDIO_RELAY_ROOT. */
const granted = (keyAt, pub, now, o) => placeGrant(keyAt, pub, now, o);

let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line); }
}

/* A Studio leading one team on the relay: its key file, teams file, vault, team key at epoch 1, the team file written into
   the mirror with the relay channel, and its runner over the lab's relay. `o.roster` desks are on the roster, each with a
   wrap of the key where `o.wraps`. */
async function studioLead(world, lab, o) {
  const x = o || {};
  const ud = path.join(lab, "studio-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "studio-key.json");
  const lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  /* `o.noGrant` leaves the lead without one, and `o.grantOpts` (the kit's grantFor options) makes it as a leg wants it. */
  const grant = x.noGrant ? null : granted(keyAt, lead.public, undefined, x.grantOpts);
  const teamsFile = K.teamsFile(ud), vault = makeVault();
  const rt = Relay.relayId(), teamId = "t-" + hex(8), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(teamsFile, vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(teamsFile, teamId, rt, Relay.RELAY_URL);
  let team = newTeam({ id: teamId, catalogs: ["harbour-lamps"], lead: { keyId: lead.keyId, public: lead.public }, sealed: true, exportsSealed: true });
  for (const d of x.roster || []) {
    team = withDesk(team, { id: d.keyId, key: d.pub, box: d.box.pub });
    if (x.wraps) team.roster.find((e) => e.desk.id === d.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, d.box.pub, teamId, 1, d.keyId);
  }
  team = withChannel(team, { kind: "relay", rt, url: Relay.RELAY_URL }, RING);
  fs.mkdirSync(mirror, { recursive: true });
  const written = (await writeTeam(mirror, team, { key: keyAt, passphrase: labSecret(keyAt) })).team;
  const t = world.transport("studio");
  let now = null;
  /* `o.runner` adds what a leg's runner must be handed (a fetch of a new grant, the revoked keys). It does not replace the transport. */
  const runner = trackRunner(Object.assign({ roots: GRANT_ROOTS, teamsFile, vault, keyFile: keyAt, secret: () => labSecret(keyAt), request: t.request, connect: t.connect,
    watch: false, pollMs: 1e9, clock: () => (now == null ? Date.now() : now), say: (l) => { if (typeof x.say === "function") x.say(l); } }, x.runner || {}));
  return { ud, keyAt, lead, grant, teamsFile, vault, rt, teamId, teamKey, mirror, t, runner, team: written,
    setClock: (v) => { now = v; }, chan: () => runner.channel(teamId) };
}
const pinOf = (s) => ({ teamId: s.teamId, rt: s.rt, lead: { keyId: s.lead.keyId, public: s.lead.public } });
/* A desk of the team: its keys, its box, its key by epoch, and its onTeam taking the key from its own wrap, as heedTeam does. */
function deskOf(world, lab, s, name, who, held, more) {
  return deskProgram(world, lab, name, who, { channel: Object.assign({ rt: s.rt, url: Relay.RELAY_URL, pin: () => pinOf(s),
    keyFor: (e) => held.get(e) || null, sealEpoch: () => (held.size ? Math.max(...held.keys()) : null), agree: agreeWith(who.box),
    onTeam: () => {
      let doc = null;
      try { doc = JSON.parse(read(path.join(lab, name), world.C.TEAM_NAME)); } catch { return; }
      const mine = (doc.roster || []).find((e) => e && e.desk && e.desk.id === who.keyId);
      const key = mine ? Engine.hpkeRules().unwrapTeamKey(who.box.priv, mine.wrap, s.teamId, doc.epoch, who.keyId) : null;
      if (key) held.set(doc.epoch, key);
    } }, more || {}) });
}
const deskKeys = () => Object.assign(keyPair(true), { box: boxPair() });
const ED_SPKI = Buffer.from("302a300506032b6570032100", "hex");
/* An answer under the team key as a desk writes it since board 962's stage 0b: signed by the desk over the ask and the team. */
function signedAnswer(D, askId, teamId, sha, catalog) {
  const doc = { format: 1, kind: "etiuda-catalog-answer", ask: String(askId), team: String(teamId), sha256: sha, catalog,
    sig: { alg: "Ed25519", keyId: D.keyId } };
  doc.sig.value = crypto.sign(null, Engine.answerLeadRules().answerLeadSignedBytes(doc), D.privateKey).toString("hex");
  return doc;
}
/* The invites posts a transport recorded, each body parsed. The wrap's own open, from the plan's bytes, not from Studio's. */
function invitePosts(t) {
  const out = [];
  for (const s of t.sent) {
    if (s.indexOf("POST ") !== 0 || s.indexOf("/invites") < 0) continue;
    const at = s.lastIndexOf("\n{");
    if (at < 0) continue;
    try { out.push(JSON.parse(s.slice(at + 1))); } catch { out.push(null); }
  }
  return out;
}
function leadVerifies(pubHex, bytes, sigHex) {
  try {
    const key = crypto.createPublicKey({ key: Buffer.concat([ED_SPKI, Buffer.from(String(pubHex), "hex")]), format: "der", type: "spki" });
    return crypto.verify(null, bytes, key, Buffer.from(String(sigHex), "hex"));
  } catch { return false; }
}
function wrapAdOf(rt, teamId, invitationId, epoch) {
  return Buffer.from("etiuda-invite-wrap\n" + rt + "\n" + teamId + "\n" + invitationId + "\n" + epoch + "\n", "utf8");
}
function wrapKeyOf(secret) {
  if (typeof secret !== "string" || !/^[0-9a-f]{32}$/.test(secret)) return null;
  return Buffer.from(crypto.hkdfSync("sha256", Buffer.from(secret, "hex"), Buffer.alloc(0), Buffer.from("etiuda-invite-wrap", "utf8"), 32));
}
function openSpec(secret, rt, teamId, invitationId, wrap) {
  if (!wrap || typeof wrap !== "object" || !Number.isSafeInteger(wrap.epoch)) return null;
  const key = wrapKeyOf(secret);
  if (!key || typeof wrap.ct !== "string" || !/^[0-9a-f]+$/.test(wrap.ct) || wrap.ct.length % 2 !== 0) return null;
  const raw = Buffer.from(wrap.ct, "hex");
  if (raw.length < 28) return null;
  try {
    const d = crypto.createDecipheriv("aes-256-gcm", key, raw.subarray(0, 12));
    d.setAAD(wrapAdOf(rt, teamId, invitationId, wrap.epoch));
    d.setAuthTag(raw.subarray(raw.length - 16));
    const parsed = JSON.parse(Buffer.concat([d.update(raw.subarray(12, raw.length - 16)), d.final()]).toString("utf8"));
    if (!parsed || parsed.epoch !== wrap.epoch || typeof parsed.key !== "string") return null;
    return { epoch: parsed.epoch, key: parsed.key };
  } catch { return null; }
}
function sealSpec(secret, rt, teamId, invitationId, epoch, teamKey) {
  const key = wrapKeyOf(secret);
  const plain = Buffer.from(JSON.stringify({ epoch, key: Buffer.from(teamKey).toString("hex") }), "utf8");
  const nonce = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key, nonce);
  c.setAAD(wrapAdOf(rt, teamId, invitationId, epoch));
  return { epoch, ct: Buffer.concat([nonce, c.update(plain), c.final(), c.getAuthTag()]).toString("hex") };
}
const said = (lines, reason, B) => lines.filter((l) => l.indexOf(B.REASONS[reason]) >= 0).length;

/* ---- the legs -------------------------------------------------------------------------------------------------------- */
const LEGS = {};

LEGS.rs1 = async () => {
  const lab = labDir("relay-rs1"), ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const file = K.teamsFile(ud), rt = Relay.relayId(), team = "t-" + hex(8);
  const at = K.keepRelay(file, team, rt, Relay.RELAY_URL);
  const watched = K.watchedTeams(file).find((w) => w.team === team);
  const listed = K.relayTeams(file).find((w) => w.team === team);
  const kept = K.keptTeam(file, team);
  const want = path.join(ud, "relay", rt);
  check(at === want && !!watched && watched.folder === want && !!listed && listed.folder === want && kept.relay && kept.relay.rt === rt
    && kept.folder === want,
    "rs1 a team on the relay keeps its folder at the mirror beside the team, <user data>/relay/<relay team id>/, where the watch and every"
    + " led-team read find it: folder " + (kept.folder === want ? "the mirror" : kept.folder) + ", watched " + (watched ? watched.folder === want : "no"));
};

LEGS.rs2 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2");
  const s = await studioLead(world, lab);
  await s.runner.sync(); await s.runner.idle();
  const kept = world.store(s.rt) && world.store(s.rt).get("team");
  const other = keyPair(false, "studio-0123456789abcdef");
  const t = world.R.clock.now;
  /* Under a grant of its own, valid for that other key, so the refusal is the space's being taken and not a missing grant. */
  const forged = await world.admin("POST", "/relay/v1/teams", grantKit.createBody(s.rt, { keyId: other.keyId, pub: other.pub }, t,
    (bytes) => crypto.sign(null, bytes, other.privateKey).toString("hex")));
  const rec = K.relayTeams(s.teamsFile)[0];
  const ch = s.chan();
  check(!!kept && kept.lead.pub === s.lead.public && kept.lead.keyId === s.lead.keyId && rec.created === true && forged.status !== 200
    && !!ch && ch.online(),
    "rs2 the relay's space is made by the lead's signed request, Studio's channel opens its session by the lead's key, and the same space"
    + " asked for under another key is refused: space " + (kept ? "made under the lead's key" : "missing") + ", another key "
    + forged.status + " " + (forged.json && forged.json.error) + ", session " + (ch && ch.online() ? "open" : "none"));
  await s.runner.stop();
};

LEGS.rs3 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs3");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await s.runner.sync(); await s.runner.idle();
  const EDITION = "{\"kind\":\"etiuda-sealed\",\"note\":\"Harbour lamps, edition one, a sealed text\"}\n";
  put(s.mirror, "harbour-lamps.ec", EDITION);
  await s.runner.sync(); await s.runner.idle();
  const held = new Map([[1, s.teamKey]]);
  const desk = deskOf(world, lab, s, "desk", D, held);
  desk.ch.start();
  await settle(desk.ch);
  const inbound = read(desk.mirror, "harbour-lamps.ec") === EDITION && read(desk.mirror, world.C.TEAM_NAME) === read(s.mirror, world.C.TEAM_NAME);
  /* The desk's own file back to Studio, live; then offline: Studio's next edition waits, and arrives once it answers. */
  put(desk.mirror, "desks/" + D.keyId + "/in-use.ec", "{\"inUse\":\"harbour-lamps one\"}\n");
  await settle(desk.ch);
  await s.runner.sync(); await s.runner.idle();
  const back = read(s.mirror, "desks/" + D.keyId + "/in-use.ec") === "{\"inUse\":\"harbour-lamps one\"}\n";
  desk.t.down = true;
  put(s.mirror, "harbour-lamps.ec", EDITION.replace("one", "two"));
  await s.runner.sync(); await s.runner.idle();
  await settle(desk.ch);
  const whileDown = read(desk.mirror, "harbour-lamps.ec") === EDITION;
  desk.t.down = false;
  await settle(desk.ch);
  const caught = read(desk.mirror, "harbour-lamps.ec") === EDITION.replace("one", "two");
  /* A restart: the floors are read back from the record beside the mirror, and an older copy of the desk's file replayed
     by the relay is refused. */
  const deskBlobs = world.blobsBy(s.rt, D.keyId).filter((b) => !b.del);
  const stash = world.recordOf(s.rt, deskBlobs[0].id);
  put(desk.mirror, "desks/" + D.keyId + "/in-use.ec", "{\"inUse\":\"harbour-lamps two\"}\n");
  await settle(desk.ch);
  await s.runner.sync(); await s.runner.idle();
  await s.runner.stop();
  const lines = [];
  const again2 = trackRunner({ roots: GRANT_ROOTS, teamsFile: s.teamsFile, vault: s.vault, keyFile: s.keyAt, secret: () => labSecret(s.keyAt), request: s.t.request,
    connect: s.t.connect, watch: false, pollMs: 1e9, say: (l) => lines.push(l) });
  await again2.sync();
  const seqAfter = again2.channel(s.teamId).program.state().seq;
  await again2.idle();
  world.store(s.rt).del("tomb:" + stash.rec.id);
  world.inject(s.rt, Object.assign({}, stash.rec), stash.ct);
  await again2.sync(); await again2.idle();
  const kept = read(s.mirror, "desks/" + D.keyId + "/in-use.ec") === "{\"inUse\":\"harbour-lamps two\"}\n";
  check(inbound && back && whileDown && caught && seqAfter > 0 && kept && said(lines, "replay-counter", world.B) >= 1,
    "rs3 the channel runs in Studio both ways: Studio's team file and edition reach the desk's mirror whole " + inbound + ", the desk's file"
    + " reaches Studio's " + back + ", an edition published while the desk is offline waits " + whileDown + " and arrives after " + caught
    + "; after a restart the record beside the mirror holds its place (seq " + seqAfter + ") and an older file replayed is refused"
    + " (replay-counter said " + said(lines, "replay-counter", world.B) + ", newer kept " + kept + ")");
  await again2.stop(); await desk.ch.stop();
};

LEGS.rs4 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs4");
  const D = deskKeys(), G = deskKeys();
  const s = await studioLead(world, lab, { roster: [D, G], wraps: true });
  await s.runner.sync(); await s.runner.idle();
  const both = !!world.store(s.rt).get("dev:" + D.keyId) && !!world.store(s.rt).get("dev:" + G.keyId);
  const gone = deskOf(world, lab, s, "gone", G, new Map([[1, s.teamKey]]));
  gone.ch.start(); await settle(gone.ch);
  const before = gone.ch.online();
  /* G taken off: a roster without it, written by the lead. */
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: G.keyId, secret: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, next.teamKey);
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  await s.runner.sync(); await s.runner.idle();
  const withdrawn = !!world.store(s.rt).get("gone:" + G.keyId) && !world.store(s.rt).get("dev:" + G.keyId) && !!world.store(s.rt).get("dev:" + D.keyId);
  const t = world.transport("gone-hello");
  const ch = JSON.parse((await t.request("POST", Relay.RELAY_URL + "/t/" + s.rt + "/hello", {}, Buffer.from("{}"))).bytes.toString()).challenge;
  const ses = await t.request("POST", Relay.RELAY_URL + "/t/" + s.rt + "/session", { "content-type": "application/json" },
    Buffer.from(JSON.stringify({ challenge: ch, key: G.keyId, pub: G.pub, sig: crypto.sign(null, world.C.helloBytes(s.rt, ch, G.keyId), G.privateKey).toString("hex") })));
  const refusedNow = JSON.parse(ses.bytes.toString()).error;
  check(both && before && withdrawn && refusedNow === "removed",
    "rs4 the roster's desks are enrolled with the relay by the lead's signed list, and a desk taken off is withdrawn by being left out of the"
    + " next: enrolled " + both + ", its session before " + before + ", withdrawn " + withdrawn + ", its hello now " + refusedNow);
  await s.runner.stop(); await gone.ch.stop();
};

LEGS.rs5 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs5");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  const first = "2026-10-18", next = "2026-10-18a", older = "2026-10-17";
  /* Two files of the one led catalog, the older rev in the file that sorts first. The head names the greatest rev. Each signed by the
     lead's key, as a publish signs it: since review 9 the head names no edition that key did not sign (rsm9a). */
  const open = unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt));
  const lead = async (doc) => JSON.stringify(await signCatalog(doc, { privateKey: open.privateKey, keyId: open.keyId })) + "\n";
  put(s.mirror, "a-harbour.ec", await lead({ id: "harbour-lamps", rev: 1, date: older }));
  put(s.mirror, "harbour-lamps.ec", await lead({ id: "harbour-lamps", rev: 2, date: first }));
  const t0 = Date.now();
  s.setClock(t0);
  await s.runner.sync(); await s.runner.idle();
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  let head = null;
  try { head = JSON.parse(read(desk.mirror, Relay.HEAD_NAME)); } catch { head = null; }
  const news = desk.prog.headNews(t0 + 60000);
  const entry = head && Array.isArray(head.editions) ? head.editions[0] : null;
  s.setClock(t0 + 60000);
  await s.runner.sync();
  let same = false;
  try { same = JSON.parse(read(s.mirror, Relay.HEAD_NAME)).t === t0; } catch { same = false; }
  put(s.mirror, "harbour-lamps.ec", await lead({ id: "harbour-lamps", rev: 3, date: next }));
  s.setClock(t0 + 61000);
  await s.runner.sync(); await s.runner.idle();
  await settle(desk.ch);
  let movedHead = null, movedNews = null;
  try { movedHead = JSON.parse(read(s.mirror, Relay.HEAD_NAME)); } catch { movedHead = null; }
  try { movedNews = desk.prog.headNews(t0 + 61000); } catch { movedNews = null; }
  s.setClock(t0 + 61000 + Relay.HEAD_MS);
  await s.runner.sync();
  let aged = false;
  try { aged = JSON.parse(read(s.mirror, Relay.HEAD_NAME)).t === t0 + 61000 + Relay.HEAD_MS; } catch { aged = false; }
  const shaped = !!head && head.v === 1 && head.team === s.teamId && head.t === t0 && head.epoch === 1 && head.rev === s.team.rev
    && !!entry && entry.catalog === "harbour-lamps" && entry.rev === 2 && entry.edition === first && entry.published === first
    && !!news && news.shown === true && news.blocked === false && news.edition === first && news.published === first
    && news.time === t0 && news.ageMs === 60000 && news.rev === s.team.rev && news.epoch === 1;
  const moved = !!movedHead && movedHead.t === t0 + 61000 && !!movedNews && movedNews.shown === true && movedNews.blocked === false
    && movedNews.edition === next && movedNews.published === next;
  check(shaped && same && moved && aged,
    "rs5 the head is the shape the desk accepts and reaches it, which shows the newest edition and its time and blocks nothing (shown "
    + (news ? news.shown : false) + ", blocked " + (news ? news.blocked : null) + ", edition " + (news ? news.edition : "none")
    + ", published " + (news ? news.published : "none") + ", age " + (news ? news.ageMs : null) + " ms); it is not rewritten within five minutes "
    + same + ", is when an edition moves " + moved + ", and is after five minutes " + aged);
  await s.runner.stop(); await desk.ch.stop();
};

LEGS.rs7 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs7");
  const D1 = deskKeys(), D2 = deskKeys();
  const s = await studioLead(world, lab, { roster: [D1, D2], wraps: true });
  await s.runner.sync(); await s.runner.idle();
  const h1 = new Map([[1, s.teamKey]]), h2 = new Map([[1, s.teamKey]]);
  const d1 = deskOf(world, lab, s, "d1", D1, h1), d2 = deskOf(world, lab, s, "d2", D2, h2);
  d1.ch.start(); d2.ch.start();
  await settle(d1.ch, d2.ch);
  /* d1 offline through the move; the lead takes d2 off with a new key, as Studio's removal does. */
  d1.t.down = true;
  await d1.ch.stop();
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: D2.keyId, secret: labSecret(s.keyAt) });
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, next.teamKey);
  put(s.mirror, "after-move.ec", "{\"kind\":\"etiuda-sealed\",\"note\":\"written after the move\"}\n");
  await s.runner.sync(); await s.runner.idle();
  await s.runner.sync(); await s.runner.idle();
  d1.t.down = false;
  const back = deskOf(world, lab, s, "d1", D1, h1);
  back.ch.start(); await settle(back.ch);
  let doc = null;
  try { doc = JSON.parse(read(back.mirror, world.C.TEAM_NAME)); } catch { doc = null; }
  const box = Relay.leadOpened(s.keyAt, labSecret(s.keyAt)).box;
  const leadBox = doc && doc.lead && doc.lead.box;
  await settle(d2.ch);
  check(!!doc && doc.epoch === 2 && h1.has(2) && h1.get(2).equals(next.teamKey) && read(back.mirror, "after-move.ec") !== null
    && back.prog.state().pending.length === 0 && leadBox === box.public && !h2.has(2) && read(d2.mirror, "after-move.ec") === null,
    "rs7 F1 through Studio's own agreement: a desk offline through the lead's move reaches the new team file and key with no step"
    + " (epoch " + (doc && doc.epoch) + ", key " + (h1.has(2) ? "held" : "absent") + ", the file after the move "
    + (read(back.mirror, "after-move.ec") !== null ? "loaded" : "missing") + ", pending " + back.prog.state().pending.length
    + "), agreeing by the box the team file names as lead.box " + (leadBox === box.public) + "; the desk taken off holds no new key "
    + !h2.has(2));
  await s.runner.stop(); await back.ch.stop(); await d2.ch.stop();
};

LEGS.rs8 = async () => {
  const lab = labDir("relay-rs8"), folder = path.join(lab, "mirror");
  const id = "k-" + hex(8), key = hex(32), rel = "desks/" + id + "/stats.estat", rel2 = "desks/" + id + "/branch.ec";
  put(folder, rel, "{\"before\":1}\n");
  const at = Date.now();
  const files = deskSnapshot(folder, id);
  const removed = { [id]: { key, at, epoch: 2, files } };
  const kept1 = removedHeld(folder, removed);
  /* Landed in the mirror before the removal by Studio's own clock, though the snapshot missed it: the layer's record places it. */
  const body = "{\"branch\":\"stored before the move\"}\n";
  put(folder, rel2, body);
  const state = { kind: "etiuda-relay-channel", v: 1, applied: { [rel2]: { writer: id, epoch: 1, counter: at - 5000, id: hex(16), at: at - 1000,
    sha: sha(Buffer.from(body, "utf8")), del: false } } };
  fs.writeFileSync(folder + ".json", JSON.stringify(state));
  const kept2 = removedHeld(folder, removed);
  /* F-kappa1: landed after the removal under a counter the desk names as before it. The counter is the desk's own word, so
     Studio cannot place the file: not counted, and named as left. */
  state.applied[rel2].at = at + 1000;
  fs.writeFileSync(folder + ".json", JSON.stringify(state));
  const left2 = [];
  const kept2b = removedHeld(folder, removed, left2);
  const leftNamed = left2.some((l) => l.desk === id && l.path === rel2);
  /* Sent after the removal: other bytes of its statistics, and a branch under a counter past the removal. */
  put(folder, rel, "{\"after\":2}\n");
  state.applied[rel2].counter = at + 5000;
  fs.writeFileSync(folder + ".json", JSON.stringify(state));
  const kept3 = removedHeld(folder, removed);
  put(folder, rel, "{\"before\":1}\n");
  /* The statistics as Studio counts them: the record in the totals, marked, never live; other bytes nothing at all. */
  const recordSha = files[rel];
  const open = () => "{\"desk\":\"" + id + "\",\"catalogs\":[{\"id\":\"lamps\",\"rev\":1,\"cards\":[{\"id\":\"c-lamp\",\"n\":3}]}],\"sync\":\"2026-10-17T09:00:00.000Z\"}";
  const live = readStats(folder, { roster: [], open, removed: { [id]: recordSha } });
  put(folder, rel, "{\"after\":2}\n");
  const afterRead = readStats(folder, { roster: [], open, removed: { [id]: recordSha } });
  check(kept1[id][rel] === recordSha && kept2[id][rel2] === sha(Buffer.from(body, "utf8")) && !kept2b[id][rel2] && leftNamed
    && !kept3[id][rel] && !kept3[id][rel2]
    && live.rows.length === 1 && live.rows[0].removed === true && live.live.n === 0 && live.quiet.length === 0
    && afterRead.rows.length === 0 && afterRead.quiet.length === 0,
    "rs8 F2: a desk since removed keeps what it stored while trusted, the files its folder held at the removal " + !!kept1[id][rel]
    + " and a file the layer landed before it by Studio's clock " + !!kept2[id][rel2] + "; a file landed after it under a counter the desk"
    + " names as before is not counted " + !kept2b[id][rel2] + " and is named as left " + leftNamed
    + "; what it sends after is not its record (" + Object.keys(kept3[id]).length
    + " counted); its statistics are a row marked removed in the totals " + (live.rows.length === 1 && live.rows[0].removed === true)
    + ", never live (live " + live.live.n + ", quiet " + live.quiet.length + "), and other bytes are nothing (" + afterRead.rows.length + " rows)");
};

/* F-kappa1 at this pin: a desk's statistics stored while trusted are its record. After the removal, a relay that keeps a
   blob anyway may serve one the removed desk sealed with the keys it still holds. The channel refuses that blob, under a
   counter below the removal and under one past it, and it never reaches the mirror. Studio says the refusal in the line
   the channel gives it. No Studio line can let the blob through, so the plant is that say line. A file the removed desk then writes on a folder
   share, straight into the mirror, is no record either: statsFor carries it in removedLeft and the statistics screen says
   it is not counted (lambda-prime's drive, carried here by the test architect's merge condition). */
LEGS.rs8r = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs8r");
  const lines = [];
  const X = deskKeys();
  const s = await studioLead(world, lab, { roster: [X], wraps: true, say: (l) => lines.push(l) });
  const sync = async () => { for (let i = 0; i < 2; i++) { await s.runner.sync(); await s.runner.idle(); } };
  await sync();
  const desk = deskOf(world, lab, s, "x", X, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  const rel = "desks/" + X.keyId + "/stats.estat", stored = "{\"note\":\"stored while trusted\"}\n";
  put(desk.mirror, rel, stored);
  await settle(desk.ch); await sync();
  const landed = read(s.mirror, rel) === stored;
  const rec0 = JSON.parse(fs.readFileSync(s.mirror + ".json", "utf8")).applied[rel];
  await desk.ch.stop();
  /* The removal, as the shell records one: an epoch move without X, the new key kept, the removal marked with its snapshot. */
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: X.keyId, secret: labSecret(s.keyAt) });
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, next.team.epoch, next.teamKey);
  const at = Date.now();
  K.markRemoved(s.teamsFile, s.teamId, { id: X.keyId, key: X.pub }, at, next.team.epoch, deskSnapshot(s.mirror, X.keyId));
  await sync();
  const record = (removedHeld(s.mirror, K.removedOf(s.teamsFile, s.teamId))[X.keyId] || {})[rel] === sha(Buffer.from(stored, "utf8"));
  const forge = (body, counter, at2) => {
    const b = world.B.seal({ relayTeamId: s.rt, epoch: 1, teamKey: s.teamKey, writer: { keyId: X.keyId, privateKey: X.privateKey },
      path: at2 || rel, body, counter, place: "desk:" + X.keyId, kind: "file" });
    world.inject(s.rt, { id: b.id, supersedes: null, epoch: 1, writer: X.keyId, counter: b.counter, del: false, sig: b.signature,
      nonce: b.nonce, place: "desk:" + X.keyId }, b.ciphertext);
  };
  const stayed = (body) => read(s.mirror, rel) !== body && read(s.mirror, rel) === stored;
  const saidRemoved = () => said(lines, "removed", world.B);
  const beforeForge = saidRemoved();
  await new Promise((r) => setTimeout(r, 30));
  const body2 = "{\"note\":\"sealed after the removal, under a counter below it\"}\n";
  forge(body2, rec0.counter + 1);
  await sync();
  const stayed2 = stayed(body2), said2 = saidRemoved() - beforeForge;
  const body3 = "{\"note\":\"control, a counter past the removal\"}\n";
  forge(body3, at + 120000);
  await sync();
  const stayed3 = stayed(body3), said3 = saidRemoved() - beforeForge;
  /* THE GRACE ADDS, IT NEVER REPLACES: a new path sealed before the removal reaches the lead, inside the grace. */
  const relNew = "desks/" + X.keyId + "/in-use.ec", bodyNew = "{\"note\":\"a last file on a new path, sealed before the removal\"}\n";
  forge(bodyNew, rec0.counter + 2, relNew);
  await sync();
  const reachedNew = read(s.mirror, relNew) === bodyNew;
  const still = (removedHeld(s.mirror, K.removedOf(s.teamsFile, s.teamId))[X.keyId] || {})[rel] === sha(Buffer.from(stored, "utf8"));
  /* As a desk on a folder share would: the removed desk's file written straight into the mirror after the removal. */
  const body4 = "{\"note\":\"written on a folder share after the removal\"}\n";
  put(s.mirror, rel, body4);
  /* The same mirror, through statsFor, so the screen's sentence is the one statsFor handed the painter.
     The page is given the project Studio has open: the painter reads that draft's languages. */
  const S = await import("../src/studio.mjs");
  const proj = (await S.newProject(path.join(lab, "projects"), "Harbour lamps", [{ code: "en", name: "English" }])).dir;
  setFolder(proj, s.mirror);
  const opened = await S.openProject(proj);
  const got = await S.statsFor(proj, { key: s.keyAt, passphrase: labSecret(s.keyAt), removed: K.removedOf(s.teamsFile, s.teamId) });
  const carried = !!got && Array.isArray(got.removedLeft) && got.removedLeft.some((r) => r && r.name === rel);
  const { loadPage } = await import("./page-stand-in.mjs");
  const paintLeft = (lang) => {
    const home = loadPage({ api: {}, uiLang: lang });
    const P = home.page;
    Object.assign(P.S, { open: opened, screen: "project", section: "stats", lang, sel: null, err: null, stats: got });
    P.__get("paintStats")();
    return home.node("#main").innerHTML;
  };
  const enLeft = paintLeft("en"), plLeft = paintLeft("pl");
  const LEFT_EN = "From a person removed from the team. When it was sent cannot be confirmed.";
  const LEFT_PL = "Od osoby usuniętej z zespołu. Nie można potwierdzić, kiedy wysłano plik.";
  const painted = carried && enLeft.indexOf(rel) >= 0 && enLeft.indexOf(LEFT_EN) >= 0 && plLeft.indexOf(rel) >= 0 && plLeft.indexOf(LEFT_PL) >= 0;
  check(landed && rec0.counter + 1 < at && record && stayed2 && said2 >= 1 && stayed3 && said3 >= 2 && still && painted && reachedNew,
    "rs8r a removed desk's file is refused at the channel and Studio says so: stored while trusted is the record "
    + (landed && record) + " (counter below the removal " + (rec0.counter + 1 < at) + "); a blob sealed after, under a counter below the removal, stays out of the mirror "
    + stayed2 + " and Studio says the desk is no longer on the team " + (said2 >= 1) + " (" + said2 + "); the same under a counter past the removal stays out "
    + stayed3 + " and is said again " + (said3 >= 2) + " (" + said3 + "); the copy taken before the removal is still the record " + still + "; a new path sealed before the removal reaches the lead " + reachedNew
    + "; a file it then writes on a folder share is carried by statsFor to the statistics screen, which lists it as missing " + painted);
  await s.runner.stop();
};

/* F2 in the review queue: a branch a desk since removed stored while trusted is a row that says so; other bytes are none. The
   desk's file is made as tests/desk-queue.mjs makes one: the pinned engine's own projection of an edition, edited and signed
   under the desk prefix. */
LEGS.rs8q = async () => {
  const S = await import("../src/studio.mjs");
  const { ARCHIVE, CATALOG_IN_ARCHIVE, editionsIn } = await import("../src/publish.mjs");
  const lab = labDir("relay-rs8q"), share = path.join(lab, "share");
  const F = await Engine.format(), V = Engine.sigRules();
  const src = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8");
  const E = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64") + "#rs8q");
  const made = await S.newProject(path.join(lab, "projects"), "Quay lamps", [{ code: "en", name: "English" }]);
  const shelf = (await S.addTag(made.dir, "shelf", { en: "General" })).tag.id;
  const card = (await S.addCard(made.dir, shelf, "Lamp hours", "The lamps are lit at dusk.")).card.id;
  await publishAt(S, made.dir, share, { notes: "Edition 1.", now: "2026-10-17T09:00:00.000Z" });
  const eds = editionsIn(made.dir);
  const from = JSON.parse(fs.readFileSync(path.join(made.dir, ARCHIVE, eds[eds.length - 1], CATALOG_IN_ARCHIVE), "utf8"));
  const pair = crypto.generateKeyPairSync("ed25519");
  const raw = pair.publicKey.export({ type: "spki", format: "der" }).subarray(-32);
  const id = "k-" + sha(raw).slice(0, 16);
  const branch = (words) => {
    const doc = JSON.parse(JSON.stringify(E.catalogToV2(E.catalogFromV2(JSON.parse(JSON.stringify(from))))));
    doc.cards.find((c) => c.id === card).body.en = words;
    doc.id = id + "-" + sha(Buffer.from(String(from.id))).slice(0, 8);
    doc.rev = 3; doc.date = "2026-10-17"; doc.modified = true;
    doc.grew = { id: String(from.id), rev: Number(from.rev), sha: "sha256:" + sha(Buffer.from(V.v2SignedBytes(from))) };
    doc.desk = { id, key: raw.toString("hex"), box: sha("box of " + id), name: "Desk Eleven" };
    delete doc.hash; delete doc.sig;
    doc.hash = F.contentHash(doc);
    doc.sig = { alg: "Ed25519", keyId: id };
    doc.sig.value = crypto.sign(null, Buffer.concat([Buffer.from("etiuda-desk-branch\n", "utf8"), Buffer.from(V.v2SignedBytes(doc))]),
      pair.privateKey).toString("hex");
    return JSON.stringify(doc, null, 1) + "\n";
  };
  const rel = "desks/" + id + "/quay-lamps.ec";
  put(share, rel, branch("The lamps are lit at dusk, and again at four."));
  const removed = { [id]: { key: raw.toString("hex"), at: Date.now(), epoch: 2, files: deskSnapshot(share, id) } };
  const rowOf = (l) => (l.proposals || []).find((p) => String(p.file).split(path.sep).join("/").endsWith(rel));
  const plain = rowOf(await S.listProposals(made.dir));
  const record = rowOf(await S.listProposals(made.dir, { removed }));
  put(share, rel, branch("Sent after the removal: the lamps are never lit."));
  const after = rowOf(await S.listProposals(made.dir, { removed }));
  check(!!plain && plain.ok && !plain.removed && !!record && record.ok && record.removed === true && !after,
    "rs8q F2 in the review queue: a desk's branch is a row " + !!(plain && plain.ok) + "; once that desk is removed, the branch it stored while"
    + " trusted is still a row and says it came from a desk since removed " + !!(record && record.removed) + ", and what it sends after is no row "
    + !after);
};

/* F2 on the statistics page: a file of a desk since removed that Studio cannot place before the removal is listed once among
   what the figures leave out, with its reason, in English and in Polish. ui/app.js is painted on tests/page-stand-in.mjs,
   markup only. */
LEGS.rs8s = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const dir = path.join(ROOT, "scratch", "relay-rs8s-unwritten");
  const paintIn = (lang) => {
    const home = loadPage({ api: {}, uiLang: lang });
    const P = home.page;
    Object.assign(P.S, { open: { dir }, screen: "project", section: "stats", lang, sel: null, err: null, stats: { folder: dir,
      head: [], rows: [], refused: [], quiet: [], live: { n: 1, time: "-" }, span: "rolling-30", days: null,
      views: { answers: { desks: 0 } }, removedLeft: [{ name: "desks/k-0123456789abcdef/stats.estat" }] } });
    P.__get("paintStats")();
    const h = home.node("#main").innerHTML;
    return { h, leftSaid: h.split("desks/k-0123456789abcdef/stats.estat").length - 1 };
  };
  const en = paintIn("en"), pl = paintIn("pl");
  const LEFT_EN = "From a person removed from the team. When it was sent cannot be confirmed.";
  const LEFT_PL = "Od osoby usuniętej z zespołu. Nie można potwierdzić, kiedy wysłano plik.";
  const leftOk = en.leftSaid === 1 && en.h.indexOf(LEFT_EN) >= 0 && pl.leftSaid === 1 && pl.h.indexOf(LEFT_PL) >= 0 && pl.h.indexOf(LEFT_EN) < 0;
  check(leftOk, "rs8s F2 on the statistics page: a file of a desk since removed that Studio cannot place before the removal is listed as"
    + " missing with its reason, in both languages " + leftOk);
};

LEGS.rs9 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs9");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  put(s.mirror, "harbour-lamps.ec", "{\"kind\":\"etiuda-sealed\",\"note\":\"Harbour lamps, Lantern Quay\"}\n");
  put(s.mirror, "catalog-asks/" + D.keyId + ".json", "{\"ask\":\"Lantern Quay\"}\n");
  await s.runner.sync(); await s.runner.idle();
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, "desks/" + D.keyId + "/in-use.ec", "{\"inUse\":\"Harbour lamps\"}\n");
  await settle(desk.ch);
  const clear = world.relayText(s.rt);
  /* The lead's key id and the desks' are public and the relay is told them; the team, its catalogs and its paths are not. */
  const marks = [s.teamId, "harbour-lamps", "Harbour lamps", "Lantern Quay", "etiuda-team", "catalog-asks", "in-use", "studio-key",
    "etiuda-ring", "desks/"].filter((w) => clear.indexOf(w) >= 0);
  check(clear.length > 0 && marks.length === 0 && read(desk.mirror, "harbour-lamps.ec") !== null,
    "rs9 nothing private leaves Studio unsealed: the relay's store and bucket, read whole, hold none of ten markers (team id, catalog id and"
    + " name, a place name, file names, paths): " + (marks.length ? "found " + marks.join(", ") : "none"));
  await s.runner.stop(); await desk.ch.stop();
};

/* THE KEY FILE OUT OF REACH WHILE THE TEAM FILE IS SEALED, after a change of the team's key: at the first pass no read of it made there
   succeeds, at the second only those of the first opening do, two of them. */
LEGS.rs9h = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs9h"), X = deskKeys(), Y = deskKeys(), Z = deskKeys(), realRead = fs.readFileSync;
  const s = await studioLead(world, lab, { roster: [X, Y, Z], wraps: true }), B = Engine.relayRules().blob;
  const sync = async () => { for (let i = 0; i < 2; i++) { await s.runner.sync(); await s.runner.idle(); } };
  const files = () => world.entries(s.rt).filter(([k]) => k.startsWith("blob:")).map(([k]) => world.recordOf(s.rt, k.slice(5))).filter((b) => b.rec.epoch === 2)
    .map((b) => B.linesOf(Buffer.from(b.ct))).map((p) => (p ? p.count : -1));
  const L = { fails: null, reads: 0 }, depth = Error.stackTraceLimit;
  Error.stackTraceLimit = 40;
  let held = null, next = null;
  try {
    await sync();
    const h = await heldTeam(s.mirror, { key: s.keyAt }), n = await newEpoch(h.team, { key: s.keyAt, remove: Y.keyId, secret: labSecret(s.keyAt) });
    await writeTeam(s.mirror, n.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
    K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, n.teamKey);
    fs.readFileSync = function (file, ...a) {
      if (L.fails && path.resolve(String(file)) === path.resolve(s.keyAt) && new Error().stack.includes("keyLines") && L.fails(++L.reads)) throw Object.assign(new Error("EIO: i/o error"), { code: "EIO" });
      return realRead.call(fs, file, ...a);
    };
    L.fails = () => true;
    await sync();
    held = { files: files().length, tried: L.reads };
    L.reads = 0; L.fails = (i) => i > 2;
    await sync();
    next = { files: files(), reads: L.reads };
  } finally { fs.readFileSync = realRead; Error.stackTraceLimit = depth; await s.runner.stop(); }
  check(held.files === 0 && held.tried > 0 && next.files.filter((n) => n > 0).join() === "3" && next.reads === 2,
    "rs9h a team file sealed while the key file cannot be read does not go up; at the next pass it goes with every line, the key file opened once for all of them: " + JSON.stringify({ held, next }));
};
/* rs9's markers are words; these are Studio's keys (the test architect's condition 2). A Studio leading two
   desks, an edition, a desk's file in, and an epoch move taking one desk off, so a desk's
   own line and a second team key exist. Every secret, as hex, base64, base64url and latin1, is hunted in every place the
   relay or the disk holds, and in what Studio sends (each call's headers and body, and each socket frame). The lead's
   public key must be found in the relay's store and a team key written into a file of the mirror must be found by the same
   search, so a hunt that finds nothing has been seen to find. */
LEGS.rs9k = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs9k");
  const X = deskKeys(), Y = deskKeys();
  const s = await studioLead(world, lab, { roster: [X, Y], wraps: true });
  const lines = [];
  const runner = trackRunner({ roots: GRANT_ROOTS, teamsFile: s.teamsFile, vault: s.vault, keyFile: s.keyAt, secret: () => labSecret(s.keyAt), request: s.t.request,
    connect: s.t.connect, watch: false, pollMs: 1e9, say: (l) => lines.push(l) });
  await s.runner.stop();
  const sync = async () => { for (let i = 0; i < 2; i++) { await runner.sync(); await runner.idle(); } };
  await sync();
  put(s.mirror, "harbour-lamps.ec", "{\"kind\":\"etiuda-sealed\",\"note\":\"an edition\"}\n");
  await sync();
  const desk = deskOf(world, lab, s, "desk", X, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, "desks/" + X.keyId + "/in-use.ec", "{\"inUse\":\"harbour\"}\n");
  await settle(desk.ch); await sync();
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: Y.keyId, secret: labSecret(s.keyAt) });
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, next.team.epoch, next.teamKey);
  await sync();
  await desk.ch.stop(); await runner.stop();
  const open = unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt)), box = openLeadBox(readKeyFile(s.keyAt), open);
  const raw = (k) => k.export({ type: "pkcs8", format: "der" }).subarray(-32);
  const lineX = world.C.deskLineOf(agreeWith(X.box)(box.public), { rt: s.rt, teamId: s.teamId, leadKeyId: s.lead.keyId, leadBox: box.public,
    deskId: X.keyId, deskBox: X.box.pub, epoch: next.team.epoch });
  const secrets = { "signing key": raw(open.privateKey), "signing key, PKCS#8": open.privateKey.export({ type: "pkcs8", format: "der" }),
    "box secret": raw(box.secretKey), "team key 1": Buffer.from(s.teamKey), "team key 2": Buffer.from(next.teamKey),
    "desk line key": lineX && lineX.key ? Buffer.from(lineX.key) : null, passphrase: Buffer.from(PASS, "utf8") };
  const forms = (b) => [b.toString("hex"), b.toString("base64"), b.toString("base64url"), b.toString("latin1")].filter((f) => f.length >= 16);
  const walk = (dir) => { const out = []; for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name); if (n.isDirectory()) out.push(...walk(p)); else out.push(p); } return out; };
  const places = () => ({ "relay store and bucket": world.relayText(s.rt),
    mirror: walk(s.mirror).map((f) => fs.readFileSync(f).toString("latin1")).join("\n"),
    "the layer's record": fs.existsSync(s.mirror + ".json") ? fs.readFileSync(s.mirror + ".json", "latin1") : "",
    "teams file": fs.readFileSync(s.teamsFile, "latin1"), "said lines": lines.join("\n"), "calls": s.t.log.join("\n"),
    sent: (s.t.sent || []).join("\n") });
  const hunt = (where) => {
    const hits = [];
    for (const [pn, text] of Object.entries(where)) for (const [sn, b] of Object.entries(secrets)) {
      if (b && forms(b).concat(sn === "passphrase" ? [PASS] : []).some((f) => text.indexOf(f) >= 0)) hits.push(sn + " in " + pn);
    }
    return hits;
  };
  const hits = hunt(places());
  /* The controls: a public key the relay is told, found; a secret written into the mirror, found by the same hunt. */
  const pubFound = world.relayText(s.rt).indexOf(s.lead.public) >= 0;
  const plantAt = path.join(s.mirror, "rs9k-control.txt");
  fs.writeFileSync(plantAt, "control " + Buffer.from(next.teamKey).toString("base64") + "\n");
  const control = hunt(places());
  fs.renameSync(plantAt, path.join(lab, "rs9k-control.txt"));
  check(!!lineX && next.team.epoch === 2 && hits.length === 0 && pubFound && control.indexOf("team key 2 in mirror") >= 0,
    "rs9k no private key of Studio's leaves it: " + Object.keys(secrets).length + " secrets (signing key, its PKCS#8, box secret, team keys 1"
    + " and 2, a desk line's key, the passphrase), each in four encodings, hunted in the relay's"
    + " store and bucket, the mirror, the layer's record, the teams file, the said lines, the calls, and what Studio sends (each call's headers"
    + " and body, and each socket frame): " + (hits.length ? "found " + hits.join(", ")
    : "none") + "; CONTROLS: the lead's public key found in the relay's store " + pubFound + ", a team key written into the mirror found "
    + (control.indexOf("team key 2 in mirror") >= 0));
};

/* Where a freshly loaded src/wire.cjs sends a relay call. `at` is the file; `origin` is ETIUDA_RELAY_ORIGIN, or unset. */
async function relayDoor(at, origin) {
  const Module = nodeRequire("node:module"), load = Module._load, was = process.env.ETIUDA_RELAY_ORIGIN, seen = [];
  const electron = { net: { fetch: async (url) => { seen.push(String(url)); return { status: 200, headers: { get: () => null },
    body: new ReadableStream({ start(c) { c.close(); } }) }; } } };
  if (origin === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = origin;
  const RealWS = globalThis.WebSocket, sockets = [];
  globalThis.WebSocket = function (url) { sockets.push(String(url)); this.readyState = 0; };
  Module._load = function (request) { return request === "electron" ? electron : load.apply(this, arguments); };
  const PROD = "https://etiuda.dev/relay/v1/teams", STAGING = "https://etiuda.dev/relay-staging/v1/teams";
  try {
    dropEntry(nodeRequire.resolve(at));
    const wire = nodeRequire(at);
    const ask = async (url) => {
      try { await wire.relayRequest("POST", url, {}, Buffer.from("{}")); return seen[seen.length - 1] === url ? "sent" : "other"; }
      catch (e) { return /reaches the server at/.test(String(e && e.message)) ? "refused" : "other"; }
    };
    const toStaging = await ask(STAGING), toProd = await ask(PROD);
    const open = (url) => { const n = sockets.length, s = wire.relayConnect(url, {}, { message() {}, close() {} }); return s ? sockets[n] || "open" : null; };
    return { toStaging, toProd, sockStaging: open("wss://etiuda.dev/relay-staging/v1/t/x/socket"), sockProd: open("wss://etiuda.dev/relay/v1/t/x/socket") };
  } finally {
    Module._load = load;
    globalThis.WebSocket = RealWS;
    try { dropEntry(nodeRequire.resolve(at)); } catch { /* already gone */ }
    if (was === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = was;
  }
}
const STAGING_ORIGIN = "https://etiuda.dev/relay-staging/v1/";

LEGS.rs10 = async () => {
  const wire = nodeRequire(path.join(ROOT, "src", "wire.cjs"));
  const tries = ["https://example.com/relay/v1/teams", "http://etiuda.dev/relay/v1/teams", "https://etiuda.dev/other/v1/teams",
    "https://etiuda.dev.example.com/relay/v1/teams"];
  const refused = [];
  for (const u of tries) {
    try { await wire.relayRequest("POST", u, {}, Buffer.from("{}")); refused.push("sent"); }
    catch (e) { refused.push(/reaches the server at/.test(String(e && e.message)) ? "refused" : "other: " + (e && e.message)); }
  }
  const sock = wire.relayConnect("wss://example.com/relay/v1/t/x/socket", {}, { message() {}, close() {} });
  check(refused.every((r) => r === "refused") && sock === null,
    "rs10 Studio's one door to the network refuses every address but the relay's before anything is sent: " + refused.join(", ")
    + "; a socket elsewhere " + (sock === null ? "none" : "opened"));
};

LEGS.rs10a = async () => {
  const d = await relayDoor(path.join(ROOT, "src", "wire.cjs"), STAGING_ORIGIN);
  check(d.toStaging === "sent" && d.toProd === "refused" && !!d.sockStaging && !d.sockProd,
    "rs10a with ETIUDA_RELAY_ORIGIN set to staging, outside app.asar, a call to that origin is sent and one to /relay/v1/ is refused,"
    + " and the socket follows: " + [d.toStaging, d.toProd, d.sockStaging ? "socket-staging" : "no-socket-staging", d.sockProd ? "socket-prod" : "no-socket-prod"].join(" "));
};

LEGS.rs10b = async () => {
  const tree = path.join(ROOT, "src", "wire.cjs");
  const installed = path.join(labDir("relay-rs10b"), "resources", "app.asar", "src", "wire.cjs");
  fs.mkdirSync(path.dirname(installed), { recursive: true });
  fs.copyFileSync(tree, installed);
  const out = await relayDoor(tree, STAGING_ORIGIN), inn = await relayDoor(installed, STAGING_ORIGIN);
  check(out.toStaging === "sent" && out.toProd === "refused" && inn.toStaging === "refused" && inn.toProd === "sent"
    && !!inn.sockProd && !inn.sockStaging,
    "rs10b the same value is ignored when the file sits inside app.asar, so only /relay/v1/ is reached: tree "
    + out.toStaging + "/" + out.toProd + ", installed " + inn.toStaging + "/" + inn.toProd
    + (inn.sockProd ? " socket-prod" : " no-socket-prod") + (inn.sockStaging ? " socket-staging" : " no-socket-staging"));
};

LEGS.rs10c = async () => {
  const tree = path.join(ROOT, "src", "wire.cjs");
  const malformed = ["http://etiuda.dev/relay-staging/v1/", "https://example.com/relay-staging/v1/", "https://etiuda.dev/relay-staging/",
    "https://etiuda.dev/relay-staging/v1/extra", "https://etiuda.dev/Relay-staging/v1/"];
  const got = [];
  for (const v of malformed) { const d = await relayDoor(tree, v); got.push(d.toStaging + "/" + d.toProd); }
  const good = await relayDoor(tree, STAGING_ORIGIN);
  check(good.toStaging === "sent" && got.every((g) => g === "refused/sent"),
    "rs10c a value that is not https on etiuda.dev of the form /<name>/v1/ is ignored, and one that is of that form is not: valid "
    + good.toStaging + "; " + malformed.map((v, i) => v + " -> " + got[i]).join("; "));
};

LEGS.rs10d = async () => {
  const want = "https://etiuda.dev/relay-staging/v1", keptUrl = "https://etiuda.dev/relay/v1";
  const was = process.env.ETIUDA_RELAY_ORIGIN;
  process.env.ETIUDA_RELAY_ORIGIN = STAGING_ORIGIN;
  const wireAt = path.join(ROOT, "src", "wire.cjs");
  try { dropEntry(nodeRequire.resolve(wireAt)); } catch { /* not loaded */ }
  let named = "", kept = "", err = "";
  try {
    const fresh = await import(pathToFileURL(path.join(ROOT, "src", "relay.mjs")).href + "?rs10d=" + process.pid);
    const lab = labDir("relay-rs10d"), keyAt = path.join(lab, "studio-key.json");
    const lead = await labLeadKey();
    fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
    const writeOne = async (folder, url) => {
      fs.mkdirSync(folder, { recursive: true });
      const id = "t-" + fresh.relayId().slice(0, 16);
      let team = newTeam({ id, catalogs: ["harbour-lamps"], lead: { keyId: lead.keyId, public: lead.public }, sealed: true });
      team = withChannel(team, { kind: "relay", rt: fresh.relayId(), url }, RING);
      await writeTeam(folder, team, { key: keyAt, passphrase: labSecret(keyAt) });
      const back = await readTeam(folder);
      return back.team && back.team.channel ? back.team.channel.url : "";
    };
    named = await writeOne(path.join(lab, "new"), fresh.RELAY_URL);
    kept = await writeOne(path.join(lab, "old"), keptUrl);
  } catch (e) { err = String(e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e); }
  finally {
    if (was === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = was;
    try { dropEntry(nodeRequire.resolve(wireAt)); } catch { /* already gone */ }
  }
  check(!err && named === want && kept === keptUrl,
    "rs10d a team made under the override names that address, without the shape's trailing slash, and a team file written with the"
    + " production address keeps it: " + (err || named + " | " + kept));
};

/* The installed copy's door: the file sits inside app.asar, so the environment cannot move the address. `requestUrl` is
 * asked through relayRequest and `socketUrl` through relayConnect. */
async function installedDoor(requestUrl, socketUrl) {
  const at = path.join(labDir("relay-rs10e"), "resources", "app.asar", "src", "wire.cjs");
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "src", "wire.cjs"), at);
  const Module = nodeRequire("node:module"), load = Module._load, was = process.env.ETIUDA_RELAY_ORIGIN, seen = [];
  const electron = { net: { fetch: async (url) => { seen.push(String(url)); return { status: 200, headers: { get: () => null },
    body: new ReadableStream({ start(c) { c.close(); } }) }; } } };
  delete process.env.ETIUDA_RELAY_ORIGIN;
  const RealWS = globalThis.WebSocket, sockets = [];
  globalThis.WebSocket = function (url) { sockets.push(String(url)); this.readyState = 0; };
  Module._load = function (request) { return request === "electron" ? electron : load.apply(this, arguments); };
  try {
    dropEntry(nodeRequire.resolve(at));
    const wire = nodeRequire(at);
    let requestGot = "other";
    try {
      await wire.relayRequest("POST", requestUrl, {}, Buffer.from("{}"));
      requestGot = seen[seen.length - 1] === requestUrl ? "sent" : "other";
    } catch (e) { requestGot = /reaches the server at/.test(String(e && e.message)) ? "refused" : "other"; }
    const n = sockets.length;
    const opened = wire.relayConnect(socketUrl, {}, { message() {}, close() {} });
    return { requestGot, socketGot: opened ? (sockets[n] || "open") : null };
  } finally {
    Module._load = load;
    globalThis.WebSocket = RealWS;
    try { dropEntry(nodeRequire.resolve(at)); } catch { /* already gone */ }
    if (was === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = was;
  }
}

LEGS.rs10e = async () => {
  const dotDot = "https://etiuda.dev/relay/v1/../relay-staging/v1/teams";
  const dotSock = "wss://etiuda.dev/relay/v1/../relay-staging/v1/t/x/socket";
  const d = await installedDoor(dotDot, dotSock);
  check(d.requestGot === "refused" && !d.socketGot,
    "rs10e a dot-dot URL is refused at the request door and at the socket door from inside app.asar: "
    + d.requestGot + (d.socketGot ? " socket-open" : " no-socket"));
};

LEGS.rs10f = async () => {
  const encoded = "https://etiuda.dev/relay/v1/%2e%2e/relay-staging/v1/teams";
  const encodedSock = "wss://etiuda.dev/relay/v1/%2e%2e/relay-staging/v1/t/x/socket";
  const d = await installedDoor(encoded, encodedSock);
  check(d.requestGot === "refused" && !d.socketGot,
    "rs10f the same URL with %2e%2e is refused at both doors from inside app.asar: "
    + d.requestGot + (d.socketGot ? " socket-open" : " no-socket"));
};

LEGS.rs10g = async () => {
  const good = "https://etiuda.dev/relay/v1/teams";
  const goodSock = "wss://etiuda.dev/relay/v1/t/x/socket";
  const d = await installedDoor(good, goodSock);
  check(d.requestGot === "sent" && d.socketGot === goodSock,
    "rs10g a plain good URL is still sent from inside app.asar, and its socket opens: "
    + d.requestGot + " " + (d.socketGot || "no-socket"));
};

/* AN ORDINARY BUILD HOLDING A STAGING TEAM (the lead engineer's criterion beside the vendor's): a team a test service
   build made lives on staging's relay, and the ordinary build installed over it again reaches the relay alone. The team must stay as
   it was, its data kept, and nothing said as a fault: the runner calls nothing for a relay this build does not reach (src/relay.mjs
   relayReached) and the Desks screen says that in the copywriter's words. The real src/wire.cjs of this tree, ordinary, stands behind
   every call the runner does make. */
LEGS.rts1 = async () => {
  const lab = labDir("relay-rts1"), ud = path.join(lab, "studio-ud"), STAGING_RELAY = "https://etiuda.dev/relay-staging/v1", LIVE_RELAY = "https://etiuda.dev/relay/v1";
  fs.mkdirSync(ud, { recursive: true });
  const was = process.env.ETIUDA_RELAY_ORIGIN, wireAt = path.join(ROOT, "src", "wire.cjs");
  delete process.env.ETIUDA_RELAY_ORIGIN;
  let err = "", out = null, said = [], before = null, after = null, rowBefore = null, rowAfter = null, liveAfter = null, keyKept = false;
  const sockets = [], asked = [], doorSets = [];
  const RealWS = globalThis.WebSocket;
  globalThis.WebSocket = function (url) { sockets.push(String(url)); this.readyState = 0; };
  let runner = null, teamId = "", liveId = "", stagedMirror = "";
  try {
    dropEntry(nodeRequire.resolve(wireAt));
    const wire = nodeRequire(wireAt);
    const keyAt = path.join(ud, "studio-key.json"), lead = await labLeadKey();
    fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
    granted(keyAt, lead.public);
    const teamsFile = K.teamsFile(ud), vault = makeVault();
    /* Two teams this lead made, each with its door open: one a Test Service build made on staging's relay, and the control, one on
       the relay this build reaches, carrying the line a stale "elsewhere" would leave. */
    const made = async (url, extra) => {
      const rt = Relay.relayId(), id = "t-" + hex(8);
      K.keepTeamKey(teamsFile, vault, id, 1, crypto.randomBytes(32));
      const mirror = K.keepRelay(teamsFile, id, rt, url);
      K.markRelay(teamsFile, id, Object.assign({ created: true, lead: lead.public, door: lead.public + ":" + "ab".repeat(16) }, extra || {}));
      let team = newTeam({ id, catalogs: ["harbour-lamps"], lead: { keyId: lead.keyId, public: lead.public }, sealed: true, exportsSealed: true });
      team = withChannel(team, { kind: "relay", rt, url }, RING);
      fs.mkdirSync(mirror, { recursive: true });
      await writeTeam(mirror, team, { key: keyAt, passphrase: labSecret(keyAt) });
      return { id, mirror };
    };
    const staged = await made(STAGING_RELAY), live = await made(LIVE_RELAY, { syncNote: "elsewhere" });
    teamId = staged.id; liveId = live.id; stagedMirror = staged.mirror;
    fs.writeFileSync(path.join(staged.mirror, "harbour-lamps.txt"), "an edition the lead wrote while on staging\n");
    const rowOf = (id) => K.relayTeams(teamsFile).find((w) => w.team === id) || null;
    before = treeOf(staged.mirror); rowBefore = rowOf(teamId);
    runner = trackRunner({ roots: GRANT_ROOTS, teamsFile, vault, keyFile: keyAt, secret: () => labSecret(keyAt),
      request: (method, url, h, b) => { asked.push(String(url)); return wire.relayRequest(method, url, h, b); }, connect: wire.relayConnect,
      watch: false, pollMs: 1e9, say: (l) => said.push(String(l)), doorRefs: () => [],
      serviceDoors: async (doors) => { doorSets.push(doors.map((d) => d.team)); return { ok: true, doors: doors.length }; } });
    out = await runner.sync();
    await runner.idle();
    after = treeOf(staged.mirror); rowAfter = rowOf(teamId); liveAfter = rowOf(liveId);
    keyKept = !!K.keptTeam(teamsFile, teamId);
  } catch (e) { err = String(e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e); }
  finally {
    if (runner) { try { await runner.stop(); } catch { /* down already */ } }
    globalThis.WebSocket = RealWS;
    dropEntry(nodeRequire.resolve(wireAt));
    if (was === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = was;
  }
  const mine = Array.isArray(out) ? out.find((w) => w && w.team === teamId) : null;
  const toStaging = asked.filter((u) => u.indexOf("/relay-staging/") >= 0).length + sockets.filter((u) => u.indexOf("/relay-staging/") >= 0).length;
  const without = (r) => JSON.stringify(Object.assign({}, r || {}, { syncNote: null }));
  const noted = rowAfter ? rowAfter.syncNote : "?", liveNoted = liveAfter ? liveAfter.syncNote : "?";
  const doorsLive = doorSets.length > 0 && doorSets.every((d) => d.indexOf(teamId) < 0) && doorSets[doorSets.length - 1].indexOf(liveId) >= 0;
  /* The Desks screen says the copywriter's words for it, in both languages. */
  const WORDS = { en: "This team is on Etiuda's test service, made there by the Test Service build; this build does not reach it, so it will not answer here. Its data is kept, and nothing is sent.",
    pl: "Ten zespół działa w testowej usłudze Etiudy, gdzie utworzyła go wersja Test Service; obecna wersja do niej nie sięga, więc zespół tu nie odpowie. Jego dane zostają, a nic nie jest wysyłane." };
  const enc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { loadPage } = await import("./page-stand-in.mjs");
  const pageBad = [];
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
    Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
      project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
      host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
      desks: { team: { id: teamId || "t-0000000000000000", epoch: 1, relay: true, roster: [], sealed: true }, folder: stagedMirror, file: "ours", requests: [], syncNote: "elsewhere" } });
    P.paintMain();
    const html = home.node("#main").innerHTML;
    if (html.indexOf(enc(WORDS[lang])) < 0 || html.indexOf('data-sync-note="elsewhere"') < 0) pageBad.push(lang);
  }
  check(!err && !!mine && mine.reason === "elsewhere" && toStaging === 0 && noted === "elsewhere" && liveNoted === ""
    && without(rowAfter) === without(rowBefore) && JSON.stringify(after) === JSON.stringify(before) && keyKept && doorsLive && pageBad.length === 0,
    "rts1 an ordinary build holding a team made on staging's relay finishes its sync without a throw and calls nothing for it (" + toStaging
    + " calls or sockets to staging; its entry " + (mine ? mine.reason : "missing") + "), sets no door for it (door sets " + JSON.stringify(doorSets.map((d) => d.map((x) => x === teamId ? "staging" : x === liveId ? "live" : x)))
    + "), notes \"elsewhere\" for the Desks screen (" + JSON.stringify(noted) + ") and says the copywriter's words there in English and Polish"
    + (pageBad.length ? " (MISSING: " + pageBad.join(", ") + ")" : "") + ", and keeps the team's record otherwise, its key and its mirror byte for byte: record "
    + (without(rowAfter) === without(rowBefore) ? "same" : "CHANGED") + ", mirror " + (JSON.stringify(after) === JSON.stringify(before) ? Object.keys(before || {}).length + " entries same" : "CHANGED")
    + ", key " + (keyKept ? "kept" : "GONE") + "; CONTROL: the team on the relay this build reaches drops a stale \"elsewhere\" (" + JSON.stringify(liveNoted) + ")" + (err ? "; " + err : ""));
};

/* The test architect, on rts1's door filter: "relayReached normalises, but the service compares the bare string (one slash
   stripped) [...] The fix would be for the filter to compare as the service does." Teams this lead made, each with its door open, one
   per address; nothing reaches a relay here (every request refused), only the set handed to the service is read. */
LEGS.rts2 = async () => {
  const lab = labDir("relay-rts2"), ud = path.join(lab, "studio-ud"), LIVE = "https://etiuda.dev/relay/v1";
  fs.mkdirSync(ud, { recursive: true });
  const URLS = [LIVE, LIVE + "/", LIVE + "/../v1", "https://etiuda.dev/relay/./v1", "https://etiuda.dev:443/relay/v1",
    "https://etiuda.dev/relay/x/../v1", LIVE + "/.", LIVE + "/./"];
  const was = process.env.ETIUDA_RELAY_ORIGIN;
  delete process.env.ETIUDA_RELAY_ORIGIN;
  let err = "", sets = [], byUrl = {}, svcOk = null;
  const RealWS = globalThis.WebSocket;
  globalThis.WebSocket = function () { this.readyState = 0; };
  let runner = null;
  try {
    svcOk = (await import(pathToFileURL(path.join(ROOT, "service", "licence", "core.mjs")).href)).doorRelayOk;
    const keyAt = path.join(ud, "studio-key.json"), lead = await labLeadKey();
    fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
    granted(keyAt, lead.public);
    const teamsFile = K.teamsFile(ud), vault = makeVault();
    for (const url of URLS) {
      const rt = Relay.relayId(), id = "t-" + hex(8);
      K.keepTeamKey(teamsFile, vault, id, 1, crypto.randomBytes(32));
      const mirror = K.keepRelay(teamsFile, id, rt, url);
      K.markRelay(teamsFile, id, { created: true, lead: lead.public, door: lead.public + ":" + "ab".repeat(16) });
      let team = newTeam({ id, catalogs: ["harbour-lamps"], lead: { keyId: lead.keyId, public: lead.public }, sealed: true, exportsSealed: true });
      team = withChannel(team, { kind: "relay", rt, url }, RING);
      fs.mkdirSync(mirror, { recursive: true });
      await writeTeam(mirror, team, { key: keyAt, passphrase: labSecret(keyAt) });
      byUrl[id] = url;
    }
    runner = trackRunner({ roots: GRANT_ROOTS, teamsFile, vault, keyFile: keyAt, secret: () => labSecret(keyAt),
      request: async () => { throw new Error("no relay in this part"); }, connect: () => null,
      watch: false, pollMs: 1e9, say: () => {}, doorRefs: () => [],
      serviceDoors: async (doors) => { sets.push(doors.map((d) => d.url)); return { ok: true, doors: doors.length }; } });
    await runner.sync();
    await runner.idle();
  } catch (e) { err = String(e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e); }
  finally {
    if (runner) { try { await runner.stop(); } catch { /* down already */ } }
    globalThis.WebSocket = RealWS;
    if (was === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = was;
  }
  const sent = sets.length ? sets[sets.length - 1].slice().sort() : null;
  const taken = svcOk ? URLS.filter((u) => svcOk(u, false)).sort() : [];
  const refused = svcOk ? URLS.filter((u) => !svcOk(u, false)) : [];
  check(!err && !!sent && JSON.stringify(sent) === JSON.stringify(taken) && taken.length === 2 && refused.length === URLS.length - 2,
    "rts2 the door set holds exactly the addresses the licence service's doorRelayOk takes: sent " + JSON.stringify(sent)
    + ", the service takes " + JSON.stringify(taken) + " and refuses " + refused.length + " lookalikes " + JSON.stringify(refused)
    + (err ? "; " + err : ""));
};

/* REVIEW 9 OF THE RELAY MEMBER, FINDING 1 (the test architect's spot-check: "catalogIn [...] returns any JSON
   object that is not a sealed envelope as the catalog, and editionsLed [...] takes the higher rev and later date with no signature
   check"). Through the runner's own head write on a relay team listing two catalogs: three files that the team's lead key did not
   sign, each claiming a higher rev and a later date, and then a file sealed for an epoch this Studio does not hold. */
LEGS.rsm9a = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsm9a");
  const s = await studioLead(world, lab);
  const open = unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt)), stranger = keyPair(true), seal = Engine.sealRules();
  const sealed = (doc, key, epoch) => JSON.stringify(seal.sealCatalog(key || s.teamKey, s.teamId, epoch || 1, JSON.stringify(doc))) + "\n";
  const signedBy = (k, doc) => signCatalog(doc, { privateKey: k.privateKey, keyId: k.keyId });
  const named = (id) => {
    let h = null;
    try { h = JSON.parse(read(s.mirror, Relay.HEAD_NAME)); } catch { return "no head"; }
    const e = h && Array.isArray(h.editions) ? h.editions.find((x) => x && x.catalog === id) : null;
    return e ? e.rev + "@" + e.edition : "none";
  };
  let clock = Date.now();
  const round = async () => { s.setClock(clock += 1000); await s.runner.sync(); await s.runner.idle(); };
  const held = (await heldTeam(s.mirror, { key: s.keyAt })).team;
  await writeTeam(s.mirror, withCatalog(held, "salt-quay"), { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  put(s.mirror, "harbour-lamps.ec", sealed(await signedBy(open, { id: "harbour-lamps", rev: 2, date: "2026-11-01" })));
  put(s.mirror, "salt-quay.ec", sealed(await signedBy(open, { id: "salt-quay", rev: 1, date: "2026-11-01" })));
  await round();
  const ok = { first: named("harbour-lamps") === "2@2026-11-01" && named("salt-quay") === "1@2026-11-01" };
  const seen = {};
  const tryFile = async (name, bytes, key) => {
    put(s.mirror, name, bytes);
    await round();
    seen[key] = named("harbour-lamps");
    ok[key] = seen[key] === "2@2026-11-01";
    fs.unlinkSync(path.join(s.mirror, name));
  };
  await tryFile("zz-plain.ec", JSON.stringify({ id: "harbour-lamps", rev: 3, date: "2026-11-02" }) + "\n", "plain");
  await tryFile("zz-sealed.ec", sealed({ id: "harbour-lamps", rev: 4, date: "2026-11-03" }), "sealedUnsigned");
  await tryFile("zz-other.ec", sealed(await signedBy(stranger, { id: "harbour-lamps", rev: 5, date: "2026-11-04" })), "otherKey");
  /* CONTROL: the lead's own next edition moves the head. */
  put(s.mirror, "harbour-lamps.ec", sealed(await signedBy(open, { id: "harbour-lamps", rev: 6, date: "2026-11-05" })));
  await round();
  seen.control = named("harbour-lamps");
  ok.control = seen.control === "6@2026-11-05";
  /* Sequence B: salt-quay's file now sealed for an epoch this Studio holds no key for. */
  put(s.mirror, "salt-quay.ec", sealed(await signedBy(open, { id: "salt-quay", rev: 2, date: "2026-11-06" }), crypto.randomBytes(32), 7));
  await round();
  seen.unopened = named("salt-quay");
  ok.unopened = seen.unopened === "1@2026-11-01" && named("harbour-lamps") === "6@2026-11-05";
  /* What the head named is read only from a head the lead signed: one another key signed, put in its place, names nothing kept. */
  const team = (await heldTeam(s.mirror, { key: s.keyAt })).team;
  put(s.mirror, Relay.HEAD_NAME, JSON.stringify(Relay.headOf(stranger, team, clock, [{ catalog: "salt-quay", rev: 9, edition: "2026-11-09", published: "2026-11-09" }])) + "\n");
  clock += Relay.HEAD_MS;
  await round();
  seen.forged = named("salt-quay");
  ok.forged = seen.forged !== "9@2026-11-09" && named("harbour-lamps") === "6@2026-11-05";
  /* CONTROL: with every file at the root opening, salt-quay's gone file takes it off the head. */
  fs.unlinkSync(path.join(s.mirror, "salt-quay.ec"));
  await round();
  seen.gone = named("salt-quay");
  ok.gone = seen.gone === "none" && named("harbour-lamps") === "6@2026-11-05";
  check(Object.values(ok).every((v) => v === true),
    "rsm9a the head names only an edition the team's lead key signed: first " + ok.first + "; a plain file claiming rev 3 leaves it at "
    + seen.plain + ", one sealed under the team key and unsigned (rev 4) at " + seen.sealedUnsigned + ", one signed by another key (rev 5) at "
    + seen.otherKey + "; a file that will not open keeps the catalog the head named (" + seen.unopened + "), read only from a head the lead signed"
    + " (another key's head naming rev 9 put in its place leaves " + seen.forged + "); CONTROLS: the lead's rev 6 moves it to "
    + seen.control + ", and a catalog whose file is gone while every file opens leaves it (" + seen.gone + ")");
  await s.runner.stop();
};

/* The same review's finding 1 reaches a handover too: handoverTeam re-signs every edition at the root whose id the team lists under the
   new key, so a file the old lead never signed would come out of it signed by the new one, and named in the head it writes. */
LEGS.rsm9b = async () => {
  const lab = labDir("relay-rsm9b"), dir = path.join(lab, "share");
  fs.mkdirSync(dir, { recursive: true });
  const S = await import("../src/studio.mjs"), Rng = await import("../src/ring.mjs");
  const oldKeyPath = path.join(lab, "old-key.json"), newKeyPath = path.join(lab, "new-key.json");
  fs.writeFileSync(oldKeyPath, JSON.stringify(await labLeadKey(), null, 1) + "\n");
  fs.writeFileSync(newKeyPath, JSON.stringify(await labLeadKey(), null, 1) + "\n");
  const oldOpen = unlockKey(readKeyFile(oldKeyPath), labSecret(oldKeyPath)), newOpen = unlockKey(readKeyFile(newKeyPath), labSecret(newKeyPath));
  const teamId = "t-" + hex(8), catId = "harbour-lamps";
  const team0 = withChannel(newTeam({ id: teamId, catalogs: [catId], lead: { keyId: oldOpen.keyId, public: oldOpen.public }, sealed: false, exportsSealed: false }), ON_RELAY, EMPTY_RING);
  await writeTeam(dir, team0, { key: oldKeyPath, passphrase: labSecret(oldKeyPath) });
  Rng.addToRing(path.join(dir, "etiuda-ring.json"), await Rng.entryFor(readKeyFile(oldKeyPath), catId));
  const realAt = path.join(dir, catId + ".ec"), plantAt = path.join(dir, "zz-plant.ec");
  fs.writeFileSync(realAt, JSON.stringify(await signCatalog({ id: catId, rev: 1, date: "2026-11-01" }, { privateKey: oldOpen.privateKey, keyId: oldOpen.keyId })) + "\n");
  fs.writeFileSync(plantAt, JSON.stringify({ id: catId, rev: 2, date: "2026-11-02" }) + "\n");
  fs.writeFileSync(path.join(dir, Relay.HEAD_NAME), JSON.stringify(Relay.headOf(oldOpen, team0, Date.now(),
    [{ catalog: catId, rev: 1, edition: "2026-11-01", published: "2026-11-01" }]), null, 1) + "\n");
  let err = "";
  try { await S.handoverTeam(dir, { key: newKeyPath, passphrase: labSecret(newKeyPath), oldKey: oldKeyPath, oldPassphrase: labSecret(oldKeyPath), folder: dir }); }
  catch (e) { err = String(e && e.message || e); }
  const doc = (p) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } };
  const plant = doc(plantAt), real = doc(realAt), head = doc(path.join(dir, Relay.HEAD_NAME));
  const entry = head && Array.isArray(head.editions) ? head.editions.find((e) => e && e.catalog === catId) : null;
  const ok = { ran: !err, plantUnsigned: !!plant && !plant.sig, headOld: !!entry && entry.rev === 1 && !!head.sig && head.sig.keyId === newOpen.keyId,
    realResigned: !!real && !!real.sig && real.sig.keyId === newOpen.keyId };
  check(Object.values(ok).every((v) => v === true),
    "rsm9b a handover re-signs only the editions the old lead signed: the plain file at the root is left unsigned " + ok.plantUnsigned
    + " (signed by " + (plant && plant.sig ? (plant.sig.keyId === newOpen.keyId ? "the NEW lead" : "another key") : "nobody") + "), the head the new lead signs names rev "
    + (entry ? entry.rev : "none") + " " + ok.headOld + "; CONTROL: the lead's own edition is re-signed by the new key " + ok.realResigned + (err ? "; " + err : ""));
};

/* FINDING 2 (the test architect's spot-check: "keepServiceDoors sorts by team id and slices to 16"). Sixteen teams with open doors, set; then a seventeenth whose id sorts before all of them. Nothing reaches a relay (every
   request refused), only the sets handed to the service and the runner's lines are read. */
LEGS.rsm9c = async () => {
  const lab = labDir("relay-rsm9c"), ud = path.join(lab, "studio-ud"), LIVE = "https://etiuda.dev/relay/v1";
  fs.mkdirSync(ud, { recursive: true });
  const was = process.env.ETIUDA_RELAY_ORIGIN;
  delete process.env.ETIUDA_RELAY_ORIGIN;
  const RealWS = globalThis.WebSocket;
  globalThis.WebSocket = function () { this.readyState = 0; };
  let err = "", runner = null;
  const sets = [], shut = [], lines = [], ids = [], late = "t-0" + hex(8).slice(1);
  let full = [];
  let atLate = [];
  const ok = {};
  try {
    const keyAt = path.join(ud, "studio-key.json"), lead = await labLeadKey();
    fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
    granted(keyAt, lead.public);
    const teamsFile = K.teamsFile(ud), vault = makeVault();
    const make = async (id) => {
      const rt = Relay.relayId();
      K.keepTeamKey(teamsFile, vault, id, 1, crypto.randomBytes(32));
      const mirror = K.keepRelay(teamsFile, id, rt, LIVE);
      K.markRelay(teamsFile, id, { created: true, lead: lead.public, door: lead.public + ":" + "ab".repeat(16) });
      let team = newTeam({ id, catalogs: ["harbour-lamps"], lead: { keyId: lead.keyId, public: lead.public }, sealed: true, exportsSealed: true });
      team = withChannel(team, { kind: "relay", rt, url: LIVE }, RING);
      fs.mkdirSync(mirror, { recursive: true });
      await writeTeam(mirror, team, { key: keyAt, passphrase: labSecret(keyAt) });
    };
    for (let i = 0; i < 16; i++) { const id = "t-f" + hex(8).slice(1); ids.push(id); await make(id); }
    runner = trackRunner({ roots: GRANT_ROOTS, teamsFile, vault, keyFile: keyAt, secret: () => labSecret(keyAt),
      request: async () => { throw new Error("no relay in this part"); }, connect: () => null,
      watch: false, pollMs: 1e9, say: (l) => lines.push(l), doorRefs: () => [],
      serviceDoors: async (doors, closed) => { sets.push(doors.map((d) => d.team)); shut.push((closed || []).slice());
        return Object.assign({ ok: true, doors: doors.length }, full.length ? { passed: full.map((team) => ({ team, why: "full" })) } : {}); } });
    const lastSet = () => (sets.length ? JSON.stringify(sets[sets.length - 1].slice().sort()) : "none");
    await runner.sync(); await runner.idle();
    ok.first = lastSet() === JSON.stringify(ids.slice().sort());
    await make(late);
    await runner.sync(); await runner.idle();
    ok.kept = lastSet() === JSON.stringify(ids.slice().sort());
    atLate = sets.length ? sets[sets.length - 1] : [];
    ok.told = lines.some((l) => l.indexOf(late) >= 0 && /\b16\b/.test(l));
    /* CONTROL: one of the sixteen closes its door, and the seventeenth takes the place it frees. */
    K.markRelay(teamsFile, ids[5], { door: lead.public + ":" });
    await runner.sync(); await runner.idle();
    ok.freed = lastSet() === JSON.stringify(ids.filter((x) => x !== ids[5]).concat([late]).sort());
    /* Only the door closed is named as closed, in the set that gives its place away; a door left out for want of a place never is. */
    ok.namedOnce = JSON.stringify(shut.filter((x) => x.length)) === JSON.stringify([[ids[5]]]) && shut[shut.length - 1].length === 1;
    /* The door reopens: the service now holds the seventeenth's, so the reopened team, though older in the file, waits and is said. */
    const saidBefore = lines.length;
    K.markRelay(teamsFile, ids[5], { door: lead.public + ":" + "ab".repeat(16) });
    await runner.sync(); await runner.idle();
    ok.reopened = lastSet() === JSON.stringify(ids.filter((x) => x !== ids[5]).concat([late]).sort())
      && lines.slice(saidBefore).some((l) => l.indexOf(ids[5]) >= 0);
    /* Another computer under the same key holds a place: the door the service passed over is said and asked again at each sync until it is taken. */
    const other = ids[2], count = sets.length, lined = lines.length;
    runner.doorsAgain(); full = [other];
    await runner.sync(); await runner.idle();
    await runner.sync(); await runner.idle();
    full = [];
    await runner.sync(); await runner.idle();
    await runner.sync(); await runner.idle();
    ok.askedAgain = sets.length === count + 3 && sets.slice(count).every((x) => x.length === 16)
      && lines.slice(lined).filter((l) => l.indexOf(other) >= 0 && /\b16\b/.test(l)).length === 1;
    const num = (file, re) => { const m = fs.readFileSync(path.join(ROOT, file), "utf8").match(re); return m ? +m[1] : NaN; };
    ok.sameCap = num("src/relay.mjs", /const SERVICE_DOORS = (\d+);/) === num("service/licence/core.mjs", /const DOORS_PER_LEAD = (\d+)/);
  } catch (e) { err = String(e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e); }
  finally {
    if (runner) { try { await runner.stop(); } catch { /* down already */ } }
    globalThis.WebSocket = RealWS;
    if (was === undefined) delete process.env.ETIUDA_RELAY_ORIGIN; else process.env.ETIUDA_RELAY_ORIGIN = was;
  }
  check(!err && Object.values(ok).every((v) => v === true) && Object.keys(ok).length === 8,
    "rsm9c a seventeenth team never drops another team's door at the licence service: the sixteen set " + ok.first + ", still the same sixteen after"
    + " the seventeenth is made " + ok.kept + " (the set then held the seventeenth " + atLate.includes(late) + " and lacked " + ids.filter((x) => !atLate.includes(x)).length
    + " of the sixteen), the seventeenth left out is said " + ok.told + "; CONTROL: a door closed frees its place for it " + ok.freed + ", named as closed and no other " + ok.namedOnce + "; reopened, that"
    + " older team waits behind the door the service now holds, and is said " + ok.reopened + "; one the service passes over as full is said and asked again until taken " + ok.askedAgain + "; the cap is the service's DOORS_PER_LEAD " + ok.sameCap + " (" + sets.length + " sets)"
    + (err ? "; " + err : ""));
};

/* The test architect: "every relay request carries a timeout (`net.fetch` with an abort signal), so no cycle can
   hang". A fresh src/wire.cjs is loaded with electron answered by a stand-in whose fetch honours the signal, and the timers
   that file arms are run a hundred times faster for this leg alone, each delay it asks for recorded. */
LEGS.rs10t = async () => {
  const Module = nodeRequire("node:module"), at = path.join(ROOT, "src", "wire.cjs"), SPEED = 100;
  const realSet = globalThis.setTimeout, realClear = globalThis.clearTimeout;
  const aborted = () => Object.assign(new Error("aborted"), { name: "AbortError" });
  let answer = null;
  const signals = [];
  const net = { fetch: (url, init) => { signals.push(init && init.signal); return answer(init); } };
  /* Never answers: rejects only when its signal aborts. */
  const hang = (init) => new Promise((resolve, reject) => {
    if (init.signal.aborted) reject(aborted());
    init.signal.addEventListener("abort", () => reject(aborted()), { once: true });
  });
  /* A response whose body the case writes through `feed(controller)`, errored when the signal aborts. */
  const respond = (init, feed) => ({ status: 200, headers: { get: (n) => (n === "etiuda-blob" ? "seen" : null) },
    body: new ReadableStream({ start(c) {
      init.signal.addEventListener("abort", () => { try { c.error(aborted()); } catch { /* closed */ } }, { once: true });
      feed(c);
    } }) });
  const prior = nodeRequire.cache[at], load = Module._load;
  delete nodeRequire.cache[at];
  Module._load = function (req) { return req === "electron" ? { net } : load.apply(this, arguments); };
  let wire = null;
  try { wire = nodeRequire(at); } finally {
    Module._load = load;
    delete nodeRequire.cache[at];
    if (prior) nodeRequire.cache[at] = prior;
  }
  /* Only the timers src/wire.cjs arms are recorded and sped; any other in the process runs as it would. */
  let asked = [];
  const live = new Set();
  globalThis.setTimeout = function (fn, ms, ...a) {
    if (!/wire\.cjs/.test(String(new Error().stack))) return realSet(fn, ms, ...a);
    asked.push(ms);
    const h = realSet(() => { live.delete(h); fn(...a); }, Math.max(1, Math.round(ms / SPEED)));
    live.add(h);
    return h;
  };
  globalThis.clearTimeout = function (h) { live.delete(h); return realClear(h); };
  const run = async (body) => {
    asked = [];
    const t0 = Date.now();
    try { const r = await wire.relayRequest("POST", "https://etiuda.dev/relay/v1/t/x/blob", {}, body); return { r, ms: Date.now() - t0 }; }
    catch (e) { return { err: String(e && e.message || e), ms: Date.now() - t0 }; }
  };
  try {
    /* a. headers never come. */
    const upload = Buffer.alloc(64 * 1024, 7), wantA = 30000 + Math.ceil(upload.length * 1000 / 32768);
    answer = hang;
    const a = await run(upload);
    const sigA = signals[signals.length - 1];
    check(!!a.err && /did not answer within/.test(a.err) && asked[0] === wantA && asked.length === 1 && !!sigA && sigA.aborted,
      "rs10t a. a relay that never sends its headers is cut and the call throws (" + (a.err || "it completed") + ", " + a.ms + " ms at a"
      + " hundredth of the time); the bound asked " + asked.join(", ") + " ms, wanted " + wantA + " (30 s plus 64 KiB at 32 KiB/s);"
      + " the signal aborted " + !!(sigA && sigA.aborted));
    /* b. the headers come, then one chunk, then silence. */
    answer = (init) => Promise.resolve(respond(init, (c) => { c.enqueue(new Uint8Array([1, 2, 3])); }));
    const b = await run(Buffer.from("{}"));
    const sigB = signals[signals.length - 1], afterB = asked.slice(1);
    check(!!b.err && /did not answer within/.test(b.err) && afterB.length >= 2 && afterB.every((ms) => ms === 30000) && !!sigB && sigB.aborted,
      "rs10t b. a body that stops after one chunk is cut and the call throws (" + (b.err || "it completed") + ", " + b.ms + " ms at a"
      + " hundredth of the time); the bounds asked after the headers " + afterB.join(", ") + " ms, each wanted 30000; the signal aborted "
      + !!(sigB && sigB.aborted));
    /* c. a body that keeps moving: sixteen chunks a fifth of the idle bound apart, about three bounds in all. */
    const gap = Math.round(30000 / SPEED / 5), sent = [];
    for (let i = 0; i < 16; i++) sent.push(crypto.randomBytes(4096));
    answer = (init) => Promise.resolve(respond(init, (c) => {
      let i = 0;
      const next = () => { if (init.signal.aborted) return; if (i === sent.length) { c.close(); return; } c.enqueue(new Uint8Array(sent[i++])); realSet(next, gap); };
      realSet(next, gap);
    }));
    const c = await run(Buffer.from("{}"));
    const whole = Buffer.concat(sent), boundMs = 30000 / SPEED;
    check(!c.err && !!c.r && Buffer.compare(c.r.bytes, whole) === 0 && c.ms > boundMs * 2 && asked.slice(1).every((ms) => ms === 30000),
      "rs10t c. a body that keeps sending, a chunk every " + gap + " ms for " + c.ms + " ms in all against an idle bound of " + boundMs
      + " ms, completes with every byte: " + (c.err ? "threw " + c.err : (c.r.bytes.length + " of " + whole.length + " bytes, "
      + (Buffer.compare(c.r.bytes, whole) === 0 ? "the same" : "NOT the same"))));
    /* d. a quick answer. */
    answer = (init) => Promise.resolve(respond(init, (c) => { c.enqueue(new TextEncoder().encode("{\"ok\":true}")); c.close(); }));
    const d = await run(Buffer.from("{}"));
    check(!d.err && !!d.r && d.r.status === 200 && d.r.bytes.toString("utf8") === "{\"ok\":true}" && d.r.header("etiuda-blob") === "seen"
      && asked.length >= 1 && live.size === 0,
      "rs10t d. a quick answer completes (" + (d.err ? "threw " + d.err : d.r.status + " " + d.r.bytes.toString("utf8")) + ") and leaves "
      + live.size + " of its " + asked.length + " timers pending");
  } finally {
    globalThis.setTimeout = realSet;
    globalThis.clearTimeout = realClear;
    for (const h of live) realClear(h);
  }
};

/* A blob the relay was handed, opened under `key` as anyone holding that key would open it, its bytes `ct` in hand: its frame
   ({kind, path, body}) or null. No signature or floor is asked, as a bearer of the key would ask none. */
function opensWith(world, rt, key, rec, ct) {
  if (!ct || !key || ct.length < 17) return null;
  try {
    const aad = world.B.aadOf({ relayTeamId: rt, epoch: rec.epoch, id: rec.id, supersedes: rec.supersedes == null ? null : rec.supersedes,
      writerKeyId: rec.writer, counter: rec.counter });
    const d = crypto.createDecipheriv("aes-256-gcm", Buffer.from(key), Buffer.from(String(rec.nonce), "hex"), { authTagLength: 16 });
    d.setAAD(aad);
    d.setAuthTag(ct.subarray(ct.length - 16));
    return world.B.unframe(Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]));
  } catch { return null; }
}

/* The shell's own triggers (the test architect's condition 5): every leg above builds the runner with the watch
   off and syncs by hand. Here it is built as shell/main.js builds it, with the same seven options and nothing else, so the
   layer's defaults stand (the mirror's watch on, its poll timer); it is synced once, as the shell syncs at launch, and never
   again. A project is published into the mirror by Studio's own publishProject, and the edition must reach a desk of the
   team with no call into the runner after the publish. */
LEGS.rs12 = async () => {
  const S = await import("../src/studio.mjs");
  const world = await relayWorld(), lab = labDir("relay-rs12");
  const ud = path.join(lab, "studio-ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "studio-key.json");
  const lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  granted(keyAt, lead.public);
  const teamsFile = K.teamsFile(ud), vault = makeVault();
  const teamId = "t-" + hex(8), rt = Relay.relayId(), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(teamsFile, vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(teamsFile, teamId, rt, Relay.RELAY_URL);
  fs.mkdirSync(mirror, { recursive: true });
  const proj = (await S.newProject(path.join(lab, "projects"), "Lantern Quay", [{ code: "en", name: "English" }])).dir;
  const shelf = (await S.addTag(proj, "shelf", { en: "Openers" })).tag.id;
  const card = (await S.addCard(proj, shelf, "Warm opening", "Good day, and welcome to Lantern Quay.")).card.id;
  setFolder(proj, mirror);
  await relayTeamAt(proj, { key: keyAt, passphrase: labSecret(keyAt), teamId, teamKeys: K.teamKeysOf(teamsFile, vault) });
  const X = deskKeys();
  let team = withDesk((await heldTeam(mirror, { key: keyAt })).team, { id: X.keyId, key: X.pub, box: X.box.pub });
  team.roster.find((e) => e.desk.id === X.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, X.box.pub, teamId, 1, X.keyId);
  await writeTeam(mirror, withChannel(team, { kind: "relay", rt, url: Relay.RELAY_URL }, RING), { key: keyAt, passphrase: labSecret(keyAt) });
  const publish = (notes, now) => S.publishProject(proj, { notes, now, leadKey: keyAt, teamKeys: K.teamKeysOf(teamsFile, vault),
    key: keyAt, passphrase: labSecret(keyAt) });
  const pub1 = await publish("Edition one.", "2026-10-18T07:00:00.000Z");
  const t = world.transport("studio"), lines = [];
  const runner = trackRunner({ roots: GRANT_ROOTS, teamsFile, vault, keyFile: keyAt, secret: () => labSecret(keyAt), request: t.request, connect: t.connect,
    say: (l) => lines.push(l) });
  await runner.sync();
  const eds = () => { try { return fs.readdirSync(mirror).filter((n) => /\.ec$/i.test(n)).sort(); } catch { return []; } };
  const s = { rt, teamId, lead: { keyId: lead.keyId, public: lead.public } };
  const desk = deskOf(world, lab, s, "desk", X, new Map([[1, teamKey]]));
  desk.ch.start();
  const same = () => { const n = eds(); return n.length > 0 && n.every((f) => read(desk.mirror, f) === read(mirror, f)); };
  const first = await until(same, 20000);
  const before = eds().map((f) => read(mirror, f)).join("\n");
  await S.saveCard(proj, card, { body: { en: "Good day, and welcome to Lantern Quay. The lamps are lit at dusk." } });
  const pub2 = await publish("Edition two.", "2026-10-18T08:00:00.000Z");
  const moved = eds().map((f) => read(mirror, f)).join("\n") !== before;
  const sinceAt = Date.now();
  const second = moved && await until(same, 20000);
  const took = Date.now() - sinceAt;
  check(!!pub1 && !pub1.error && !!pub2 && !pub2.error && first && moved && second && world.foreign.length === 0,
    "rs12 the shell's own triggers: the runner built as shell/main.js builds it (the layer's defaults, the mirror's watch on) and synced once,"
    + " as at launch; edition one reaches the desk " + first + "; edition two, published by publishProject into the mirror " + moved + ", reaches"
    + " the desk with no call into the runner after it " + second + (second ? " in " + took + " ms" : "") + "; calls elsewhere " + world.foreign.length);
  await desk.ch.stop(); await runner.stop();
};

/* ---- slice 2, desk to lead: Studio reads the mirror as a share (board 900) ------------------------------------------- */

/* A desk file sealed for the team, the text the channel writes into the mirror. */
function sealFor(teamKey, teamId, epoch, inner) {
  return JSON.stringify(Engine.sealRules().sealCatalog(teamKey, teamId, epoch, JSON.stringify(inner))) + "\n";
}
/* An in-use file this Studio's listUses names, signed by the desk whose folder it sits in. */
function inUseDoc(desk, cat) {
  const doc = {
    format: 1, kind: "etiuda-in-use",
    desk: { id: desk.keyId, key: desk.pub, box: desk.box.pub, name: "Quay desk" },
    at: "2026-10-18T09:00:00.000Z",
    catalog: cat,
    sig: { alg: "Ed25519", keyId: desk.keyId },
  };
  doc.sig.value = crypto.sign(null, Engine.deskRules().branchSignedBytes(doc), desk.privateKey).toString("hex");
  return doc;
}
/* The statistics body the roster's key signs, the shape statsFor counts. */
function statsBody(desk, n, catalogId) {
  const obj = asSent({
    format: 1, kind: "etiuda-desk-stats", desk: "Quay desk", engine: "test",
    period: { from: "2026-10-01", to: "2026-10-07" }, sync: "2026-10-07 09:00",
    cards: [{ id: "c-quay", n: n, at: "2026-10-03" }],
    intents: [], misses: 0, langs: { en: 1 }, since: "2026-10-01", pairs: [],
    catalog: { id: catalogId || "quay-lamps", rev: 1 }, hash: "h-quay",
  });
  const out = Object.assign({}, obj, { sig: { alg: "Ed25519", keyId: desk.keyId } });
  out.sig.value = crypto.sign(null, Engine.statsRules().statsAnswerSignedBytes(out), desk.privateKey).toString("hex");
  return out;
}
function statsText(s, desk, body) {
  /* As the desk seals: to the team file's statistics box, else to the lead's box (the engine's statsSeal). */
  const env = Engine.statsRules().sealStatsLead(s.team.lead.stats || s.team.lead.box, s.team.id, s.lead.keyId, desk.keyId, JSON.stringify(body));
  return JSON.stringify(env) + "\n";
}
const twice = async (s) => { for (let i = 0; i < 2; i++) { await s.runner.sync(); await s.runner.idle(); } };
/* A published catalog of one card, and a desk's own edit of it, the shape the review queue reads. */
async function quayEdition(lab, folder) {
  const S = await import("../src/studio.mjs");
  const { ARCHIVE, CATALOG_IN_ARCHIVE, editionsIn } = await import("../src/publish.mjs");
  const src = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8");
  const E = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64") + "#rs2");
  const made = await S.newProject(path.join(lab, "projects"), "Quay lamps", [{ code: "en", name: "English" }]);
  const shelf = (await S.addTag(made.dir, "shelf", { en: "General" })).tag.id;
  const card = (await S.addCard(made.dir, shelf, "Lamp hours", "The lamps are lit at dusk.")).card.id;
  /* The edition is published aside and the project then pointed at `folder`: a catalog the team does not list goes out in the clear
     into no sealed team's place (board 962 stage 6, U1, src/publish.mjs clearRefused), and these legs read only its archived edition
     and the desks' files at `folder`. */
  const aside = path.join(lab, "quay-edition-aside");
  fs.mkdirSync(aside, { recursive: true });
  await setFolder(made.dir, aside);
  await S.publishProject(made.dir, { notes: "Edition 1.", now: "2026-10-18T09:00:00.000Z" });
  await setFolder(made.dir, folder);
  const eds = editionsIn(made.dir);
  const from = JSON.parse(fs.readFileSync(path.join(made.dir, ARCHIVE, eds[eds.length - 1], CATALOG_IN_ARCHIVE), "utf8"));
  const F = await Engine.format(), V = Engine.sigRules();
  const branch = (desk, words) => {
    const doc = JSON.parse(JSON.stringify(E.catalogToV2(E.catalogFromV2(JSON.parse(JSON.stringify(from))))));
    doc.cards.find((c) => c.id === card).body.en = words;
    doc.id = desk.keyId + "-" + sha(Buffer.from(String(from.id))).slice(0, 8);
    doc.rev = 2; doc.date = "2026-10-18"; doc.modified = true;
    doc.grew = { id: String(from.id), rev: Number(from.rev), sha: "sha256:" + sha(Buffer.from(V.v2SignedBytes(from))) };
    doc.desk = { id: desk.keyId, key: desk.pub, box: desk.box.pub, name: "Quay desk" };
    delete doc.hash; delete doc.sig;
    doc.hash = F.contentHash(doc);
    doc.sig = { alg: "Ed25519", keyId: desk.keyId };
    doc.sig.value = crypto.sign(null, Buffer.concat([Buffer.from("etiuda-desk-branch\n", "utf8"), Buffer.from(V.v2SignedBytes(doc))]),
      desk.privateKey).toString("hex");
    return JSON.stringify(doc, null, 1) + "\n";
  };
  return { S, made, from, card, branch };
}

LEGS.rs2u = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2u");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await twice(s);
  const Use = await import("../src/catalog-use.mjs");
  const { folderStamp } = await import("../src/team-watch.mjs");
  fs.mkdirSync(path.join(s.mirror, "desks", D.keyId), { recursive: true });
  let seen = false;
  const watch = Use.watchFolder(s.mirror, () => { seen = true; }, { settle: 40 });
  const before = folderStamp(s.mirror, new Map());
  const cat = { id: "quay-lamps", rev: 1, sha256: "sha256:" + "ab".repeat(32), title: "Quay lamps", signer: "lead", source: "file" };
  const rel = "desks/" + D.keyId + "/in-use.ec";
  const held = new Map([[1, s.teamKey]]);
  const desk = deskOf(world, lab, s, "desk", D, held);
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, rel, sealFor(s.teamKey, s.teamId, 1, inUseDoc(D, cat)));
  await settle(desk.ch); await twice(s);
  const row = Use.listUses({ folder: s.mirror, roster: [{ id: D.keyId, name: "Quay desk" }], projectId: "other-catalog",
    editions: [], teamKeys: { [s.teamId]: { 1: s.teamKey } } }).find((r) => r.id === D.keyId);
  const named = !!row && row.kind === "other" && row.title === "Quay lamps" && row.unread !== true;
  const stamped = await until(() => folderStamp(s.mirror, new Map()) !== before, 25000);
  const watched = await until(() => seen, 25000);
  watch.close();
  check(named && stamped && watched,
    "rs2u a desk's in-use file written through the channel is named from the mirror as from a share: title "
    + (row && row.title) + " kind " + (row && row.kind) + " unread " + (row ? row.unread : "no row")
    + "; the desks watch sees it " + stamped + "; watchFolder sees it " + watched);
  await s.runner.stop(); await desk.ch.stop();
};

LEGS.rs2a = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2a");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await twice(s);
  const quay = await quayEdition(lab, s.mirror);
  const pin = Engine.deskRules().signedSha(quay.from);
  const open = unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt));
  const lead = { keyId: open.keyId, public: open.public, privateKey: open.privateKey };
  const Use = await import("../src/catalog-use.mjs");
  const ask2a = Use.buildAsk({ desk: D.keyId, sha256: pin, lead });
  Use.writeAsk(s.mirror, D.keyId, ask2a);
  const rel = "desks/" + D.keyId + "/catalog-answer.ec";
  const inner = signedAnswer(D, ask2a.id, s.teamId, pin, quay.from);
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, rel, sealFor(s.teamKey, s.teamId, 1, inner));
  await settle(desk.ch); await twice(s);
  const due = Use.answersDue(s.mirror, { [s.teamId]: { 1: s.teamKey } }, {}, { lead, roster: [D.keyId], team: s.teamId, epoch: 1,
    catalogs: [String(quay.from.id)], content: null, deskKeys: { [D.keyId]: D.pub } });
  let landed = null, landErr = "";
  try {
    landed = due[0] ? await quay.S.landCatalog(path.join(lab, "brought"), due[0].catalog, path.join(lab, "temp"),
      { title: due[0].title || "Quay lamps", desk: "Quay desk", lang: "en" }) : null;
  } catch (e) { landErr = String(e && e.message || e); }
  const imported = !!landed && !!landed.dir && fs.existsSync(landed.dir);
  check(due.length === 1 && due[0].sha256 === pin && imported,
    "rs2a a desk's answer written through the channel is imported from the mirror as from a share: due " + due.length
    + ", pin " + (due[0] && due[0].sha256 === pin) + ", project " + imported + (landErr ? " (" + landErr + ")" : ""));
  await s.runner.stop(); await desk.ch.stop();
};

LEGS.rs2t = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2t");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await twice(s);
  const S = await import("../src/studio.mjs");
  /* The desk answers about this project's own catalog, by its id, as a desk on it does. */
  const made = await S.newProject(path.join(lab, "projects"), "Quay lamps", [{ code: "en", name: "English" }]), proj = made.dir;
  setFolder(proj, s.mirror);
  const rel = "desks/" + D.keyId + "/stats.estat";
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, rel, statsText(s, D, statsBody(D, 4, made.draft.id)));
  await settle(desk.ch); await twice(s);
  const opts = { key: s.keyAt, passphrase: labSecret(s.keyAt) };
  const got = await S.statsFor(proj, opts);
  const counted = got.live && got.live.n === 1 && (got.rows || []).length === 1;
  const other = deskKeys();
  const forged = statsBody(D, 4, made.draft.id);
  forged.sig.value = crypto.sign(null, Engine.statsRules().statsAnswerSignedBytes(forged), other.privateKey).toString("hex");
  put(s.mirror, rel, statsText(s, D, forged));
  const stranger = await S.statsFor(proj, opts);
  const notCounted = stranger.live && stranger.live.n === 0 && (stranger.rows || []).length === 0;
  check(!!s.team.lead.box && counted && notCounted,
    "rs2t a desk's statistics written through the channel are counted from the mirror under the roster's key: live "
    + (got.live && got.live.n) + " rows " + (got.rows || []).length + " (refusal " + got.refusal + "); a file signed by another key is not counted, live "
    + (stranger.live && stranger.live.n) + " rows " + (stranger.rows || []).length + ")");
  await s.runner.stop(); await desk.ch.stop();
};

LEGS.rs2e = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2e");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await twice(s);
  const quay = await quayEdition(lab, s.mirror);
  const rel = "desks/" + D.keyId + "/quay-lamps.ec";
  const text = quay.branch(D, "The lamps are lit at dusk, and again at four.");
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, rel, text);
  await settle(desk.ch); await twice(s);
  const row = (await quay.S.listProposals(quay.made.dir)).proposals.find((p) => String(p.file).split(path.sep).join("/").endsWith(rel));
  check(read(s.mirror, rel) === text && !!row && row.ok && !row.removed,
    "rs2e a desk's own edit written through the channel is a review row read from the mirror as from a share: arrived "
    + (read(s.mirror, rel) === text) + ", row " + !!(row && row.ok));
  await s.runner.stop(); await desk.ch.stop();
};

LEGS.rs2d = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2d");
  const lines = [];
  const D = deskKeys(), other = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true, say: (l) => lines.push(l) });
  const sync = async () => { await twice(s); };
  await sync();
  const rel = "desks/" + D.keyId + "/in-use.ec";
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  const cat = { id: "quay-lamps", rev: 1, sha256: "sha256:" + "ab".repeat(32), title: "Quay lamps", signer: "lead", source: "file" };
  put(desk.mirror, rel, sealFor(s.teamKey, s.teamId, 1, inUseDoc(D, cat)));
  await settle(desk.ch); await sync();
  const first = world.blobsBy(s.rt, D.keyId).filter((b) => !b.del);
  const stash = first.length ? world.recordOf(s.rt, first[0].id) : null;
  const cat2 = Object.assign({}, cat, { rev: 2, title: "Quay lamps, later" });
  put(desk.mirror, rel, sealFor(s.teamKey, s.teamId, 1, inUseDoc(D, cat2)));
  await settle(desk.ch); await sync();
  const kept = read(s.mirror, rel);
  world.store(s.rt).del("tomb:" + stash.rec.id);
  world.inject(s.rt, Object.assign({}, stash.rec), stash.ct);
  await sync();
  const replayKept = read(s.mirror, rel) === kept;
  const replaySaid = lines.some((l) => l.indexOf(world.B.REASONS["replay-counter"]) >= 0);
  const misplaced = "desks/" + other.keyId + "/in-use.ec";
  const rec = JSON.parse(fs.readFileSync(s.mirror + ".json", "utf8")).applied[rel];
  const bad = world.B.seal({ relayTeamId: s.rt, epoch: 1, teamKey: s.teamKey, writer: { keyId: D.keyId, privateKey: D.privateKey },
    path: misplaced, body: "{\"misplaced\":1}\n", counter: rec.counter + 1, place: "desk:" + D.keyId, kind: "file" });
  world.inject(s.rt, { id: bad.id, supersedes: null, epoch: 1, writer: D.keyId, counter: bad.counter, del: false, sig: bad.signature,
    nonce: bad.nonce, place: "desk:" + D.keyId }, bad.ciphertext);
  await sync();
  const misplacedKept = read(s.mirror, misplaced) === null;
  const misplacedSaid = lines.some((l) => l.indexOf(world.B.REASONS["outside-place"]) >= 0);
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: D.keyId, secret: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, next.team.epoch, next.teamKey);
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  await sync();
  const goneBody = "{\"note\":\"sent after the removal\"}\n";
  const gone = world.B.seal({ relayTeamId: s.rt, epoch: 1, teamKey: s.teamKey, writer: { keyId: D.keyId, privateKey: D.privateKey },
    path: rel, body: goneBody, counter: rec.counter + 2, place: "desk:" + D.keyId, kind: "file" });
  world.inject(s.rt, { id: gone.id, supersedes: null, epoch: 1, writer: D.keyId, counter: gone.counter, del: false, sig: gone.signature,
    nonce: gone.nonce, place: "desk:" + D.keyId }, gone.ciphertext);
  await sync();
  const removedKept = read(s.mirror, rel) !== goneBody && read(s.mirror, rel) === kept;
  const removedSaid = lines.some((l) => l.indexOf(world.B.REASONS.removed) >= 0);
  const Use = await import("../src/catalog-use.mjs");
  const shown = Use.listUses({ folder: s.mirror, roster: [], projectId: "other", editions: [], teamKeys: { [s.teamId]: { 1: s.teamKey } } });
  const open = unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt));
  const lead = { keyId: open.keyId, public: open.public, privateKey: open.privateKey };
  const ansCat = { format: 2, id: "quay-lamps", rev: 1, name: "Quay lamps", cards: [{ id: "c-lamp" }] };
  const pin = Engine.deskRules().signedSha(ansCat);
  const ask2d = Use.buildAsk({ desk: D.keyId, sha256: pin, lead });
  const ans = signedAnswer(D, ask2d.id, s.teamId, pin, ansCat);
  const env1 = sealFor(s.teamKey, s.teamId, 1, ans), env2 = sealFor(s.teamKey, s.teamId, 1, ans);
  const ansRel = "desks/" + D.keyId + "/catalog-answer.ec";
  put(s.mirror, ansRel, env1);
  Use.writeAsk(s.mirror, D.keyId, ask2d);
  const judged2d = { team: s.teamId, epoch: next.team.epoch, catalogs: ["quay-lamps"], content: null, deskKeys: {} };
  const removedRec = { [D.keyId]: { key: D.pub, at: Date.now(), epoch: next.team.epoch, files: { [ansRel]: sha(Buffer.from(env1, "utf8")) } } };
  const keys = { [s.teamId]: { 1: s.teamKey, 2: next.teamKey } };
  const snapshotDue = Use.answersDue(s.mirror, keys, {}, Object.assign({ lead, roster: [], removed: removedRec }, judged2d)).length;
  put(s.mirror, ansRel, env2);
  const laterDue = Use.answersDue(s.mirror, keys, {}, Object.assign({ lead, roster: [], removed: removedRec }, judged2d)).length;
  const sealsDiffer = sha(Buffer.from(env1, "utf8")) !== sha(Buffer.from(env2, "utf8"));
  check(replayKept && replaySaid && misplacedKept && misplacedSaid && removedKept && removedSaid && shown.length === 0
    && sealsDiffer && snapshotDue === 1 && laterDue === 0,
    "rs2d a replayed file is dropped and said " + replaySaid + " (newer kept " + replayKept + "); a misplaced file is dropped and said "
    + misplacedSaid + " (absent " + misplacedKept + "); a removed desk's file is dropped and said " + removedSaid + " (kept the earlier "
    + removedKept + "); the loaded roster no longer shows the desk " + (shown.length === 0) + "; an answer stored while trusted is still owed "
    + (snapshotDue === 1) + " and one sealed again after is not " + (laterDue === 0) + " (seals differ " + sealsDiffer + ")");
  await s.runner.stop(); await desk.ch.stop();
};

/* Board 911: one catch-up of the mirror, waited out, before an epoch move that drops a desk. */
const CATCH_UP_EN = "Studio is offline, so the statistics may leave out what this team member sent since Studio last caught up with it.";
const CATCH_UP_PL = "Studio nie ma połączenia, więc w statystykach może zabraknąć tego, co przyszło od tego członka zespołu, odkąd Studio ostatnio pobrało jego dane.";
LEGS.rs911 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs911");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await twice(s);
  const rel = "desks/" + D.keyId + "/in-use.ec";
  const body = "{\"note\":\"stored while trusted\"}\n";
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  put(desk.mirror, rel, body);
  await settle(desk.ch);
  const absent = read(s.mirror, rel) === null;
  const up = await Relay.catchUpBeforeMove(s.runner, s.teamId);
  const taken = absent && up && up.ok === true && up.offline === false && read(s.mirror, rel) === body;
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: D.keyId, secret: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, next.team.epoch, next.teamKey);
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  K.markRemoved(s.teamsFile, s.teamId, { id: D.keyId, key: D.pub }, Date.now(), next.team.epoch, deskSnapshot(s.mirror, D.keyId));
  const counted = (removedHeld(s.mirror, K.removedOf(s.teamsFile, s.teamId))[D.keyId] || {})[rel] === sha(Buffer.from(body, "utf8"));
  const rec = JSON.parse(fs.readFileSync(s.mirror + ".json", "utf8")).applied[rel];
  const later = "{\"note\":\"sent after the removal\"}\n";
  const gone = world.B.seal({ relayTeamId: s.rt, epoch: 1, teamKey: s.teamKey, writer: { keyId: D.keyId, privateKey: D.privateKey },
    path: rel, body: later, counter: rec.counter + 1, place: "desk:" + D.keyId, kind: "file" });
  world.inject(s.rt, { id: gone.id, supersedes: null, epoch: 1, writer: D.keyId, counter: gone.counter, del: false, sig: gone.signature,
    nonce: gone.nonce, place: "desk:" + D.keyId }, gone.ciphertext);
  await twice(s);
  const keptAfter = read(s.mirror, rel) === body;
  const E = deskKeys();
  const labB = labDir("relay-rs911-off");
  const b = await studioLead(world, labB, { roster: [E], wraps: true });
  await twice(b);
  const relB = "desks/" + E.keyId + "/in-use.ec";
  const late = "{\"note\":\"sent while the lead was offline\"}\n";
  const deskB = deskOf(world, labB, b, "off", E, new Map([[1, b.teamKey]]));
  deskB.ch.start(); await settle(deskB.ch);
  put(deskB.mirror, relB, late);
  await settle(deskB.ch);
  b.t.down = true;
  const down = await Relay.catchUpBeforeMove(b.runner, b.teamId);
  const missed = read(b.mirror, relB) === null;
  const said = !!down && down.offline === true && down.said === CATCH_UP_EN && down.saidPl === CATCH_UP_PL;
  const hb = await heldTeam(b.mirror, { key: b.keyAt });
  const nextB = await newEpoch(hb.team, { key: b.keyAt, remove: E.keyId, secret: labSecret(b.keyAt) });
  K.keepTeamKey(b.teamsFile, b.vault, b.teamId, nextB.team.epoch, nextB.teamKey);
  await writeTeam(b.mirror, nextB.team, { key: b.keyAt, passphrase: labSecret(b.keyAt) });
  const moved = nextB.team.epoch >= 2 && !(nextB.team.roster || []).some((e) => e && e.desk && e.desk.id === E.keyId);
  K.markRemoved(b.teamsFile, b.teamId, { id: E.keyId, key: E.pub }, Date.now(), nextB.team.epoch, deskSnapshot(b.mirror, E.keyId));
  const notCounted = !((removedHeld(b.mirror, K.removedOf(b.teamsFile, b.teamId))[E.keyId] || {})[relB]);
  const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const from = shell.indexOf("answer(\"studio:member-remove\"");
  const handler = shell.slice(from, shell.indexOf("answer(\"studio:", from + 30));
  const ordered = handler.indexOf("catchUpBeforeMove") >= 0 && handler.indexOf("catchUpBeforeMove") < handler.indexOf("thread.call(\"removeMember\"");
  const { loadPage } = await import("./page-stand-in.mjs");
  const paintRemoval = async (lang) => {
    const home = loadPage({ api: { memberRemove: async () => ({ removed: true, folder: "C:/quay", file: "ours", requests: [],
      catchUpSaid: CATCH_UP_EN, team: { id: "t-quay", epoch: 2, relay: true, roster: [], sealed: true } }) }, uiLang: lang });
    const P = home.page;
    Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
      project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
      host: { tour: { offered: true } },
      screen: "projects", home: "team", teamDir: "C:/quay", cover: "team", teamWant: "remove",
      memberGoing: D.keyId, err: null, dkNote: null, q: "",
      desks: { team: { id: "t-quay", epoch: 1, relay: true, roster: [{ id: D.keyId, name: "Quay desk" }], sealed: true },
        folder: "C:/quay", requests: [], file: "ours" } });
    await P.ACTS["do-member-remove"]();
    return home.node("#main").innerHTML;
  };
  const en = await paintRemoval("en"), pl = await paintRemoval("pl");
  const painted = en.indexOf(CATCH_UP_EN) >= 0 && pl.indexOf(CATCH_UP_PL) >= 0 && pl.indexOf(CATCH_UP_EN) < 0;
  /* A session still held while the relay answers 503 is not a catch-up that finished (F-omega1). The move goes
     ahead, the file the desk stored while trusted is not in the mirror and is not counted, and the lead is told. */
  const heldAnswer = async (label, which) => {
    const H = deskKeys();
    const labH = labDir("relay-rs911-" + label);
    const h = await studioLead(world, labH, { roster: [H], wraps: true });
    await twice(h);
    const relH = "desks/" + H.keyId + "/in-use.ec";
    const bodyH = "{\"note\":\"stored while trusted, " + label + " held\"}\n";
    const deskH = deskOf(world, labH, h, "held-" + label, H, new Map([[1, h.teamKey]]));
    try {
      deskH.ch.start(); await settle(deskH.ch);
      put(deskH.mirror, relH, bodyH);
      await settle(deskH.ch);
      const absent = read(h.mirror, relH) === null;
      h.t.answer = (method, url) => {
        const u = String(url);
        const list = which === "list" && method === "GET" && /\/since\/\d+$/.test(u);
        const blob = which === "blob" && method === "GET" && /\/b\/[0-9a-f]{32}$/.test(u);
        if (!list && !blob) return null;
        return { status: 503, header: () => null, bytes: Buffer.from("{\"error\":\"busy\"}") };
      };
      const up = await Relay.catchUpBeforeMove(h.runner, h.teamId);
      const missedH = read(h.mirror, relH) === null;
      const told = !!up && up.ok === false && up.offline === true && up.said === CATCH_UP_EN && up.saidPl === CATCH_UP_PL;
      /* Stop while the hold is still on, so a late cycle cannot fetch the file before the snapshot. */
      await h.runner.stop(); await deskH.ch.stop();
      h.t.answer = null;
      const held = await heldTeam(h.mirror, { key: h.keyAt });
      const nextH = await newEpoch(held.team, { key: h.keyAt, remove: H.keyId, secret: labSecret(h.keyAt) });
      K.keepTeamKey(h.teamsFile, h.vault, h.teamId, nextH.team.epoch, nextH.teamKey);
      await writeTeam(h.mirror, nextH.team, { key: h.keyAt, passphrase: labSecret(h.keyAt) });
      const movedH = nextH.team.epoch >= 2 && !(nextH.team.roster || []).some((e) => e && e.desk && e.desk.id === H.keyId);
      K.markRemoved(h.teamsFile, h.teamId, { id: H.keyId, key: H.pub }, Date.now(), nextH.team.epoch, deskSnapshot(h.mirror, H.keyId));
      const notCountedH = !((removedHeld(h.mirror, K.removedOf(h.teamsFile, h.teamId))[H.keyId] || {})[relH]);
      return { absent, missed: missedH, told, moved: movedH, notCounted: notCountedH };
    } finally {
      h.t.answer = null;
      await h.runner.stop(); await deskH.ch.stop();
    }
  };
  const listHeld = await heldAnswer("list", "list");
  const blobHeld = await heldAnswer("blob", "blob");
  const heldOk = listHeld.absent && listHeld.missed && listHeld.told && listHeld.moved && listHeld.notCounted
    && blobHeld.absent && blobHeld.missed && blobHeld.told && blobHeld.moved && blobHeld.notCounted;
  /* The first GET of the listed blob answers 401 and the retry is let through. The channel reopens the session and
     fetches the blob; that catch-up finished, so there is no sentence. */
  const H401 = deskKeys();
  const lab401 = labDir("relay-rs911-401");
  const h401 = await studioLead(world, lab401, { roster: [H401], wraps: true });
  await twice(h401);
  const rel401 = "desks/" + H401.keyId + "/in-use.ec";
  const body401 = "{\"note\":\"stored while trusted, one refusal then served\"}\n";
  const desk401 = deskOf(world, lab401, h401, "once", H401, new Map([[1, h401.teamKey]]));
  let refused401 = 0, passed401 = 0, up401 = null, arrived401 = false;
  try {
    desk401.ch.start(); await settle(desk401.ch);
    put(desk401.mirror, rel401, body401);
    await settle(desk401.ch);
    h401.t.answer = (method, url) => {
      if (!(method === "GET" && /\/b\/[0-9a-f]{32}$/.test(String(url)))) return null;
      if (refused401 === 0) {
        refused401 += 1;
        return { status: 401, header: () => null, bytes: Buffer.from("{\"error\":\"lapsed\"}") };
      }
      passed401 += 1;
      return null;
    };
    up401 = await Relay.catchUpBeforeMove(h401.runner, h401.teamId);
    arrived401 = read(h401.mirror, rel401) === body401;
  } finally {
    h401.t.answer = null;
    await h401.runner.stop(); await desk401.ch.stop();
  }
  const retried = refused401 === 1 && passed401 >= 1 && arrived401 && !!up401 && up401.ok === true && up401.offline === false
    && !up401.said && !up401.saidPl;
  check(taken && counted && keptAfter && missed && said && moved && notCounted && ordered && painted && heldOk && retried,
    "rs911 before a move that drops a desk, one catch-up takes what it stored while trusted " + taken + " and that copy is counted "
    + counted + " (a later file stays out " + keptAfter + "); offline the move goes ahead " + moved + " and what was missed is not counted "
    + (missed && notCounted) + "; the lead is told, in English and in Polish, " + said + ", and the desks screen says it " + painted
    + "; the catch-up is before the removal " + ordered
    + "; a since list answered 503 is not a catch-up " + listHeld.told + " (absent " + listHeld.absent + ", missed " + listHeld.missed
    + ", move " + listHeld.moved + ", not counted " + listHeld.notCounted + ")"
    + "; a listed blob answered 503 is not a catch-up " + blobHeld.told + " (absent " + blobHeld.absent + ", missed " + blobHeld.missed
    + ", move " + blobHeld.moved + ", not counted " + blobHeld.notCounted + ")"
    + "; a listed blob answered 401, then let through, is a catch-up " + retried
    + " (ok " + !!(up401 && up401.ok === true) + ", no sentence " + !(up401 && (up401.said || up401.saidPl))
    + ", arrived " + arrived401 + ", first 401 " + (refused401 === 1) + ", retry let through " + (passed401 >= 1) + ")");
  /* Two files of one desk on one since page. The second blob is answered 503, so the catch-up did not finish. */
  const Htwo = deskKeys();
  const labTwo = labDir("relay-rs911-two");
  const htwo = await studioLead(world, labTwo, { roster: [Htwo], wraps: true });
  await twice(htwo);
  const deskTwo = deskOf(world, labTwo, htwo, "two", Htwo, new Map([[1, htwo.teamKey]]));
  let getsTwo = 0, upTwo = null;
  try {
    deskTwo.ch.start(); await settle(deskTwo.ch);
    put(deskTwo.mirror, "desks/" + Htwo.keyId + "/in-use.ec", "{\"note\":\"one\"}\n");
    put(deskTwo.mirror, "desks/" + Htwo.keyId + "/catalog-answer.ec", "{\"note\":\"two\"}\n");
    await settle(deskTwo.ch);
    htwo.t.answer = (method, url) => {
      if (method !== "GET" || !/\/b\/[0-9a-f]{32}$/.test(String(url))) return null;
      getsTwo += 1;
      if (getsTwo !== 2) return null;
      return { status: 503, header: () => null, bytes: Buffer.from("{\"error\":\"busy\"}") };
    };
    upTwo = await Relay.catchUpBeforeMove(htwo.runner, htwo.teamId);
  } finally {
    htwo.t.answer = null;
    await htwo.runner.stop(); await deskTwo.ch.stop();
  }
  const twoBusy = getsTwo >= 2 && !!upTwo && upTwo.ok === false && upTwo.offline === true;
  /* The 401 case above reopens the session between a blob and its retry, and that walker steps over the hello. This
     case reopens the session before the since page: the pinned channel keeps a session for 25 minutes, so a clock
     moved past that makes the catch-up's own index step past the hello and the session, and the catch-up still returns. */
  const Hre = deskKeys();
  const labRe = labDir("relay-rs911-reopen");
  const hre = await studioLead(world, labRe, { roster: [Hre], wraps: true });
  await twice(hre);
  const relRe = "desks/" + Hre.keyId + "/in-use.ec";
  const bodyRe = "{\"note\":\"stored while trusted, session reopened\"}\n";
  const deskRe = deskOf(world, labRe, hre, "reopen", Hre, new Map([[1, hre.teamKey]]));
  let upRe = null, arrivedRe = false, helloAt = -1, sessionAt = -1, sinceAt = -1;
  try {
    deskRe.ch.start(); await settle(deskRe.ch);
    put(deskRe.mirror, relRe, bodyRe);
    await settle(deskRe.ch);
    const mark = hre.t.log.length;
    hre.setClock(Date.now() + 26 * 60 * 1000);
    upRe = await Relay.catchUpBeforeMove(hre.runner, hre.teamId);
    const noted = hre.t.log.slice(mark);
    const at = (name) => noted.findIndex((line) => line === "POST " + name || (line.startsWith("POST ") && line.endsWith("/" + name)));
    helloAt = at("hello");
    sessionAt = at("session");
    sinceAt = noted.findIndex((line) => /^GET since\/\d+$/.test(line) || /\/since\/\d+$/.test(line));
    arrivedRe = read(hre.mirror, relRe) === bodyRe;
  } finally {
    await hre.runner.stop(); await deskRe.ch.stop();
  }
  const reopened = !!upRe && upRe.ok === true && upRe.offline === false && arrivedRe
    && helloAt >= 0 && sessionAt > helloAt && sinceAt > sessionAt;
  check(twoBusy && reopened,
    "rs911 two of a desk's files listed, the second blob answered 503, is not a catch-up " + twoBusy
    + " (fetches " + getsTwo + ", " + JSON.stringify(upTwo && { ok: upTwo.ok, offline: upTwo.offline }) + ")"
    + "; a session reopened before the since page still returns " + reopened
    + " (hello " + helloAt + ", session " + sessionAt + ", since " + sinceAt
    + ", ok " + !!(upRe && upRe.ok === true) + ", arrived " + arrivedRe + ")");
  /* THE NEW CLIENT'S ORDER (engine 7f52282d, channel.cjs catchUp, holdListed, landLater, relistHeld): a desk's file a since page
     names is held unfetched, the list is read until a page names nothing more, and only then is each held file fetched; a held
     file leaves the held list only where it landed, was refused, or the relay said it is gone. Each scene is one catch-up before a
     move, read beside that client's own calls (the lab transport's log): what Studio cannot show was taken is not a catch-up, in
     any order of calls. */
  const busy = () => ({ status: 503, header: () => null, bytes: Buffer.from("{\"error\":\"busy\"}") });
  const blobOf = (u) => { const m = /\/b\/([0-9a-f]{32})$/.exec(String(u)); return m ? m[1] : ""; };
  const sinceOf = (u) => { const m = /\/since\/(\d+)$/.exec(String(u)); return m ? Number(m[1]) : -1; };
  const sinceLines = (log) => log.map((l, i) => (/^GET since\/\d+$/.test(l) ? i : -1)).filter((i) => i >= 0);
  const firstBlob = (log, id) => log.findIndex((l) => (id ? l === "GET b/" + id : /^GET b\/[0-9a-f]{32}$/.test(l)));
  /* The relay's own answer to a since call cut to its first row, so a list of two files is read as two pages and an empty one. */
  const pageOfOne = async (method, url, headers) => {
    const res = await world.relayFetch(url, { method, headers });
    const bytes = Buffer.from(await res.arrayBuffer());
    let list = null;
    try { list = JSON.parse(bytes.toString("utf8")); } catch { list = null; }
    if (res.status !== 200 || !Array.isArray(list)) return { status: res.status, header: (n) => res.headers.get(n), bytes };
    return { status: 200, header: (n) => res.headers.get(n), bytes: Buffer.from(JSON.stringify(list.slice(0, 1)), "utf8"), first: list[0] };
  };
  const scene = async (label, files, o) => {
    const x = o || {};
    const W = deskKeys(), labW = labDir("relay-rs911-" + label);
    const w = await studioLead(world, labW, { roster: [W], wraps: true });
    await twice(w);
    const deskW = deskOf(world, labW, w, label, W, new Map([[1, w.teamKey]]));
    const rels = files.map((f) => "desks/" + W.keyId + "/" + f);
    try {
      deskW.ch.start(); await settle(deskW.ch);
      rels.forEach((rel, i) => put(deskW.mirror, rel, "{\"note\":\"" + label + " " + (i + 1) + "\"}\n"));
      await settle(deskW.ch);
      if (x.before) await x.before(w, W);
      const absent = rels.every((rel) => read(w.mirror, rel) === null);
      const mark = w.t.log.length;
      w.t.answer = x.answer ? x.answer(w, W) : null;
      const up = await Relay.catchUpBeforeMove(w.runner, w.teamId);
      const ch = w.chan(), held = ch && ch.program ? ch.program.later().length : -1;
      /* Stopped while the answer is still given, so no later cycle fetches what this catch-up did not. */
      await w.runner.stop(); await deskW.ch.stop();
      return { absent, held, log: w.t.log.slice(mark), arrived: rels.map((rel) => read(w.mirror, rel) !== null),
        ok: !!up && up.ok === true && up.offline === false && !up.said && !up.saidPl,
        told: !!up && up.ok === false && up.offline === true && up.said === CATCH_UP_EN && up.saidPl === CATCH_UP_PL };
    } finally {
      w.t.answer = null;
      await w.runner.stop(); await deskW.ch.stop();
    }
  };
  /* A held file fetched once the list is read whole, answered 503. */
  const afterLast = await scene("late", ["in-use.ec"], { answer: () => (method, url) => (method === "GET" && blobOf(url) ? busy() : null) });
  const lateAt = firstBlob(afterLast.log), lateSince = sinceLines(afterLast.log);
  const lateOrder = lateSince.length >= 2 && lateAt > lateSince[lateSince.length - 1];
  check(afterLast.told && afterLast.absent && !afterLast.arrived[0] && lateOrder,
    "rs911 a desk's file held by the catch-up and fetched after its last page, answered 503, is not a catch-up " + afterLast.told
    + " (fetched after the last page " + lateOrder + ", absent before " + afterLast.absent + ", still absent " + !afterLast.arrived[0] + ")");
  /* Two files of a desk on two pages of the list, the second page's file answered 503. */
  const pageIds = [];
  const paged = await scene("pages", ["in-use.ec", "catalog-answer.ec"], { answer: () => async (method, url, headers) => {
    if (method === "GET" && sinceOf(url) >= 0) {
      const r = await pageOfOne(method, url, headers);
      pageIds.push(r.first && r.first.meta ? String(r.first.meta.id) : "");
      return r;
    }
    return method === "GET" && blobOf(url) && blobOf(url) === pageIds[1] ? busy() : null;
  } });
  const twoPages = pageIds.length >= 3 && !!pageIds[0] && !!pageIds[1] && pageIds[0] !== pageIds[1];
  const secondAsked = firstBlob(paged.log, pageIds[1]) > sinceLines(paged.log).pop();
  check(paged.told && paged.absent && twoPages && secondAsked && paged.arrived.filter(Boolean).length <= 1,
    "rs911 a list of more than one page, the second page's file answered 503, is not a catch-up " + paged.told
    + " (pages " + pageIds.length + ", two files on two pages " + twoPages + ", the second fetched after the last page " + secondAsked
    + ", arrived " + paged.arrived.filter(Boolean).length + " of 2)");
  /* The list's first page served, every since page after it answered 503: no good page follows. */
  let sinceCalls = 0;
  const cut = await scene("since-late", ["in-use.ec"], { answer: () => (method, url) => {
    if (!(method === "GET" && sinceOf(url) >= 0)) return null;
    sinceCalls += 1;
    return sinceCalls >= 2 ? busy() : null;
  } });
  check(cut.told && cut.absent && !cut.arrived[0] && sinceCalls >= 2,
    "rs911 CONTROL: a since page answered 503 with no good page after it is not a catch-up " + cut.told
    + " (since pages " + sinceCalls + ", absent before " + cut.absent + ", still absent " + !cut.arrived[0] + ")");
  /* A file the channel still holds at idle, every call of the catch-up answered 200: held by an earlier catch-up whose fetch was
     answered 503, then served without its description while the relay's list read again no longer names it at its place, so the
     channel keeps it held (channel.cjs landLater, its stay) and the wire shows nothing missed. */
  let heldRow = null, heldServed = 0;
  const idle = await scene("held-idle", ["in-use.ec"], {
    before: async (w, W) => {
      w.t.answer = (method, url) => (method === "GET" && blobOf(url) ? busy() : null);
      await Relay.catchUpBeforeMove(w.runner, w.teamId);
      w.t.answer = null;
      heldRow = world.blobsBy(w.rt, W.keyId)[0] || null;
    },
    answer: () => async (method, url, headers) => {
      if (!heldRow || method !== "GET") return null;
      if (blobOf(url) === heldRow.id) {
        heldServed += 1;
        const res = await world.relayFetch(url, { method, headers });
        return { status: res.status, header: () => null, bytes: Buffer.from(await res.arrayBuffer()) };
      }
      return sinceOf(url) === heldRow.seq - 1 ? { status: 200, header: () => null, bytes: Buffer.from("[]", "utf8") } : null;
    } });
  check(idle.told && idle.absent && !idle.arrived[0] && heldServed >= 1 && idle.held >= 1,
    "rs911 a file the channel still holds at idle, with no call of the catch-up answered anything but 200, is not a catch-up " + idle.told
    + " (served without its description " + heldServed + ", held at idle " + idle.held + ", absent before " + idle.absent
    + ", still absent " + !idle.arrived[0] + ")");
  /* CONTROL: a file the relay lists from a writer the team does not name is fetched on its own page, not held; answered 503. */
  let strayId = "";
  const stray = await scene("stranger", [], {
    before: async (w) => {
      strayId = hex(16);
      world.inject(w.rt, { id: strayId, supersedes: null, epoch: 1, writer: "k-" + hex(8), counter: 1, del: false, sig: hex(64),
        nonce: hex(12) }, crypto.randomBytes(64));
    },
    answer: () => (method, url) => (method === "GET" && blobOf(url) === strayId ? busy() : null) });
  const strayAt = firstBlob(stray.log, strayId);
  const onItsPage = strayAt > 0 && /^GET since\/\d+$/.test(stray.log[strayAt - 1]);
  check(stray.told && onItsPage && stray.held === 0,
    "rs911 CONTROL: a listed file fetched on its own page, not held, answered 503, is not a catch-up " + stray.told
    + " (fetched right after its page " + onItsPage + ", held at idle " + stray.held + ")");
  /* CONTROL: an ordinary whole catch-up through the new client. */
  const whole = await scene("whole", ["in-use.ec", "catalog-answer.ec"]);
  const wholeSince = sinceLines(whole.log), wholeAt = firstBlob(whole.log);
  const wholeOrder = wholeSince.length >= 2 && wholeAt > wholeSince[wholeSince.length - 1];
  check(whole.ok && whole.absent && whole.arrived.every(Boolean) && whole.held === 0 && wholeOrder,
    "rs911 CONTROL: an ordinary whole catch-up through the new client is a catch-up " + whole.ok
    + " (both files held and fetched after the last page " + wholeOrder + ", absent before " + whole.absent
    + ", both arrived " + whole.arrived.every(Boolean) + ", held at idle " + whole.held + ")");
  await s.runner.stop(); await desk.ch.stop(); await b.runner.stop(); await deskB.ch.stop();
};

/* The shell, loaded once per leg against a stub of Electron, so landDue and the member-remove reply run as the window
   runs them. No window is opened and nothing is asked of the network: net.fetch rejects, unless a leg hands `relay`, a
   lab transport, which then answers the shell's own calls (src/wire.cjs) and its socket. */
const SHELL_VAULT = {
  isEncryptionAvailable: () => true,
  encryptString: (s) => Buffer.from("sealed:" + Buffer.from(String(s), "utf8").reverse().toString("hex"), "utf8"),
  decryptString: (b) => {
    const t = Buffer.from(b).toString("utf8");
    if (!t.startsWith("sealed:")) throw new Error("not sealed here");
    return Buffer.from(t.slice(7), "hex").reverse().toString("utf8");
  },
};
const shellVault = () => ({ available: () => true, seal: (t) => SHELL_VAULT.encryptString(t), open: (b) => SHELL_VAULT.decryptString(b) });
/* A lab lead key, kept as an installed Studio keeps one: osFile of a fresh pair, the private half sealed by the
   shell's vault stand-in. labSecret is what that stand-in opens it to, and PASS where the file is a passphrase
   file. A part about a passphrase file names the file with namePassphraseFile. */
const passphraseOnPurpose = new Set();
function namePassphraseFile(at) { passphraseOnPurpose.add(path.resolve(String(at))); }
async function labLeadKey() {
  const pair = await makePair();
  return osFile(pair, SHELL_VAULT.encryptString(pair.der));
}
function labSecret(keyFile) {
  let read = null;
  try { read = readKeyFile(keyFile); } catch { return PASS; }
  if (!read || read.kept !== OS_WRAP) return PASS;
  try { return String(SHELL_VAULT.decryptString(Buffer.from(String(read.doc.private), "base64"))); }
  catch { return ""; }
}
async function loadStudioShell(ud, o) {
  /* A shell's done() puts the environment back only once its quit handlers have run, so a leg that opens a second shell
     without awaiting the first one's done() would have its new environment put back under it. Each shell therefore starts
     after every earlier shell has stopped. */
  await Promise.allSettled(shellStops.slice()); /* plant:shell-after-stop */
  const opts = o || {}, Module = nodeRequire("node:module"), main = path.join(ROOT, "shell", "main.js");
  const ui = path.join(ROOT, "ui", "index.html");
  const got = { handlers: {}, windows: [], said: [], appOn: {}, clipboard: [], notes: [] };
  const bag = (into) => (t, fn) => { (into[t] = into[t] || []).push(fn); };
  class Win {
    constructor() {
      this.wcOn = {}; this.winOn = {};
      this.webContents = { id: 1, on: bag(this.wcOn), once: bag(this.wcOn), send() {}, setWindowOpenHandler() {},
        getURL: () => pathToFileURL(ui).href, reload() {}, forcefullyCrashRenderer() {} };
      got.windows.push(this);
    }
    on(t, fn) { bag(this.winOn)(t, fn); }
    once(t, fn) { bag(this.winOn)(t, fn); }
    isDestroyed() { return false; }
    isMaximized() { return false; }
    isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} },
      getPath: () => ud, getVersion: () => "0.0.0", getLocale: () => "en-GB",
      requestSingleInstanceLock: () => true, whenReady: () => Promise.resolve(),
      on: (t, fn) => { (got.appOn[t] = got.appOn[t] || []).push(fn); }, quit() {}, exit() {} },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }),
      showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false },
    /* `opts.notes`: the system's notifications, each kept in got.notes and none shown. */
    ...(opts.notes ? { Notification: class { constructor(o) { got.notes.push(o); } on() {} once() {} show() {} close() {} static isSupported() { return true; } } } : {}),
    clipboard: { writeText: (t) => { got.clipboard.push(String(t)); } }, safeStorage: SHELL_VAULT,
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {},
      setDevicePermissionHandler() {}, setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {},
      setSpellCheckerEnabled() {} } },
    shell: { openPath: () => Promise.resolve(""), trashItem: () => Promise.resolve() },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on() {} },
    /* `opts.relay`, a lab transport, answers the shell's own calls to the relay, each answer with its Date as every real one
       has; with none, net.fetch rejects. */
    net: { fetch: opts.relay ? async (url, init) => {
      const r = await opts.relay.request(String(init && init.method), String(url), init && init.headers, init && init.body);
      const bytes = Buffer.from(r.bytes);
      return { status: r.status, headers: { get: (n) => (r.header(n) || (String(n).toLowerCase() === "date" ? new Date().toUTCString() : null)) },
        body: new ReadableStream({ start(c) { if (bytes.length) c.enqueue(new Uint8Array(bytes)); c.close(); } }) };
    } : () => Promise.reject(new Error("the lab does not reach the relay")) },
  };
  const thread = { call: (verb, ...a) => (opts.thread ? opts.thread(verb, ...a) : Promise.resolve({})) };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = { execFileSync: quietSync, execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
    execFile: () => quiet, spawn: () => quiet, exec: () => quiet, fork: () => quiet };
  const env = Object.assign({ STUDIO_NO_PROXY_SERVER: "off", STUDIO_TEST_OFFSCREEN: "1",
    XDG_CURRENT_DESKTOP: "GNOME" }, opts.env || {});
  const was = {};
  /* A Studio that works, as a lead's does (the gate refuses a closed channel of one that does not). */
  /* A leg that has the lab's root trusted (STUDIO_VENDOR_KEY, set for its length) has its licence signed by that root. */
  const trusted = Object.assign({}, process.env.STUDIO_VENDOR_KEY ? { STUDIO_VENDOR_KEY: process.env.STUDIO_VENDOR_KEY } : {}, opts.env || {});
  const keyFile = trusted.STUDIO_SIGNING_KEY || path.join(ud, "signing-key.json"), keyless = !fs.existsSync(keyFile);
  Object.assign(env, await seatEnv(ud, opts.works !== false, trusted, trusted.STUDIO_VENDOR_KEY === GRANT_ROOT_PUB ? grantKit.ROOT.privateKey : undefined), opts.env || {});
  if (keyless) namePassphraseFile(keyFile); /* the seat's own, no lab lead's (rsos) */
  for (const k of Object.keys(env)) { was[k] = process.env[k]; process.env[k] = env[k]; }
  armTimerTrack();
  /* A copy of src/wire.cjs that an earlier leg required under node alone has no net (rs10), and is not the one the shell loads. */
  if (opts.relay) dropEntry(nodeRequire.resolve(path.join(ROOT, "src", "wire.cjs")));
  const load = Module._load, write = process.stderr.write, before = cacheMark();
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return thread;
    /* `opts.store`: the shell's own hands on the person's store (src/lead-store.cjs createLeadStore's options: rows, here, adopt),
       kept as the shell hands them, so a leg can make the place's copy and take a place through the shell's own functions. The
       store's folder, relay places and session are tests/lead-store.mjs's; here the place is handed over by the leg (B1b). */
    if (opts.store && /lead-store\.cjs$/.test(req)) {
      const real = load.apply(this, arguments);
      return Object.assign({}, real, { createLeadStore: (o) => { got.storeHands = o; return real.createLeadStore(o); } });
    }
    return load.apply(this, arguments);
  };
  process.stderr.write = (s) => {
    const line = String(s);
    if (/^studio {2}/.test(line)) { got.said.push(line.trim()); return true; }
    return write.call(process.stderr, s);
  };
  const dropCache = () => dropSince(before, main);
  const restore = () => {
    if (restore.did) return;
    restore.did = true;
    disarmTimerTrack();
    Module._load = load; process.stderr.write = write; dropCache();
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
    const at = shellRestores.indexOf(restore);
    if (at >= 0) shellRestores.splice(at, 1);
  };
  shellRestores.push(restore);
  let opened = false, shellMain = null;
  try {
    dropCache();
    shellMain = keyByShell(nodeRequire(main), ud);
    /* The shell holds src/wire.cjs's exports and reads relayConnect from them at each sync: the lab's socket in its place. */
    if (opts.relay) nodeRequire(path.join(ROOT, "src", "wire.cjs")).relayConnect = opts.relay.connect;
    for (let i = 0; i < 1250 && !got.windows.length; i++) await wait(20);
    opened = got.windows.length > 0;
  } finally {
    if (!opened) restore();
  }
  got.win = got.windows[0] || null;
  /* Such a leg's shell is not to take itself for a harness's, which raises none; restore() puts the variable back. */
  if (opts.notes) delete process.env.STUDIO_TEST_OFFSCREEN;
  got.fire = async (t, ...a) => { for (const fn of ((got.win && got.win.winOn[t]) || [])) await fn(...a); };
  got.event = { senderFrame: { parent: null, url: pathToFileURL(ui).href }, sender: got.win && got.win.webContents };
  got.ask = (ch, ...a) => { keyConfirmed(got.mod, ch); return got.handlers[ch](got.event, ...a); };
  got.relaySync = () => (shellMain && typeof shellMain.relaySync === "function" ? shellMain.relaySync() : Promise.resolve());
  got.mod = shellMain;
  /* With `opts.store`: the shell's store hands, made as the shell makes them (leadStoreOf), with nothing asked of the network. */
  got.store = () => { if (!got.storeHands && shellMain && typeof shellMain.leadStoreOf === "function") shellMain.leadStoreOf(); return got.storeHands || null; };
  /* will-quit returns endRelay(), which waits out the sync and then stops the runner and the shell's timers. The promise is
     kept for the harness, so a leg that calls done() and does not await it still finishes the stop before the next leg. */
  got.done = () => {
    const job = (async () => {
      try {
        for (const fn of got.appOn["will-quit"] || []) { try { await fn(); } catch { /* the watch is already gone */ } }
      } finally { restore(); }
    })();
    shellStops.push(job);
    return job;
  };
  return got;
}

/* Board 911 gap: the shell's landDue passes the removal record, so an answer stored while trusted still lands after
   the desk has left the roster. The window's focus is what runs that call. */
LEGS.rs2l = async () => {
  const lab = labDir("relay-rs2l"), ud = path.join(lab, "ud"), share = path.join(lab, "share");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json");
  const made = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(made, null, 1) + "\n");
  const teamsFile = K.teamsFile(ud), vault = shellVault(), teamId = "t-" + hex(8), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(teamsFile, vault, teamId, 1, teamKey);
  K.chooseSealed(teamsFile, teamId, true, share);
  /* On the relay, the folder standing for the mirror the watch reads. */
  { const doc = JSON.parse(fs.readFileSync(teamsFile, "utf8")); doc.teams[teamId].relay = { rt: "5c".repeat(16), url: "https://etiuda.dev" }; fs.writeFileSync(teamsFile, JSON.stringify(doc, null, 1) + "\n"); }
  /* Since stage 0b a team-key answer lands only about a catalog the team lists, so the team lists the edition's own id. */
  const quay = await quayEdition(lab, path.join(lab, "edition"));
  const listed = [String(quay.from.id)];
  const team = withChannel(newTeam({ id: teamId, catalogs: listed, lead: { keyId: made.keyId, public: made.public }, sealed: true }), ON_RELAY, EMPTY_RING);
  await writeTeam(share, team, { key: keyAt, passphrase: labSecret(keyAt) });
  const D = deskKeys();
  const pin = Engine.deskRules().signedSha(quay.from);
  const open = unlockKey(readKeyFile(keyAt), labSecret(keyAt));
  const Use = await import("../src/catalog-use.mjs");
  const rel = "desks/" + D.keyId + "/catalog-answer.ec";
  const ask2l = Use.buildAsk({ desk: D.keyId, sha256: pin, lead: { keyId: open.keyId, public: open.public, privateKey: open.privateKey } });
  put(share, rel, sealFor(teamKey, teamId, 1, signedAnswer(D, ask2l.id, teamId, pin, quay.from)));
  K.markRemoved(teamsFile, teamId, { id: D.keyId, key: D.pub }, Date.now(), 2, deskSnapshot(share, D.keyId));
  Use.writeAsk(share, D.keyId, ask2l);
  const owed = Use.answersDue(share, { [teamId]: { 1: teamKey } }, {}, {
    lead: { keyId: made.keyId, public: made.public }, roster: [], removed: K.removedOf(teamsFile, teamId),
    team: teamId, epoch: 1, catalogs: listed, content: null, deskKeys: {},
  }).length;
  /* The shape this fixture had before stage 0b stays refused: the same stored answer, with the team listing another catalog. */
  const refused2l = [];
  const unlistedOwed = Use.answersDue(share, { [teamId]: { 1: teamKey } }, {}, {
    lead: { keyId: made.keyId, public: made.public }, roster: [], removed: K.removedOf(teamsFile, teamId), refused: refused2l,
    team: teamId, epoch: 1, catalogs: ["quay-lamps"], content: null, deskKeys: {},
  }).length;
  const unlistedRefused = unlistedOwed === 0
    && refused2l.some((r) => r.why === "a team-key answer about a catalog the team does not list");
  const shell = await loadStudioShell(ud, { env: { STUDIO_PROJECTS: path.join(lab, "brought"), STUDIO_SIGNING_KEY: keyAt } });
  let landed = false, askLeft = true;
  try {
    if (shell.win) await shell.fire("focus");
    const askAt = path.join(share, "catalog-asks", D.keyId + ".json");
    landed = await until(() => {
      let book = null;
      try { book = JSON.parse(fs.readFileSync(path.join(ud, "catalog-landed.json"), "utf8")); } catch { book = null; }
      const row = book && book.folders && book.folders[path.resolve(share)];
      return !!(row && row.done && Object.keys(row.done).some((id) => row.done[id] === true));
    }, 20000);
    /* The ask's withdrawal is read at the place once it has had time to land. */
    askLeft = !(await until(() => !fs.existsSync(askAt), 15000));
  } finally { shell.done(); }
  check(shell.win && owed === 1 && unlistedRefused && landed && !askLeft,
    "rs2l the shell's landDue, on focus, lands the answer a removed desk stored while trusted: window " + !!shell.win
    + ", owed " + owed + ", refused about an unlisted catalog " + unlistedRefused + ", landed " + landed + ", ask withdrawn " + !askLeft
    + (shell.said.length ? " (" + shell.said.slice(0, 4).join(" | ") + ")" : ""));
};

/* Board 911: with no signing key the relay channel is never opened and the catch-up is the offline sentence. Since the chief of staff's
   ruling a removal does not move the epoch offline: the member-remove reply is a removal that waits, no key is
   made and the thread is never asked to remove, and the Desks screen names it (moved from: the removal went ahead and the reply
   carried the catch-up sentence). Nothing is asked of the network. */
LEGS.rs911h = async () => {
  const lab = labDir("relay-rs911h"), ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const teamsFile = K.teamsFile(ud), vault = shellVault(), teamId = "t-" + hex(8), D = deskKeys();
  K.keepTeamKey(teamsFile, vault, teamId, 1, crypto.randomBytes(32));
  fs.mkdirSync(K.keepRelay(teamsFile, teamId, Relay.relayId(), Relay.RELAY_URL), { recursive: true });
  const asked = [];
  const shell = await loadStudioShell(ud, { thread: (verb) => {
    asked.push(verb);
    if (verb === "teamFacts") return { team: { id: teamId, epoch: 1, roster: [{ id: D.keyId, name: "Iga" }] }, file: "share" };
    if (verb === "removeMember") return { removed: D.keyId, team: { id: teamId, epoch: 2, roster: [] } };
    return {};
  } });
  let reply = null;
  /* The project stands where this shell lists catalogs (a direct child of <userData>/Etiuda Studio). */
  try { reply = await shell.ask("studio:member-remove", path.join(ud, "Etiuda Studio", "project"), teamId, D.keyId, true); }
  finally { shell.done(); }
  const keys = Object.keys((K.teamKeysOf(teamsFile, vault) || {})[teamId] || {});
  const waiting = removalsOfAny(teamsFile, teamId).map((w) => w.desk + ":" + w.name);
  check(!!shell.win && !!reply && !reply.error && reply.pending === D.keyId && !reply.removed && asked.indexOf("removeMember") < 0
    && JSON.stringify(keys) === "[\"1\"]" && JSON.stringify(waiting) === JSON.stringify([D.keyId + ":Iga"])
    && Array.isArray(reply.removalsWaiting) && reply.removalsWaiting.some((w) => w.desk === D.keyId && w.name === "Iga"),
    "rs911h offline, the member-remove reply is a removal that waits: no key made, the thread not asked to remove, the removal kept with its name and on the Desks screen: window " + !!shell.win
    + ", error " + (reply && JSON.stringify(reply.error || null)) + ", pending " + (reply && reply.pending === D.keyId) + ", keys " + JSON.stringify(keys)
    + ", waiting " + JSON.stringify(waiting) + ", asked " + JSON.stringify(asked.filter((v) => v === "removeMember"))
    + (shell.said.length ? " (" + shell.said.slice(0, 3).join(" | ") + ")" : ""));
};

/* Removals that survive, merged over fold 97's Remove of a person on all their computers: offline, the pressed desk's removal waits,
   and so does each other desk the seat book names for that person, so the pass after the next sync takes them all off. Nothing is
   said to be refused (no REMOVAL_PARTIAL), no key is made and the thread is never asked to remove. */
LEGS.rs911p = async () => {
  const lab = labDir("relay-rs911p"), ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const teamsFile = K.teamsFile(ud), vault = shellVault(), teamId = "t-" + hex(8), D = deskKeys(), D2 = deskKeys(), O = deskKeys();
  K.keepTeamKey(teamsFile, vault, teamId, 1, crypto.randomBytes(32));
  fs.mkdirSync(K.keepRelay(teamsFile, teamId, Relay.relayId(), Relay.RELAY_URL), { recursive: true });
  const person = crypto.randomBytes(32).toString("hex"), other = crypto.randomBytes(32).toString("hex");
  const seated = (who) => ({ state: "seated", seat: who, code: "", until: Date.now() + 86400000, last: who });
  fs.writeFileSync(path.join(ud, "desk-seats.json"),
    JSON.stringify({ [teamId]: { desks: { [D.keyId]: seated(person), [D2.keyId]: seated(person), [O.keyId]: seated(other) } } }));
  const asked = [];
  const shell = await loadStudioShell(ud, { thread: (verb) => {
    asked.push(verb);
    if (verb === "teamFacts") return { team: { id: teamId, epoch: 1, roster: [{ id: D.keyId, name: "Iga" }, { id: D2.keyId, name: "Iga" },
      { id: O.keyId, name: "Ola" }] }, file: "share" };
    if (verb === "removeMember") return { removed: D.keyId, team: { id: teamId, epoch: 2, roster: [] } };
    return {};
  } });
  let reply = null;
  try { reply = await shell.ask("studio:member-remove", path.join(ud, "Etiuda Studio", "project"), teamId, D.keyId, true); }
  finally { shell.done(); }
  const keys = Object.keys((K.teamKeysOf(teamsFile, vault) || {})[teamId] || {});
  const waiting = removalsOfAny(teamsFile, teamId).map((w) => w.desk).sort();
  check(!!shell.win && !!reply && !reply.error && !reply.stillOn && reply.pending === D.keyId && !reply.removed
    && asked.indexOf("removeMember") < 0 && JSON.stringify(keys) === "[\"1\"]"
    && JSON.stringify(waiting) === JSON.stringify([D.keyId, D2.keyId].sort()),
    "rs911p offline, Remove of a person on two computers keeps both removals waiting, the other teammate's desk left alone: window "
    + !!shell.win + ", error " + (reply && JSON.stringify(reply.error || null)) + ", stillOn " + (reply && JSON.stringify(reply.stillOn || null))
    + ", pending " + (reply && reply.pending === D.keyId) + ", keys " + JSON.stringify(keys) + ", waiting " + waiting.length + " of 2 ("
    + waiting.map((d) => (d === D.keyId ? "pressed" : d === D2.keyId ? "second" : "other")).join(",") + "), asked to remove "
    + asked.filter((v) => v === "removeMember").length + (shell.said.length ? " (" + shell.said.slice(0, 3).join(" | ") + ")" : ""));
};

/* A Remove in step whose write meets another computer's file at the key number kept for it (removeMember's againIfStaleSameKey throws
   `stale`, carried across the thread): the person is shown the removal waiting, kept with its name, for keysAndRemovals to make on top
   of that file; no error reaches the page. */
LEGS.rs911s = async () => {
  const lab = labDir("relay-rs911s"), ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const teamsFile = K.teamsFile(ud), vault = shellVault(), teamId = "t-" + hex(8), D = deskKeys();
  K.keepTeamKey(teamsFile, vault, teamId, 1, crypto.randomBytes(32));
  fs.mkdirSync(K.keepRelay(teamsFile, teamId, Relay.relayId(), Relay.RELAY_URL), { recursive: true });
  const asked = [];
  const shell = await loadStudioShell(ud, { env: { STUDIO_TEST_RELAY_CAUGHT_UP: "1" }, thread: (verb) => {
    asked.push(verb);
    if (verb === "teamFacts") return { team: { id: teamId, epoch: 1, roster: [{ id: D.keyId, name: "Iga" }] }, file: "share" };
    if (verb === "removeMember") return Promise.reject(Object.assign(new Error("the team file moved on since it was read; nothing was written"), { stale: true }));
    return {};
  } });
  let reply = null, threw = null;
  try { reply = await shell.ask("studio:member-remove", path.join(ud, "Etiuda Studio", "project"), teamId, D.keyId, true); }
  catch (e) { threw = String(e && e.message || e); }
  finally { shell.done(); }
  const waiting = removalsOfAny(teamsFile, teamId).map((w) => w.desk + ":" + w.name);
  check(!!shell.win && !threw && !!reply && !reply.error && reply.pending === D.keyId && !reply.removed && asked.indexOf("removeMember") >= 0
    && JSON.stringify(waiting) === JSON.stringify([D.keyId + ":Iga"]),
    "rs911s in step, a Remove whose write meets another computer's move to the same key number is a removal that waits, never an error: window "
    + !!shell.win + ", threw " + JSON.stringify(threw) + ", error " + (reply && JSON.stringify(reply.error || null)) + ", pending "
    + (reply && reply.pending === D.keyId) + ", asked to remove " + asked.filter((v) => v === "removeMember").length + ", waiting " + JSON.stringify(waiting)
    + (shell.said.length ? " (" + shell.said.slice(0, 3).join(" | ") + ")" : ""));
};

/* A withdrawal the relay refuses once is sent again at the next sync, so a desk an epoch move drops loses its reads,
   and its hello is then refused removed. */
LEGS.rs4w = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs4w");
  const D = deskKeys(), G = deskKeys();
  const s = await studioLead(world, lab, { roster: [D, G], wraps: true });
  await s.runner.sync(); await s.runner.idle();
  const both = !!world.store(s.rt).get("dev:" + D.keyId) && !!world.store(s.rt).get("dev:" + G.keyId);
  const h = await heldTeam(s.mirror, { key: s.keyAt });
  const next = await newEpoch(h.team, { key: s.keyAt, remove: G.keyId, secret: labSecret(s.keyAt) });
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, next.teamKey);
  await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
  let refused = 0;
  s.t.answer = (method, url) => {
    if (method !== "POST" || !/\/devices$/.test(String(url)) || refused) return null;
    refused += 1;
    return { status: 503, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "busy" })) };
  };
  const first = await s.runner.sync(); await s.runner.idle();
  const stillThere = !!world.store(s.rt).get("dev:" + G.keyId);
  s.t.answer = null;
  await s.runner.sync(); await s.runner.idle();
  const withdrawn = !!world.store(s.rt).get("gone:" + G.keyId) && !world.store(s.rt).get("dev:" + G.keyId) && !!world.store(s.rt).get("dev:" + D.keyId);
  const t = world.transport("rs4w-hello");
  const challenge = JSON.parse((await t.request("POST", Relay.RELAY_URL + "/t/" + s.rt + "/hello", {}, Buffer.from("{}"))).bytes.toString()).challenge;
  const ses = await t.request("POST", Relay.RELAY_URL + "/t/" + s.rt + "/session", { "content-type": "application/json" },
    Buffer.from(JSON.stringify({ challenge: challenge, key: G.keyId, pub: G.pub, sig: crypto.sign(null, world.C.helloBytes(s.rt, challenge, G.keyId), G.privateKey).toString("hex") })));
  const refusedNow = JSON.parse(ses.bytes.toString()).error;
  check(both && refused === 1 && stillThere && withdrawn && refusedNow === "removed",
    "rs4w a withdrawal the relay refuses once is sent again at the next sync, and the desk's hello is then refused removed: enrolled " + both
    + ", refused " + refused + " (" + JSON.stringify(first.map((r) => r.reason || "ok")) + "), still enrolled while refused " + stillThere
    + ", withdrawn after " + withdrawn + ", its hello now " + refusedNow);
  await s.runner.stop();
};

/* A space the relay refuses once is asked for again at the next sync, and that sync makes it. */
LEGS.rs2b = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2b");
  const s = await studioLead(world, lab);
  let refused = 0;
  s.t.answer = (method, url) => {
    if (method !== "POST" || !/\/teams$/.test(String(url)) || refused) return null;
    refused += 1;
    return { status: 503, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "busy" })) };
  };
  const first = await s.runner.sync(); await s.runner.idle();
  s.t.answer = null;
  const second = await s.runner.sync(); await s.runner.idle();
  const made = !!(world.store(s.rt) && world.store(s.rt).get("team"));
  check(refused === 1 && made && !!(second[0] && second[0].ok === true),
    "rs2b a space the relay refuses once is made at the next sync: refused " + refused
    + " (" + JSON.stringify(first.map((r) => r.reason || "ok")) + "), made after " + made
    + " (" + JSON.stringify(second.map((r) => r.reason || "ok")) + ")");
  await s.runner.stop();
};

/* E4, Studio's half. A ring with a key at the mirror's root is folded into the next signed team file and reaches a desk
   inside it. A key then taken out of that ring is out of the next signed file, and the desk's copy no longer names it. */
LEGS.rsring = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsring");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  await s.runner.sync(); await s.runner.idle();
  const C = world.C, at = path.join(s.mirror, Relay.RING_FILE);
  const before = await heldTeam(s.mirror, { key: s.keyAt });
  const withKey = { format: RING.format, kind: RING.kind, keys: [{ keyId: s.lead.keyId, public: s.lead.public, catalogs: ["harbour-lamps"] }] };
  fs.writeFileSync(at, JSON.stringify(withKey, null, 1) + "\n");
  await s.runner.sync(); await s.runner.idle();
  const one = await heldTeam(s.mirror, { key: s.keyAt });
  const folded = !!one.team && C.canon(one.team.ring || null) === C.canon(withKey) && one.team.rev > before.team.rev;
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  let withDoc = null;
  try { withDoc = JSON.parse(read(desk.mirror, C.TEAM_NAME)); } catch { withDoc = null; }
  const atDesk = !!withDoc && C.canon(withDoc.ring || null) === C.canon(withKey);
  const without = { format: RING.format, kind: RING.kind, keys: [] };
  fs.writeFileSync(at, JSON.stringify(without, null, 1) + "\n");
  await s.runner.sync(); await s.runner.idle();
  const two = await heldTeam(s.mirror, { key: s.keyAt });
  const out = !!two.team && C.canon(two.team.ring || null) === C.canon(without) && two.team.rev > one.team.rev;
  await settle(desk.ch);
  let goneDoc = null;
  try { goneDoc = JSON.parse(read(desk.mirror, C.TEAM_NAME)); } catch { goneDoc = null; }
  const atDeskAfter = !!goneDoc && C.canon(goneDoc.ring || null) === C.canon(without);
  check(folded && atDesk && out && atDeskAfter,
    "rsring a ring with a key at the mirror's root rides inside the next signed team file " + folded + " (rev "
    + (before.team && before.team.rev) + " to " + (one.team && one.team.rev) + ") and reaches the desk " + atDesk
    + ", and a key then taken out is out of the next one " + out + " (rev " + (one.team && one.team.rev) + " to "
    + (two.team && two.team.rev) + "), which the desk holds " + atDeskAfter);
  await desk.ch.stop(); await s.runner.stop();
};

/* Board 962 stage 5, T3 (962s5y and 3.6): the runner's ring rewrite takes the team's lock it is handed (d.teamAct), and the team file
   it writes is kept as teams.json's entry.file, so a kept copy restored later is not refused as older than the floor that write
   raised. */
LEGS.rs962y = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs962y");
  const asked = [];
  const s = await studioLead(world, lab, { runner: { teamAct: async (team, fn) => { asked.push(team); return fn(); } } });
  await s.runner.sync(); await s.runner.idle();
  const at = path.join(s.mirror, Relay.RING_FILE);
  const withKey = { format: RING.format, kind: RING.kind, keys: [{ keyId: s.lead.keyId, public: s.lead.public, catalogs: ["harbour-lamps"] }] };
  fs.writeFileSync(at, JSON.stringify(withKey, null, 1) + "\n");
  const from = asked.length;
  await s.runner.sync(); await s.runner.idle();
  const held = await heldTeam(s.mirror, { key: s.keyAt });
  const kept = K.keptTeam(s.teamsFile, s.teamId);
  const locked = asked.slice(from).indexOf(s.teamId) >= 0;
  const folded = !!held.team && world.C.canon(held.team.ring || null) === world.C.canon(withKey);
  const keptRev = kept && kept.file ? kept.file.rev : null;
  check(locked && folded && keptRev === (held.team && held.team.rev),
    "rs962y the runner's ring rewrite takes the team's lock " + locked + ", folds the ring " + folded + ", and keeps the file it wrote as"
    + " teams.json's entry.file (kept rev " + keptRev + ", written " + (held.team && held.team.rev) + ")");
  await s.runner.stop();
};

/* Round two of T3: the runner's stale re-read. Another writer moves the team file on between the runner's fresh read and its write (the
   lead's other computer: the same key, no floor beside it); the write is refused as stale, read again once, and lands on top, so both
   changes stand. afterTeamRead is a gate's hook the shell never passes. */
LEGS.rs962z = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs962z");
  const T = await import("../src/team.mjs");
  let other = null, s = null;
  const away = path.join(lab, "other-computer");
  s = await studioLead(world, lab, { runner: { afterTeamRead: async (team, round) => {
    if (round !== 0 || other) return;
    fs.mkdirSync(away, { recursive: true });
    const k2 = path.join(away, "studio-key.json");
    fs.copyFileSync(s.keyAt, k2);
    const t = (await T.heldTeam(s.mirror, { key: k2 })).team;
    other = (await T.writeTeam(s.mirror, T.withExportsSealed(t, !t.exportsSealed), { key: k2, passphrase: labSecret(k2) })).team;
  } } });
  await s.runner.sync(); await s.runner.idle();
  const before = (await heldTeam(s.mirror, { key: s.keyAt })).team;
  const withKey = { format: RING.format, kind: RING.kind, keys: [{ keyId: s.lead.keyId, public: s.lead.public, catalogs: ["harbour-lamps"] }] };
  fs.writeFileSync(path.join(s.mirror, Relay.RING_FILE), JSON.stringify(withKey, null, 1) + "\n");
  await s.runner.sync(); await s.runner.idle();
  const after = (await heldTeam(s.mirror, { key: s.keyAt })).team;
  const kept = K.keptTeam(s.teamsFile, s.teamId);
  const moved = !!other && other.rev === before.rev + 1;
  const both = !!after && world.C.canon(after.ring || null) === world.C.canon(withKey) && !!other && after.exportsSealed === other.exportsSealed
    && after.rev === before.rev + 2;
  const keptRev = kept && kept.file ? kept.file.rev : null;
  check(moved && both && keptRev === (after && after.rev),
    "rs962z the runner's write refused as stale after another writer moved the file on " + moved + " reads it once more and lands on top, both"
    + " changes standing " + both + " (rev " + (before && before.rev) + " to " + (after && after.rev) + "), kept rev " + keptRev);
  await s.runner.stop();
};

/* THE SHELL, driven as Electron drives it, with no window: the handlers are shell/main.js's, the thread's verbs are src/studio.mjs's
   run in this process, and the relay is the lab's, reached through the shell's own wire (net.fetch answered by a lab transport). */
/* A lead signed in, the path a customer walks: with a provider offered, a Studio nobody signed in to holds publishing to a team,
   statistics and proposals (decision 16; sign-in.mjs si77 and licence-studio ls16a hold that state). */
const signedIn = (ud) => seatState(path.join(ud, "licence-service.json"), { by: "signin", provider: "microsoft" });
async function shellLead(world, lab, o) {
  const x = o || {}, ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json");
  const lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  granted(keyAt, lead.public);
  const teamsFile = K.teamsFile(ud), vault = shellVault(), rt = Relay.relayId(), teamId = "t-" + hex(8);
  const teamKey = crypto.randomBytes(32);
  K.keepTeamKey(teamsFile, vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(teamsFile, teamId, rt, Relay.RELAY_URL);
  const Studio = await import("../src/studio.mjs");
  const born = await Studio.newProject(path.join(lab, "projects"), "Harbour Lamps", ["en"]);
  const dir = born && born.dir ? born.dir : born;
  await setFolder(dir, mirror);
  let team = newTeam({ id: teamId, catalogs: [born && born.draft && born.draft.id ? born.draft.id : "harbour-lamps"],
    lead: { keyId: lead.keyId, public: lead.public }, sealed: true, exportsSealed: true });
  /* `x.roster` desks are on the team with a wrap of its key, as in studioLead. */
  for (const d of x.roster || []) {
    team = withDesk(team, { id: d.keyId, key: d.pub, box: d.box.pub });
    team.roster.find((e) => e.desk.id === d.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, d.box.pub, teamId, 1, d.keyId);
  }
  team = withChannel(team, { kind: "relay", rt, url: Relay.RELAY_URL }, RING);
  /* `x.recovery` wraps the team key under the signing key, as a team this Studio wrote does, so the store's copy of that key carries the
     team's row (MOVED (B1b): was "so a backup of that key can carry it"). */
  if (x.recovery) team = withRecovery(team, teamKey, recoveryOf(keyAt, labSecret(keyAt)));
  fs.mkdirSync(mirror, { recursive: true });
  const written = (await writeTeam(mirror, team, { key: keyAt, passphrase: labSecret(keyAt) })).team;
  K.chooseSealed(teamsFile, teamId, true, mirror, written);
  const t = typeof x.wrap === "function" ? x.wrap(world.transport("shell")) : world.transport("shell"), admitted = [], hooks = {};
  /* `hooks.teamFacts`, where a leg sets one, runs once, before the next look at the team by the thread. */
  const thread = async (verb, ...a) => {
    if (x.refuses && x.refuses.has(verb)) throw new Error("refused by the leg (" + verb + ")");
    if (verb === "teamFacts" && typeof hooks.teamFacts === "function") { const once = hooks.teamFacts; hooks.teamFacts = null; await once(); }
    if (verb === "watchAdmit" && (x.verbs || []).indexOf(verb) >= 0) {
      const r = await Studio.watchAdmit(...a);
      for (const id of (r && Array.isArray(r.admitted) ? r.admitted : [])) admitted.push(id);
      if (typeof x.onAdmit === "function" && r && r.admitted && r.admitted.length) x.onAdmit(r);
      return r;
    }
    if (verb === "inviteTarget" || verb === "teamFacts" || (x.verbs || []).indexOf(verb) >= 0) return Studio[verb](...a);
    return {};
  };
  /* MOVED (B1b): `x.backupFile` set STUDIO_TEST_BACKUP, which the key's backup copy's save dialog read; nothing reads it now. `x.store` hands
     the leg the shell's own store hands (loadStudioShell). */
  const shell = await loadStudioShell(ud, { relay: t, thread, store: !!x.store, notes: x.notes === true,
    env: { STUDIO_PROJECTS: path.join(lab, "projects"), STUDIO_SIGNING_KEY: keyAt, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB } });
  const S = { world, lab, ud, keyAt, lead, teamsFile, vault, rt, teamId, teamKey, mirror, dir, t, shell, admitted, hooks };
  S.restart = async () => {
    await S.shell.done();
    S.shell = await loadStudioShell(ud, { relay: t, thread, store: !!x.store, notes: x.notes === true,
      env: { STUDIO_PROJECTS: path.join(lab, "projects"), STUDIO_SIGNING_KEY: keyAt, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB } });
    return S.shell;
  };
  S.posts = () => invitePosts(t);
  S.epoch = async () => { const h = await heldTeam(mirror, { key: keyAt }); return h.team ? h.team.epoch : 0; };
  S.keyAt2 = () => { const k = K.teamKeysOf(teamsFile, vault)[teamId] || {}; return k[2] ? Buffer.from(k[2]).toString("hex") : ""; };
  /* The window's focus runs the watch, and the watch ends in a relay sync: the way to ask the shell for one. */
  S.sync = async (done) => { await S.shell.fire("focus"); return until(done, 20000); };
  return S;
}

/* ---- A4, THE RELAY TEAM'S STANDING DOOR, STUDIO'S HALF (board 980) ------------------------------------------------------
   The relay's door and the channel's knock are the pin's (relay-unit a4a to a4m, relay-channel a4c); here is what Studio does with
   them over the lab's relay: the door posted at the licence reference while the lead is signed in and closed otherwise, never for a
   Studio that never signed in; the lead's own box handed to its channel, so a request at the door opens; a known person's certified
   desk let in with nobody acting, answered and enrolled; a stranger's, or a removed person's, not let in and its request dropped. */
const A4_REF = "5a".repeat(16), A4_OTHER_REF = "6b".repeat(16);
const a4Person = (word) => sha(Buffer.from("pseudonym\n" + word));
const a4Code = (word) => Array.from(crypto.createHash("sha256").update("code\n" + word).digest(), (b) => "0123456789ABCDEFGHJKMNPQRSTVWXYZ"[b & 31]).slice(0, 16).join("");
/* A seat certificate as the licence service signs one, under a delegation of the lab's root that may sign "licence", which the
   lab's relay trusts (its roots) and Studio trusts here by STUDIO_VENDOR_KEY, as a development tree does. */
function a4Cert(world, deskPub, word, ref) {
  const now = world.R.clock.now, issued = now - 3600000;
  const c = { kind: "etiuda-seat-certificate", format: 1, licence: ref || A4_REF, desk: deskPub, person: a4Person(word), mark: sha(Buffer.from("mark\n" + word)), issued,
    until: issued + 20 * 24 * 3600000, via: grantKit.delegationFor(now, { fields: { may: ["licence"] } }) };
  c.sig = { alg: "Ed25519", keyId: grantKit.DELEGATE.id, value: "" };
  c.sig.value = crypto.sign(null, world.core.certBytes(c), grantKit.DELEGATE.privateKey).toString("hex");
  return c;
}
/* A desk whose person signed in, knocking at the team's door with its certificate: its request carries the seat and, once the relay
   has named the request, that id, both under its own signature, rewritten when the relay names it (onDoor), as the desk's shell does. */
function a4Desk(world, lab, s, name, word, ref, claim, shape) {
  const who = deskKeys(), J = Engine.joinRules(), held = new Map(), answers = [];
  const seat = { format: 2, desk: who.keyId, certificate: a4Cert(world, who.pub, word, ref) };
  const box = (() => { let x = null; try { x = openLeadBox(readKeyFile(s.keyAt), unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt))); } catch { x = null; } return x ? x.public : ""; })();
  const door = { door: seat.certificate, box, inv: "" };
  const commit = J.joinCommit(s.teamId, who.pub, who.box.pub, hex(32));
  const write = () => {
    if (door.off) return;
    const req = { format: 1, kind: J.JOIN_KIND, team: s.teamId, desk: { id: who.keyId, key: who.pub, box: who.box.pub, name: name },
      date: new Date().toISOString(), commit, seat };
    /* `claim` makes a desk that names an id other than the one the relay gave it. */
    if (door.inv) req.door = typeof claim === "function" ? claim(door.inv) : door.inv;
    /* `shape` makes a request of another shape: its fields changed before it is signed, or its signature broken after. */
    if (shape && typeof shape.req === "function") shape.req(req);
    req.sig = { alg: "Ed25519", keyId: who.keyId };
    req.sig.value = crypto.sign(null, J.joinSignedBytes(req), who.privateKey).toString("hex");
    if (shape && shape.broken) req.sig.value = (req.sig.value[0] === "0" ? "1" : "0") + req.sig.value.slice(1);
    put(path.join(lab, name), "desks/" + who.keyId + "/join.json", JSON.stringify(req, null, 1) + "\n");
  };
  write();
  /* Its hellos carry the certificate it knocked with, as one signed-in person's desk does: another person's would take the request back. */
  const d = deskOf(world, lab, s, name, who, held, { seat: () => seat.certificate, invite: () => door, onDoor: (id) => { door.inv = id; write(); }, onAnswer: (a) => answers.push(a) });
  return Object.assign(d, { who, door, answers, held });
}
async function a4Lead(name, o) {
  const world = await relayWorld(), lab = labDir("relay-" + name);
  const A = deskKeys();
  const refs = { now: o && o.refs ? o.refs : [A4_REF] };
  const s = await studioLead(world, lab, { roster: [A], wraps: true, say: o && o.say, runner: { doorRefs: () => refs.now } });
  return { world, lab, s, A, refs };
}
const a4Watch = (s, o) => import("../src/studio.mjs").then((Studio) => Studio.watchAdmit(s.mirror, s.keyAt, labSecret(s.keyAt),
  Object.assign({ auto: true, teamKeys: K.teamKeysOf(s.teamsFile, s.vault), seatRef: A4_REF }, o || {})));
const a4Door = (world, s) => { const v = world.store(s.rt) ? world.store(s.rt).get("door") : undefined; return v && Array.isArray(v.refs) ? v.refs.join(",") : null; };

/* The door: posted at the licence reference by the lead's signed call while it is signed in, closed by an empty list once it is not,
   nothing posted again while nothing changed, and nothing at all for a Studio that never signed in. */
LEGS.rsA4door = async () => {
  let L = null, U = null;
  try {
    L = await a4Lead("rsA4door");
    const { world, s, refs } = L;
    await s.runner.sync(); await s.runner.idle();
    const opened = a4Door(world, s);
    const posts = () => s.t.log.filter((l) => /^POST door$/.test(l)).length;
    const once = posts();
    await s.runner.sync(); await s.runner.idle();
    const still = posts();
    refs.now = [];
    await s.runner.sync(); await s.runner.idle();
    const closed = a4Door(world, s), afterClose = posts();
    await s.runner.sync(); await s.runner.idle();
    const quiet = posts();
    U = await a4Lead("rsA4door-unsigned", { refs: [] });
    await U.s.runner.sync(); await U.s.runner.idle();
    const made = !!U.world.store(U.s.rt) && !!U.world.store(U.s.rt).get("dev:" + U.A.keyId);
    const unsignedPosts = U.s.t.log.filter((l) => /door/.test(l)).length;
    const ok = opened === A4_REF && once === 1 && still === 1 && closed === "" && afterClose === 2 && quiet === 2 && made && unsignedPosts === 0
      && U.world.store(U.s.rt).get("door") === undefined;
    check(ok, "rsA4door the standing door is posted at the licence reference while the lead is signed in (" + opened + "), once (" + once + ", " + still
      + "), closed by an empty list once it is not (" + JSON.stringify(closed) + ", " + afterClose + " posts, then " + quiet + "), and a Studio that never"
      + " signed in makes its team and posts no door (" + unsignedPosts + " door calls, team made " + made + ")");
  } catch (e) {
    check(false, "rsA4door threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (L) await L.s.runner.stop();
    if (U) await U.s.runner.stop();
  }
};

/* THE DOORS AT THE LICENCE SERVICE (board 980, the door-finding): after a sync the runner sets this key's open doors at the service,
   each the team's id, its relay team id, the relay's address, the key's canonical id and the lead's box; nothing again while nothing
   changed; a set naming it as closed once the door closes; asked again after a refusal; and nothing at all from a Studio that never signed in. */
LEGS.rsDoorSvc = async () => {
  let L = null, U = null;
  try {
    const world = await relayWorld(), lab = labDir("relay-rsDoorSvc"), A = deskKeys();
    const refs = { now: [A4_REF] }, sets = [], shut = [], reply = { ok: true };
    const s = await studioLead(world, lab, { roster: [A], wraps: true, runner: { doorRefs: () => refs.now,
      serviceDoors: async (doors, closed) => { sets.push(JSON.parse(JSON.stringify(doors))); shut.push((closed || []).slice()); return reply.ok ? { ok: true, doors: doors.length } : { ok: false, reason: "unreached" }; } } });
    L = { s };
    const box = (() => { let x = null; try { x = openLeadBox(readKeyFile(s.keyAt), unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt))); } catch { x = null; } return x ? x.public : ""; })();
    const keyId = "studio-" + crypto.createHash("sha256").update(Buffer.from(s.lead.public, "hex")).digest("hex").slice(0, 16);
    const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
    await sync();
    const first = sets.slice();
    await sync();
    const quiet = sets.length;
    /* The same doors, after a sign-in: set again, once. */
    s.runner.doorsAgain();
    await sync(); await sync();
    const again = sets.splice(1), signedAgain = again.length === 1 && JSON.stringify(again[0]) === JSON.stringify(first[0]);
    const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), wired = /Kept\.moveDropped\([^\n]*\n\s*signinsOlderGone\(""\);\s*writeServiceState\(next\);\s*if \(relayRunner\) relayRunner\.doorsAgain\(\);/.test(main);
    reply.ok = false;
    refs.now = [];
    await sync();
    const refusedTries = sets.length;
    reply.ok = true;
    await sync();
    const cleared = sets[sets.length - 1], afterClear = sets.length;
    await sync();
    const quietAgain = sets.length;
    /* The door's closing names its team, in the refused set and the one taken, and no set before it names any. */
    const byName = JSON.stringify(shut) === JSON.stringify([[], [], [s.teamId], [s.teamId]]);
    const usets = [];
    const uworld = await relayWorld(), ulab = labDir("relay-rsDoorSvc-unsigned"), UA = deskKeys();
    const us = await studioLead(uworld, ulab, { roster: [UA], wraps: true, runner: { doorRefs: () => [], serviceDoors: async (d) => { usets.push(d); return { ok: true }; } } });
    U = { s: us };
    await us.runner.sync(); await us.runner.idle();
    const door = first[0] && first[0][0];
    const whole = first.length === 1 && first[0].length === 1 && !!door && JSON.stringify(Object.keys(door).sort()) === '["box","keyId","rt","team","url"]'
      && door.team === s.teamId && door.rt === s.rt && door.url === Relay.RELAY_URL && door.keyId === keyId && s.lead.keyId === keyId && door.box === box && /^[0-9a-f]{64}$/.test(box);
    const ok = whole && quiet === 1 && refusedTries === 2 && Array.isArray(cleared) && cleared.length === 0 && afterClear === 3 && quietAgain === 3 && usets.length === 0 && signedAgain && wired && byName;
    check(ok, "rsDoorSvc the runner sets this key's open door at the licence service after a sync, whole (" + JSON.stringify(door || null).slice(0, 80) + "), once ("
      + quiet + "); again after a sign-in, though nothing changed here (" + signedAgain + ", " + wired + "); once the door closes a set that names it as closed (" + byName + "), asked again after a refusal (" + refusedTries + " then " + afterClear + ", " + JSON.stringify(cleared) + "), then quiet ("
      + quietAgain + "); a Studio that never signed in sets nothing (" + usets.length + ")");
  } catch (e) {
    check(false, "rsDoorSvc threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (L) await L.s.runner.stop();
    if (U) await U.s.runner.stop();
  }
};

/* End to end over the lab's relay: a certified desk of a person the lead admitted knocks, its request reaches Studio's mirror (the
   lead's box handed to the channel), the watch lets it in with nobody acting, the answer joined reaches it, its key is enrolled and it
   reads the team's key; a stranger's certified desk is not let in and its request is dropped at the relay; a removed person's new desk
   is not let in until the lead admits that person again. */
LEGS.rsA4 = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4");
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const ada = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } };
    const ask = async (d) => { desks.push(d); d.ch.start(); await settle(d.ch); await s.runner.sync(); await s.runner.idle(); };
    const inMirror = (d) => !!read(s.mirror, "desks/" + d.who.keyId + "/join.json");
    /* a desk of a person the lead admitted */
    const D = a4Desk(world, lab, s, "a4-ada", "ada");
    await ask(D);
    const reached = inMirror(D) && /^[0-9a-f]{32}$/.test(D.door.inv);
    const r = await a4Watch(s, { people: ada });
    const told = await Relay.answerDoors(s.runner, { team: s.teamId, doors: r.doors });
    const answerAt = world.entries(s.rt).some(([k, v]) => k.startsWith("blob:") && v.place === "answer:" + D.door.inv);
    await settle(D.ch);
    await s.runner.sync(); await s.runner.idle();
    const enrolled = !!world.store(s.rt).get("dev:" + D.who.keyId);
    await until(async () => { await settle(D.ch); return D.answers.indexOf("joined") >= 0 && D.held.has(1); }, 20000);
    const held = await heldTeam(s.mirror, { key: s.keyAt });
    const onRoster = !!held.team && held.team.roster.some((e) => e && e.desk && e.desk.id === D.who.keyId && e.door === "auto");
    const doorOk = reached && r.admitted.length === 1 && r.admitted[0] === D.who.keyId && r.doors.length === 1 && r.doors[0].door === D.door.inv
      && told.length === 0 && answerAt && enrolled && onRoster && D.answers.indexOf("joined") >= 0 && D.held.get(1) && Buffer.compare(D.held.get(1), s.teamKey) === 0;
    check(doorOk, "rsA4admit a known person's certified desk knocks with no invitation, its request reaches Studio's mirror " + reached
      + ", the watch lets it in with nobody acting " + JSON.stringify(r.admitted) + ", the answer joined reaches it " + JSON.stringify(D.answers)
      + ", its key is enrolled " + enrolled + " and it reads the team's key " + !!D.held.get(1) + " (answer at the relay " + answerAt + ", told " + JSON.stringify(told) + ", said " + JSON.stringify(D.said.slice(-4)) + ")");
    /* a stranger's certified desk */
    const E = a4Desk(world, lab, s, "a4-eve", "eve");
    await ask(E);
    const eReached = inMirror(E) && /^[0-9a-f]{32}$/.test(E.door.inv);
    const before = !!world.store(s.rt).get("inv:" + E.door.inv);
    const re = await a4Watch(s, { people: ada });
    const dropped = await s.runner.dropDoors(s.teamId, (re.dropDoors || []).map((x) => x.desk));
    const strangerOk = eReached && before && re.admitted.length === 0 && (re.dropDoors || []).length === 1 && re.dropDoors[0].desk === E.who.keyId
      && !!dropped && dropped.ok === true && !world.store(s.rt).get("inv:" + E.door.inv) && !world.store(s.rt).get("dev:" + E.who.keyId);
    check(strangerOk, "rsA4stranger a stranger's certified desk at the door reaches the mirror " + eReached + " and is not let in "
      + JSON.stringify(re.admitted) + "; its request is dropped at the relay by the lead's signed call " + (!!dropped && dropped.ok) + ", the relay"
      + " holding it no more " + !world.store(s.rt).get("inv:" + E.door.inv));
    /* a removed person's new desk, then the person admitted again */
    const F = a4Desk(world, lab, s, "a4-ada-new", "ada");
    await ask(F);
    const removed = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: 1, removed: Date.now() } } };
    const rf = await a4Watch(s, { people: removed, seatBooks: {} });
    const rAgain = await a4Watch(s, { people: ada });
    const removedOk = inMirror(F) && rf.admitted.length === 0 && (rf.dropDoors || []).some((x) => x.desk === F.who.keyId)
      && rAgain.admitted.length === 1 && rAgain.admitted[0] === F.who.keyId;
    check(removedOk, "rsA4removed a removed person's new certified desk is not let in " + JSON.stringify(rf.admitted) + " and is handed back to be"
      + " dropped, whatever that person's desk on the roster holds, until the lead admits the person again " + JSON.stringify(rAgain.admitted));
  } catch (e) {
    check(false, "rsA4 threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A refused door request is dropped by the id the relay served for it and by the door verb: the call carries that id in dropDoor and an
   empty drop, whatever id the desk's own request names. One desk's file names a live invitation and another's names a held request of
   a desk that stays; both stand, the two requests the relay named are gone and their drops are kept against the door. */
LEGS.rsA4dropverb = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4dropverb");
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const ask = async (d) => { desks.push(d); d.ch.start(); await settle(d.ch); await s.runner.sync(); await s.runner.idle(); };
    const store = world.store(s.rt);
    const live = hex(16);
    store.put("inv:" + live, { hash: hex(32), fails: 0, spent: false, uploaded: false, at: Date.now(), ord: 900 });
    const K = a4Desk(world, lab, s, "a4-ada", "ada");
    await ask(K);
    const held = K.door.inv;
    const E = a4Desk(world, lab, s, "a4-eve", "eve", undefined, () => live);
    const G = a4Desk(world, lab, s, "a4-gil", "gil", undefined, () => held);
    await ask(E); await ask(G);
    const before = !!store.get("inv:" + E.door.inv) && !!store.get("inv:" + G.door.inv) && !!store.get("inv:" + live) && !!store.get("inv:" + held);
    const re = await a4Watch(s, { people: { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } } });
    const names = (re.dropDoors || []).map((x) => x.door).sort().join();
    const from = invitePosts(s.t).length;
    const dropped = await s.runner.dropDoors(s.teamId, (re.dropDoors || []).map((x) => x.desk));
    const body = invitePosts(s.t).slice(from)[0] || {};
    const verb = Array.isArray(body.dropDoor) && body.dropDoor.slice().sort().join() === [E.door.inv, G.door.inv].sort().join()
      && Array.isArray(body.drop) && body.drop.length === 0;
    const kept = !!store.get("inv:" + live) && !!store.get("inv:" + held);
    const gone = !store.get("inv:" + E.door.inv) && !store.get("inv:" + G.door.inv), held2 = !!store.get("dd:" + E.door.inv) && !!store.get("dd:" + G.door.inv);
    check(before && names === [live, held].sort().join() && !!dropped && dropped.ok === true && verb && kept && gone && held2,
      "rsA4dropverb a refused door request is dropped by the id the relay served, in dropDoor with an empty drop: the knocks held " + before
      + ", the files name " + (names === [live, held].sort().join() ? "a live invitation and a held request" : names) + ", the call ok " + (!!dropped && dropped.ok)
      + ", dropDoor " + JSON.stringify(body.dropDoor) + " drop " + JSON.stringify(body.drop) + ", the invitation and the held request stand " + kept
      + ", the two requests the relay named are gone " + gone + " and their drops kept " + held2);
  } catch (e) {
    check(false, "rsA4dropverb threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* The 10-minute grace of a served request that never opens is exact: one millisecond short of it the watch leaves the request, at exactly
   the grace it hands it back. */
LEGS.rsA4graceedge = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4graceedge");
    const { lab, world, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const people = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } };
    const X = a4Desk(world, lab, s, "a4-xan", "xan");
    X.door.box = crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("hex");
    desks.push(X); X.ch.start(); await settle(X.ch); await s.runner.sync(); await s.runner.idle();
    const asked = K.askedOf(s.teamsFile, s.teamId, X.who.keyId);
    const unfiled = !fs.existsSync(path.join(s.mirror, "desks", X.who.keyId, "join.json"));
    const GRACE = 10 * 60 * 1000;
    const handedAt = async (ms) => ((await a4Watch(s, { teamsFile: s.teamsFile, people, now: new Date(asked.at + ms).toISOString() })).dropDoors || [])
      .some((x) => x.desk === X.who.keyId);
    const edge = [await handedAt(0), await handedAt(GRACE - 1), await handedAt(GRACE), await handedAt(GRACE + 1)];
    check(!!asked && Number.isSafeInteger(asked.at) && asked.door === X.door.inv && unfiled && JSON.stringify(edge) === "[false,false,true,true]",
      "rsA4graceedge a served request that never opens is left at its fetch and one millisecond short of the 10-minute grace, handed back at exactly the grace"
      + " and after it: " + JSON.stringify(edge) + " (never filed " + unfiled + ")");
  } catch (e) {
    check(false, "rsA4graceedge threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A door request whose drop the relay confirmed, or that the relay did not hold at three looks, leaves the desks the watch judges
   (askedDoorDesks), so no later pass hands it back again; the id the relay served stays kept, and a later request of the same desk is judged. */
LEGS.rsA4doorpruned = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4doorpruned");
    const { lab, world, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const store = world.store(s.rt);
    const people = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } };
    const sealed = (name, word) => {
      const d = a4Desk(world, lab, s, name, word);
      d.door.box = crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("hex");
      return d;
    };
    const X = sealed("a4-xan", "xan"), Y = sealed("a4-yve", "yve");
    for (const d of [X, Y]) { desks.push(d); d.ch.start(); await settle(d.ch); await s.runner.sync(); await s.runner.idle(); }
    const listed = (d) => K.askedDoorDesks(s.teamsFile, s.teamId).indexOf(d.who.keyId) >= 0;
    const past = () => a4Watch(s, { teamsFile: s.teamsFile, people, now: new Date(Date.now() + 11 * 60 * 1000).toISOString() });
    const handed = (r, d) => (r.dropDoors || []).some((x) => x.desk === d.who.keyId);
    const before = listed(X) && listed(Y) && !!store.get("inv:" + X.door.inv);
    /* The relay confirms the drop of X's request: X is no longer judged, though the id it served stays kept. */
    const p1 = await past();
    const dropped = await s.runner.dropDoors(s.teamId, [X.who.keyId]);
    const confirmed = !!dropped && dropped.ok === true && dropped.dropped.indexOf(X.door.inv) >= 0;
    const pruned = !listed(X) && listed(Y) && K.askedOf(s.teamsFile, s.teamId, X.who.keyId).door === X.door.inv;
    const p2 = await past();
    /* A request of X's that the relay supersedes without a door id, as a withdrawal does, leaves it unjudged; a later request is judged. */
    const a = K.askedOf(s.teamsFile, s.teamId, X.who.keyId);
    K.markAsked(s.teamsFile, s.teamId, X.who.keyId, { id: a.id, epoch: a.epoch, counter: a.counter + 1 });
    const withdrawn = !listed(X) && K.askedOf(s.teamsFile, s.teamId, X.who.keyId).door === X.door.inv;
    K.markAsked(s.teamsFile, s.teamId, X.who.keyId, { id: "f".repeat(32), epoch: a.epoch, counter: a.counter + 2, door: "e".repeat(32) });
    const again = listed(X);
    /* Y's request is not held by the relay: three looks leave it, and not before. */
    store.del("inv:" + Y.door.inv);
    const looks = [];
    /* A moment apart, as looks are: the relay refuses a second call of the same millisecond as a repeat. */
    for (let i = 0; i < 3; i++) { await new Promise((r) => setTimeout(r, 20)); await s.runner.dropDoors(s.teamId, [Y.who.keyId]); looks.push(listed(Y)); }
    check(before && handed(p1, X) && handed(p1, Y) && confirmed && pruned && !handed(p2, X) && handed(p2, Y) && withdrawn && again
      && JSON.stringify(looks) === "[true,true,false]",
      "rsA4doorpruned a door request whose drop the relay confirmed leaves the desks the watch judges, its served id kept, and one the relay did not hold at three looks does"
      + " at the third: judged before " + before + ", handed back " + [handed(p1, X), handed(p1, Y)] + ", confirmed " + confirmed + ", pruned " + pruned
      + ", handed again " + [handed(p2, X), handed(p2, Y)] + ", a withdrawal keeps it pruned " + withdrawn + ", a later request is judged " + again
      + ", looks " + JSON.stringify(looks));
  } catch (e) {
    check(false, "rsA4doorpruned threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A QUIET TEAM'S UNOPENABLE DOOR REQUESTS CLEAR: sixty-four requests sealed to a box the lead does not hold are fetched and filed nowhere,
   so the team's folder never moves; the shell's look, which skips a team whose folder stamp has not moved, still goes past the stamp at
   WATCH_IDLE_MS, hands them all back past their grace, and one drop call clears the relay's rows. The shell's gate is held to the text
   that calls watchDue, and the loop runs the five-minute ticks of src/team-watch.mjs with the stamp it reads. */
LEGS.rsA4quiet = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4quiet");
    const { lab, world, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const store = world.store(s.rt);
    const Wt = await import("../src/team-watch.mjs");
    const people = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } };
    const N = 64;
    for (let i = 0; i < N; i++) {
      const d = a4Desk(world, lab, s, "a4-q" + i, "q" + i);
      d.door.box = crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("hex");
      desks.push(d); d.ch.start(); await settle(d.ch);
      /* The relay takes sixteen knocks of a team in an hour: the relay's clock and the lead's go on an hour after each sixteen, which the lead
         fetches before, so the sixty-four are held together at the relay. */
      if (i % 16 === 15) { await s.runner.sync(); await s.runner.idle(); world.R.clock.now += 61 * 60 * 1000; s.setClock(world.R.clock.now); }
    }
    await s.runner.sync(); await s.runner.idle();
    const rows = () => store.list("inv:").filter(([, v]) => v && v.door === true).length;
    const held = rows(), judged = K.askedDoorDesks(s.teamsFile, s.teamId).length;
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const gate = shell.indexOf("if (!W.watchDue({ changed, forced, held: watchHeld.has(key), owed: owedReseal || newNames || readBack.has(t.team), editions: editionsMoved, lastAt: watchLooked.get(key), now: Date.now() })) return;");
    const gated = gate > 0 && shell.indexOf("watchLooked.set(key, Date.now());", gate) > gate;
    /* The shell's per-team gate, run at each tick with the stamp the shell reads. */
    const memo = new Map(), T0 = Date.now(), stamps = new Set(), passes = [];
    let was, lastAt, clearedAt = null, handed = 0;
    for (let k = 0; k <= 14 && clearedAt === null; k++) {
      const now = T0 + k * Wt.WATCH_MS, stamp = Wt.folderStamp(s.mirror, memo);
      stamps.add(stamp);
      if (!Wt.watchDue({ changed: stamp !== was, forced: false, held: false, owed: false, editions: false, lastAt, now })) continue;
      lastAt = now; was = stamp; passes.push(k * 5);
      const r = await a4Watch(s, { teamsFile: s.teamsFile, people, now: new Date(now).toISOString() });
      handed = Math.max(handed, (r.dropDoors || []).length);
      if ((r.dropDoors || []).length) await s.runner.dropDoors(s.teamId, r.dropDoors.map((x) => x.desk));
      if (rows() === 0) clearedAt = k * 5;
    }
    check(gated && held === N && judged === N && stamps.size === 1 && JSON.stringify(passes) === "[0,60]" && handed === N && clearedAt === 60
      && clearedAt <= (Wt.WATCH_IDLE_MS + Wt.WATCH_MS) / 60000 && K.askedDoorDesks(s.teamsFile, s.teamId).length === 0,
      "rsA4quiet " + N + " unopenable door requests on a team whose folder never moves are all handed back and dropped at the hourly look, within " + (Wt.WATCH_IDLE_MS + Wt.WATCH_MS) / 60000
      + " minutes: the shell gate calls watchDue " + gated + ", held at the relay " + held + ", judged " + judged + ", stamps seen " + stamps.size + ", looks at minutes "
      + JSON.stringify(passes) + ", handed back " + handed + ", cleared at minute " + clearedAt + ", rows left " + rows());
  } catch (e) {
    check(false, "rsA4quiet threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A request whose own file names no door id, or one that is not an id, is still a request the door served: a stranger's is refused and
   handed back, and dropped at the relay by the id the relay served for it, its drop kept against the door; a known person's request
   naming no door id is let in as before. */
LEGS.rsA4doorless = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4doorless");
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const ask = async (d) => { desks.push(d); d.ch.start(); await settle(d.ch); await s.runner.sync(); await s.runner.idle(); };
    const store = world.store(s.rt);
    const E = a4Desk(world, lab, s, "a4-eve", "eve", undefined, () => undefined);
    const G = a4Desk(world, lab, s, "a4-gil", "gil", undefined, () => "not-a-door-id");
    await ask(E); await ask(G);
    const fileOf = (d) => { try { return JSON.parse(read(s.mirror, "desks/" + d.who.keyId + "/join.json")); } catch { return null; } };
    const shapes = !!fileOf(E) && fileOf(E).door === undefined && !!fileOf(G) && fileOf(G).door === "not-a-door-id";
    const before = !!store.get("inv:" + E.door.inv) && !!store.get("inv:" + G.door.inv);
    /* As the shell calls the watch: with this Studio's teams.json, where the id the relay served for each fetched request is kept. */
    const re = await a4Watch(s, { teamsFile: s.teamsFile, people: { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } } });
    const handed = (re.dropDoors || []).map((x) => x.desk).sort().join() === [E.who.keyId, G.who.keyId].sort().join();
    const from = invitePosts(s.t).length;
    const dropped = await s.runner.dropDoors(s.teamId, (re.dropDoors || []).map((x) => x.desk));
    const body = invitePosts(s.t).slice(from)[0] || {};
    const verb = Array.isArray(body.dropDoor) && body.dropDoor.slice().sort().join() === [E.door.inv, G.door.inv].sort().join();
    const gone = !store.get("inv:" + E.door.inv) && !store.get("inv:" + G.door.inv) && !!store.get("dd:" + E.door.inv) && !!store.get("dd:" + G.door.inv);
    check(shapes && before && re.admitted.length === 0 && handed && !!dropped && dropped.ok === true && verb && gone,
      "rsA4doorless a stranger's request naming no door id, and one naming a malformed one, are refused " + JSON.stringify(re.admitted) + " and handed back "
      + handed + ", dropped at the relay by the ids it served " + JSON.stringify(body.dropDoor) + ", the rows gone and their drops kept " + gone
      + " (files shaped " + shapes + ", held before " + before + ")");
    /* the control: a known person's request with no door id */
    const D = a4Desk(world, lab, s, "a4-ada", "ada", undefined, () => undefined);
    await ask(D);
    const r = await a4Watch(s, { teamsFile: s.teamsFile, people: { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } } });
    const knownOk = !!fileOf(D) && fileOf(D).door === undefined && r.admitted.length === 1 && r.admitted[0] === D.who.keyId
      && !(r.dropDoors || []).some((x) => x.desk === D.who.keyId);
    check(knownOk, "rsA4doorknown a known person's request naming no door id is still let in " + JSON.stringify(r.admitted) + " and not handed back to be dropped");
  } catch (e) {
    check(false, "rsA4doorless threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* Any request the door served is dropped once a pass does not let it in, whatever its file says: from door sessions, a stranger's
   genuine request naming an invitation that does not hold, one naming another team, and one whose signature fails, are each handed
   back after one pass of the watch and dropped at the relay by the id it served. A roster desk's request stays. */
LEGS.rsA4doorshapes = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4doorshapes");
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const ask = async (d) => { desks.push(d); d.ch.start(); await settle(d.ch); await s.runner.sync(); await s.runner.idle(); };
    const store = world.store(s.rt);
    const ada = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } };
    /* a known person's desk let in first, so the pass after it holds a roster desk whose request is still in the mirror */
    const D = a4Desk(world, lab, s, "a4-ada", "ada");
    await ask(D);
    const first = await a4Watch(s, { teamsFile: s.teamsFile, people: ada });
    const shapes = {
      invite: a4Desk(world, lab, s, "a4-eve", "eve", undefined, undefined, { req: (q) => { q.invite = { id: "0123456789abcdef", proof: hex(32) }; } }),
      team: a4Desk(world, lab, s, "a4-gil", "gil", undefined, undefined, { req: (q) => { q.team = "t-" + hex(8); } }),
      signature: a4Desk(world, lab, s, "a4-hal", "hal", undefined, undefined, { broken: true }),
    };
    for (const d of Object.values(shapes)) await ask(d);
    const held = Object.fromEntries(Object.entries(shapes).map(([k, d]) => [k, !!d.door.inv && !!store.get("inv:" + d.door.inv)]));
    const re = await a4Watch(s, { teamsFile: s.teamsFile, people: ada });
    const named = (re.dropDoors || []).map((x) => x.desk);
    const dropped = await s.runner.dropDoors(s.teamId, named);
    const gone = Object.fromEntries(Object.entries(shapes).map(([k, d]) => [k, !store.get("inv:" + d.door.inv) && !!store.get("dd:" + d.door.inv)]));
    const rosterKept = !named.includes(D.who.keyId);
    const ok = first.admitted.length === 1 && Object.values(held).every(Boolean) && re.admitted.length === 0
      && Object.values(shapes).every((d) => named.includes(d.who.keyId)) && !!dropped && dropped.ok === true && Object.values(gone).every(Boolean) && rosterKept;
    check(ok, "rsA4doorshapes after one pass, a door request naming an invitation that does not hold, another team, or a failing signature is handed back"
      + " and dropped at the relay by its served id " + JSON.stringify(gone) + " (held before " + JSON.stringify(held) + ", handed " + named.length
      + ", call " + (!!dropped && dropped.ok) + "), and the roster desk's request is not handed back " + rosterKept);
  } catch (e) {
    check(false, "rsA4doorshapes threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* Two requests the door served that a pass leaves standing: a known person's left for the lead by its kind is not handed back, and one
   whose file is not yet in the mirror, though the fetch already keeps its served id, is not handed back until the file lands, when it
   is let in. */
LEGS.rsA4doorwait = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4doorwait");
    const { lab, world, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const ask = async (d) => { desks.push(d); d.ch.start(); await settle(d.ch); await s.runner.sync(); await s.runner.idle(); };
    const people = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() }, [a4Person("bea")]: { code: a4Code("bea"), at: Date.now() } } };
    const handed = (r, d) => (r.dropDoors || []).some((x) => x.desk === d.who.keyId);
    /* the control: a known person's request of a kind the watch leaves for the lead */
    const K1 = a4Desk(world, lab, s, "a4-ada", "ada", undefined, undefined, { req: (q) => { q.desk.kind = "studio"; } });
    await ask(K1);
    const r1 = await a4Watch(s, { teamsFile: s.teamsFile, people });
    const kindKept = r1.admitted.length === 0 && (r1.skipped || []).some((x) => x.id === K1.who.keyId && x.why === "kind") && !handed(r1, K1);
    /* a known person's request fetched, its file not yet in the mirror */
    const B = a4Desk(world, lab, s, "a4-bea", "bea");
    await ask(B);
    const at = path.join(s.mirror, "desks", B.who.keyId, "join.json"), aside = path.join(lab, "bea-join-aside.json");
    const servedKept = !!B.door.inv && fs.existsSync(at);
    fs.renameSync(at, aside);
    const r2 = await a4Watch(s, { teamsFile: s.teamsFile, people });
    const unfiledKept = !handed(r2, B) && r2.admitted.indexOf(B.who.keyId) < 0;
    fs.renameSync(aside, at);
    const r3 = await a4Watch(s, { teamsFile: s.teamsFile, people });
    const landedIn = r3.admitted.indexOf(B.who.keyId) >= 0 && !handed(r3, B) && !handed(r3, K1);
    check(kindKept && servedKept && unfiledKept && landedIn,
      "rsA4doorwait a known person's request left for the lead by its kind is not handed back " + kindKept + "; a known person's request whose file is"
      + " not yet in the mirror is not handed back inside the grace " + unfiledKept + " and is let in once it lands " + landedIn + " (fetched " + servedKept + ", handed "
      + JSON.stringify([r1, r2, r3].map((r) => (r.dropDoors || []).length)) + ")");
  } catch (e) {
    check(false, "rsA4doorwait threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A request the door served, signed by its desk and sealed to a key the lead does not hold, is fetched and never filed: a pass inside the
   grace leaves it, a pass past the grace hands it back, and it is dropped at the relay by its served id, the row gone and its drop kept. */
LEGS.rsA4doorsealed = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4doorsealed");
    const { lab, world, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const store = world.store(s.rt);
    const people = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } };
    const X = a4Desk(world, lab, s, "a4-xan", "xan");
    X.door.box = crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).subarray(12).toString("hex");
    desks.push(X); X.ch.start(); await settle(X.ch); await s.runner.sync(); await s.runner.idle();
    const asked = K.askedOf(s.teamsFile, s.teamId, X.who.keyId);
    const fetched = !!X.door.inv && !!store.get("inv:" + X.door.inv) && store.get("inv:" + X.door.inv).uploaded === true && !!asked && asked.door === X.door.inv;
    const unfiled = !fs.existsSync(path.join(s.mirror, "desks", X.who.keyId, "join.json"));
    const handed = (r) => (r.dropDoors || []).some((x) => x.desk === X.who.keyId);
    const inside = await a4Watch(s, { teamsFile: s.teamsFile, people });
    const past = await a4Watch(s, { teamsFile: s.teamsFile, people, now: new Date(Date.now() + 11 * 60 * 1000).toISOString() });
    const dropped = await s.runner.dropDoors(s.teamId, (past.dropDoors || []).map((x) => x.desk));
    const gone = !store.get("inv:" + X.door.inv) && !!store.get("dd:" + X.door.inv);
    check(fetched && unfiled && !handed(inside) && handed(past) && !!dropped && dropped.ok === true && gone,
      "rsA4doorsealed a request the door served that never opens here is left inside the grace " + !handed(inside) + ", handed back past it "
      + handed(past) + " and dropped at the relay by its served id, the row gone and its drop kept " + gone + " (fetched and sent " + fetched
      + ", never filed " + unfiled + ")");
  } catch (e) {
    check(false, "rsA4doorsealed threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A desk let in at the standing door that took its request back at the relay before the lead's enrolment: the relay refuses the set as
   withdrawn, Studio opens the desk's own signed deletion under the door's seal, takes it off the roster and enrols the rest in the same
   sync, so a removal in that set lands and the next sync owes the relay nothing. */
LEGS.rsA4withdrawn = async () => a4Withdrawn("rsA4withdrawn", "");
/* The same on the lead's second computer, which never fetched the desk's request: its store holds no record of it. */
LEGS.rsA4withdrawnSecond = async () => a4Withdrawn("rsA4withdrawnSecond", "second");
/* And where no record of the request exists anywhere, so it cannot be proved: the refusal is said, naming the desk, and nothing is taken off. */
LEGS.rsA4withdrawnSaid = async () => a4Withdrawn("rsA4withdrawnSaid", "none");
async function a4Withdrawn(leg, mode) {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    const said = [];
    L = await a4Lead(leg, { say: (l) => said.push(String(l)) });
    const { world, lab, s, A } = L;
    await s.runner.sync(); await s.runner.idle();
    const store = world.store(s.rt);
    const first = !!store.get("dev:" + A.keyId);
    const D = a4Desk(world, lab, s, "a4-dee", "dee"), M = a4Desk(world, lab, s, "a4-mo", "mo");
    for (const d of [D, M]) { desks.push(d); d.ch.start(); await settle(d.ch); }
    await s.runner.sync(); await s.runner.idle();
    const people = { [s.teamId]: { [a4Person("dee")]: { code: a4Code("dee"), at: Date.now() }, [a4Person("mo")]: { code: a4Code("mo"), at: Date.now() } } };
    const forget = () => {
      const doc = JSON.parse(fs.readFileSync(s.teamsFile, "utf8"));
      delete doc.teams[s.teamId].relay.asked;
      fs.writeFileSync(s.teamsFile, JSON.stringify(doc, null, 1) + "\n");
    };
    if (mode === "none") forget();
    const yes = await a4Watch(s, { people, teamsFile: s.teamsFile });
    if (mode === "second") forget();
    D.door.off = true; /* the desk does not write its request again when the relay names it afresh */
    fs.unlinkSync(path.join(lab, "a4-dee", "desks", D.who.keyId, "join.json")); await settle(D.ch);
    const taken = (store.get("inv:" + D.door.inv) || {}).withdrawn === true;
    /* A, a desk of the roster, is taken off in the same set. */
    const h = await heldTeam(s.mirror, { key: s.keyAt });
    const next = await newEpoch(h.team, { key: s.keyAt, remove: A.keyId, secret: labSecret(s.keyAt) });
    K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, next.teamKey);
    await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
    const r = await s.runner.sync(); await s.runner.idle();
    const synced = (r || []).every((x) => x.ok === true);
    const landed = !!store.get("gone:" + A.keyId) && !store.get("dev:" + A.keyId) && !!store.get("dev:" + M.who.keyId) && !store.get("dev:" + D.who.keyId);
    const after = await heldTeam(s.mirror, { key: s.keyAt });
    const ids = after.team ? (after.team.roster || []).filter((e) => e && e.desk).map((e) => e.desk.id) : [];
    const posts = s.t.log.filter((l) => l === "POST devices").length;
    await s.runner.sync(); await s.runner.idle();
    const quiet = s.t.log.filter((l) => l === "POST devices").length === posts;
    if (mode === "none") {
      const told = said.filter((l) => l.indexOf(D.who.keyId) >= 0 && /taken back/.test(l)).length;
      check(first && yes.admitted.length === 2 && taken && !synced && !landed && ids.indexOf(D.who.keyId) >= 0 && told >= 1,
        leg + " a withdrawal that cannot be proved is said, naming the desk, and takes no one off: sync ok " + synced + ", on the roster "
        + (ids.indexOf(D.who.keyId) >= 0) + ", said " + told + " " + JSON.stringify(said.slice(-3)));
      return;
    }
    check(first && yes.admitted.length === 2 && taken && synced && landed && ids.indexOf(D.who.keyId) < 0 && ids.indexOf(M.who.keyId) >= 0 && quiet,
      leg + " a door-admitted desk that took its request back is taken off the roster and the rest enrolled in the same sync: first enrolled " + first
      + ", admitted " + yes.admitted.length + ", withdrawn at the relay " + taken + ", sync ok " + synced + ", the removal landed, the other enrolled and the"
      + " withdrawn one not " + landed + ", withdrawn on the roster " + (ids.indexOf(D.who.keyId) >= 0) + ", nothing owed after " + quiet);
  } catch (e) {
    check(false, leg + " threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
}

/* A desk on the roster that was not let in at the door (its entry names none) and took its request back at the relay has no door seal to prove
   that under, so it cannot be taken off. It must not stall the lead's sync: the rest are enrolled without its key, it stays on the roster,
   and nothing is owed to the relay afterwards. */
LEGS.rsA4nonauto = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    const said = [];
    L = await a4Lead("rsA4nonauto", { say: (l) => said.push(String(l)) });
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const store = world.store(s.rt);
    const D = a4Desk(world, lab, s, "a4-dee", "dee"), M = a4Desk(world, lab, s, "a4-mo", "mo");
    for (const d of [D, M]) { desks.push(d); d.ch.start(); await settle(d.ch); }
    await s.runner.sync(); await s.runner.idle();
    const people = { [s.teamId]: { [a4Person("dee")]: { code: a4Code("dee"), at: Date.now() }, [a4Person("mo")]: { code: a4Code("mo"), at: Date.now() } } };
    const yes = await a4Watch(s, { people, teamsFile: s.teamsFile });
    D.door.off = true;
    fs.unlinkSync(path.join(lab, "a4-dee", "desks", D.who.keyId, "join.json")); await settle(D.ch);
    const taken = (store.get("inv:" + D.door.inv) || {}).withdrawn === true;
    /* The roster names no door for dee's desk, as a desk let in by anything but the standing door. */
    const h = await heldTeam(s.mirror, { key: s.keyAt });
    const edited = withDesk(withoutDesk(h.team, D.who.keyId), { id: D.who.keyId, key: D.who.pub, box: D.who.box.pub });
    await writeTeam(s.mirror, edited, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
    const r = await s.runner.sync(); await s.runner.idle();
    const synced = (r || []).every((x) => x.ok === true);
    const enrolled = !!store.get("dev:" + M.who.keyId) && !store.get("dev:" + D.who.keyId);
    const after = await heldTeam(s.mirror, { key: s.keyAt });
    const ids = after.team ? (after.team.roster || []).filter((e) => e && e.desk).map((e) => e.desk.id) : [];
    const posts = s.t.log.filter((l) => l === "POST devices").length;
    await s.runner.sync(); await s.runner.idle();
    const quiet = s.t.log.filter((l) => l === "POST devices").length === posts;
    check(yes.admitted.length === 2 && taken && synced && enrolled && ids.indexOf(D.who.keyId) >= 0 && ids.indexOf(M.who.keyId) >= 0 && quiet,
      "rsA4nonauto a desk with no door on the roster that took its request back does not stall the sync: the new desk is enrolled and it is not, it stays"
      + " on the roster, and nothing is owed after: admitted " + yes.admitted.length + ", withdrawn at the relay " + taken + ", sync ok " + synced
      + ", enrolled " + enrolled + ", on the roster " + (ids.indexOf(D.who.keyId) >= 0) + ", quiet " + quiet);
  } catch (e) {
    check(false, "rsA4nonauto threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* A request that carries an invitation's proof, which is how one arrived by a token, is not let in by the watch whoever it names; the same
   person's desk without one is. Rows an invitation once left in teams.json are forgotten
   as the file is read, and a write after that leaves none. */
LEGS.rsA4token = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4token");
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const T = a4Desk(world, lab, s, "a4-ada", "ada", undefined, undefined, { req: (r) => { r.invite = { id: hex(16), proof: hex(32) }; } });
    const D = a4Desk(world, lab, s, "a4-mo", "mo");
    for (const d of [T, D]) { desks.push(d); d.ch.start(); await settle(d.ch); }
    await s.runner.sync(); await s.runner.idle();
    const people = { [s.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() }, [a4Person("mo")]: { code: a4Code("mo"), at: Date.now() } } };
    const r = await a4Watch(s, { people, teamsFile: s.teamsFile });
    const sentWith = (() => { try { return !!JSON.parse(read(s.mirror, "desks/" + T.who.keyId + "/join.json")).invite; } catch { return false; } })();
    check(sentWith && r.admitted.length === 1 && r.admitted[0] === D.who.keyId,
      "rsA4token a known person's request carrying an invitation's proof is not let in " + sentWith + ", and the same watch lets in another known person's without one "
      + JSON.stringify(r.admitted));
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "relay-studio-oldrows-")), "teams.json"), team = "t-" + crypto.randomBytes(8).toString("hex");
    const row = { secret: "AAAA", made: "", expires: "", name: "x", state: "live" };
    fs.writeFileSync(file, JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: { [team]: { keys: {}, invites: { "0123456789abcdef": row },
      relay: { rt: crypto.randomBytes(16).toString("hex"), url: "https://relay.test/relay/v1" } } } }, null, 1) + "\n");
    const listed = K.relayTeams(file).some((w) => w.team === team);
    K.markRelay(file, team, { headAt: 1 });
    const text = fs.readFileSync(file, "utf8");
    check(listed && text.indexOf("invites") < 0 && text.indexOf("relay.test") >= 0,
      "rsA4token the invitation rows a teams file still holds are forgotten as it is read and a write keeps none, the team's relay kept: read " + listed
      + ", rows left " + (text.indexOf("invites") >= 0));
  } catch (e) {
    check(false, "rsA4token threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* The id the relay served for a door request fills a request record kept without one (fetched before the relay served it) and is kept when a
   newer record comes without it; nothing else of a kept record moves, and a record of another request or an older one does not take it. */
LEGS.rsA4doorfill = async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "relay-studio-doorfill-"));
  const file = path.join(dir, "teams.json"), team = "t-" + crypto.randomBytes(8).toString("hex"), desk = "k-" + crypto.randomBytes(8).toString("hex");
  fs.writeFileSync(file, JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: { [team]: {
    relay: { rt: crypto.randomBytes(16).toString("hex"), url: "https://relay.test/relay/v1" } } } }, null, 1) + "\n");
  const rec = (counter, door) => Object.assign({ id: crypto.randomBytes(16).toString("hex"), epoch: 1, counter }, door ? { door } : {});
  const d1 = hex(16), d2 = hex(16), base = rec(2);
  const got = () => K.askedOf(file, team, desk) || {};
  const ok = {};
  ok.first = K.markAsked(file, team, desk, base) === true && got().door === undefined;
  ok.otherRequestRefused = K.markAsked(file, team, desk, Object.assign(rec(2, d2), {})) === false && got().door === undefined && got().id === base.id;
  ok.filled = K.markAsked(file, team, desk, Object.assign({}, base, { door: d1 })) === true && got().door === d1 && got().id === base.id && got().counter === 2;
  ok.notChanged = K.markAsked(file, team, desk, Object.assign({}, base, { door: d2 })) === false && got().door === d1;
  /* The same request served again without the id (from a held row) moves nothing; a new request starts with none until it is served one. */
  ok.sameKept = K.markAsked(file, team, desk, { id: base.id, epoch: 1, counter: 2 }) === false && got().door === d1;
  const newer = rec(3);
  ok.newStartsBare = K.markAsked(file, team, desk, newer) === true && got().id === newer.id && got().door === undefined;
  const fourth = rec(4, d2);
  ok.replaced = K.markAsked(file, team, desk, fourth) === true && got().door === d2;
  ok.sameLaterKeeps = K.markAsked(file, team, desk, { id: fourth.id, epoch: 1, counter: 5 }) === true && got().door === d2 && got().counter === 5;
  ok.newerOtherBare = K.markAsked(file, team, desk, rec(6)) === true && got().door === undefined;
  ok.olderRefused = K.markAsked(file, team, desk, rec(1, d1)) === false && got().door === undefined;
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* the folder is the system's to clear */ }
  check(Object.values(ok).every((v) => v === true), "rsA4doorfill a request record kept without the served door id takes it at the same counter and only that field, a record of the same request without one keeps it and a new request starts with none: " + g2Line(ok));
};

/* A refused desk whose request has no served id on this computer is dropped for nothing and the answer names the desk, so the caller says so. */
LEGS.rsA4dropunserved = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [];
  try {
    L = await a4Lead("rsA4dropunserved");
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const E = a4Desk(world, lab, s, "a4-eve", "eve");
    desks.push(E); E.ch.start(); await settle(E.ch); await s.runner.sync(); await s.runner.idle();
    const doc = JSON.parse(fs.readFileSync(s.teamsFile, "utf8"));
    const kept = doc.teams[s.teamId].relay.asked[E.who.keyId];
    delete kept.door;
    fs.writeFileSync(s.teamsFile, JSON.stringify(doc, null, 1) + "\n");
    const from = invitePosts(s.t).length;
    const r = await s.runner.dropDoors(s.teamId, [E.who.keyId]);
    const again = await s.runner.dropDoors(s.teamId, [E.who.keyId]);
    const posts = invitePosts(s.t).length - from;
    const held = !!world.store(s.rt).get("inv:" + E.door.inv);
    /* The desk is served its id and dropped; a later request of it that again comes without one is said again. */
    const setDoor = (door) => {
      const d2 = JSON.parse(fs.readFileSync(s.teamsFile, "utf8"));
      const rec = d2.teams[s.teamId].relay.asked[E.who.keyId];
      if (door) rec.door = door; else delete rec.door;
      fs.writeFileSync(s.teamsFile, JSON.stringify(d2, null, 1) + "\n");
    };
    setDoor(E.door.inv);
    const served = await s.runner.dropDoors(s.teamId, [E.who.keyId]);
    const dropped = !world.store(s.rt).get("inv:" + E.door.inv);
    setDoor(null);
    const later = await s.runner.dropDoors(s.teamId, [E.who.keyId]);
    check(!!r && r.ok === true && Array.isArray(r.dropped) && r.dropped.length === 0 && Array.isArray(r.unserved) && r.unserved.join() === E.who.keyId && posts === 0 && held
      && !!again && again.ok === true && Array.isArray(again.unserved) && again.unserved.length === 0
      && !!served && served.ok === true && served.unserved.length === 0 && dropped && !!later && later.ok === true && later.unserved.join() === E.who.keyId,
      "rsA4dropunserved a refused desk whose request has no served id is named in the answer once and nothing is sent, and again for a later request"
      + " once it was served and dropped: unserved " + JSON.stringify(r && r.unserved) + " then " + JSON.stringify(again && again.unserved)
      + ", calls " + posts + ", the request still held " + held + "; served and dropped " + dropped + ", a later one without an id " + JSON.stringify(later && later.unserved));
  } catch (e) {
    check(false, "rsA4dropunserved threw: " + String(e && e.stack ? e.stack.split(String.fromCharCode(10)).slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* An id the relay no longer holds (its request expired) is asked a few looks and then said once and left, not asked at every look. */
LEGS.rsA4dropgiveup = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let L = null;
  const desks = [], said = [];
  try {
    L = await a4Lead("rsA4dropgiveup", { say: (l) => said.push(String(l)) });
    const { world, lab, s } = L;
    await s.runner.sync(); await s.runner.idle();
    const E = a4Desk(world, lab, s, "a4-eve", "eve");
    desks.push(E); E.ch.start(); await settle(E.ch); await s.runner.sync(); await s.runner.idle();
    world.store(s.rt).del("inv:" + E.door.inv);
    /* The looks of this id are counted in each call's own window, after the channels have gone idle, so a pass of the runner's own
       outside the calls is no look. */
    const answers = [], per = [];
    const looks = () => invitePosts(s.t).filter((b) => JSON.stringify(b || "").indexOf(E.door.inv) >= 0).length;
    for (let i = 0; i < 8; i++) {
      await settle(E.ch); await s.runner.idle();
      const was = looks();
      answers.push(await s.runner.dropDoors(s.teamId, [E.who.keyId]));
      per.push(looks() - was);
    }
    const first = per.slice(0, 3).reduce((n, x) => n + x, 0), rest = per.slice(3).reduce((n, x) => n + x, 0);
    const told = said.filter((l) => l.indexOf(E.door.inv) >= 0).length;
    check(answers.every((r) => r && r.ok === true && r.dropped.length === 0) && first >= 1 && first <= 3 && rest === 0 && told === 1,
      "rsA4dropgiveup an id the relay no longer holds is asked at most three looks and said once, then left: calls per look " + per.join(",") + ", said " + told);
  } catch (e) {
    check(false, "rsA4dropgiveup threw: " + String(e && e.stack ? e.stack.split(String.fromCharCode(10)).slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (L) await L.s.runner.stop();
  }
};

/* Through the shell as Electron drives it with no window: a Studio not signed in makes its team and posts no door; signed in (its
   licence-service.json carrying the reference, as keepWho writes it), its own sync opens the door at that reference, its own watch
   lets in a certified desk of a person admitted to the team (team-people.json) and writes the answer joined, and drops a stranger's
   request at the relay. */
LEGS.rsA4shell = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  const world = await relayWorld(), lab = labDir("relay-rsA4shell");
  const A = deskKeys();
  const S = await shellLead(world, lab, { roster: [A], verbs: ["watchAdmit"] });
  const desks = [];
  const focusUntil = async (done) => { for (let i = 0; i < 8; i++) { await S.shell.fire("focus"); if (await until(done, 5000)) return true; } return false; };
  try {
    const made = await until(() => !!world.store(S.rt) && !!world.store(S.rt).get("dev:" + A.keyId), 20000);
    await S.shell.fire("focus"); await until(() => false, 300);
    const unsignedDoor = S.t.log.filter((l) => /door/.test(l)).length === 0 && world.store(S.rt).get("door") === undefined;
    seatState(path.join(S.ud, "licence-service.json"), { by: "signin", provider: "microsoft", licenceRef: A4_REF });
    fs.writeFileSync(path.join(S.ud, "team-people.json"), JSON.stringify({ [S.teamId]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } }));
    const opened = await focusUntil(() => a4Door(world, S) === A4_REF);
    const D = a4Desk(world, S.lab, S, "a4s-ada", "ada"), E = a4Desk(world, S.lab, S, "a4s-eve", "eve");
    for (const d of [D, E]) { desks.push(d); d.ch.start(); await settle(d.ch); }
    const answered = await focusUntil(() => world.entries(S.rt).some(([k, v]) => k.startsWith("blob:") && v.place === "answer:" + D.door.inv));
    const enrolled = await focusUntil(() => !!world.store(S.rt).get("dev:" + D.who.keyId));
    const droppedE = await focusUntil(() => /^[0-9a-f]{32}$/.test(E.door.inv) && !world.store(S.rt).get("inv:" + E.door.inv));
    const ok = made && unsignedDoor && opened && answered && enrolled && droppedE && S.admitted.indexOf(D.who.keyId) >= 0 && S.admitted.indexOf(E.who.keyId) < 0;
    check(ok, "rsA4shell through the shell: not signed in, the team is made and no door is posted " + unsignedDoor + "; signed in, the door opens at the"
      + " reference " + opened + ", the watch lets in an admitted person's certified desk and writes joined at its door id " + answered + ", the sync"
      + " enrols it " + enrolled + ", and a stranger's request is dropped at the relay " + droppedE);
  } catch (e) {
    check(false, "rsA4shell threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    await S.shell.done();
  }
};

/* ARRIVALS IN A LARGE TEAM GO TOGETHER. A team of forty-eight: the forty-ninth and the fiftieth are let in as they come; whoever comes next waits.
   A member taken off meanwhile goes at once, with the one waiting behind; the next one waits, Studio closes, and its next start lets them in first;
   and two who come after that are let in together at the end of the wait. The leader is told of a request a look left standing, and of no other. */
LEGS.rsA4gather = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY, wasGather = process.env.STUDIO_TEST_GATHER;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB; process.env.STUDIO_TEST_GATHER = "600000";
  const world = await relayWorld(), lab = labDir("relay-rsA4gather"), roster = Array.from({ length: 48 }, () => deskKeys()), desks = [], lets = [];
  /* The leader's list as the service answers it: Gus on this team by a Join, whom nothing kept here names. */
  let away = false, team = "";
  const listed = (base) => Object.assign({}, base, { request: async (method, url, headers, body) => {
    if (!/\/v1\/person\/list$/.test(String(url))) return base.request(method, url, headers, body);
    if (away) throw new Error("the lab's licence service is not reached");
    const people = [{ person: a4Person("gus"), signedIn: "2026-01-02", name: "Gus Lark", team, seated: true }];
    return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people, asks: [], invites: [], moves: [], orders: [] })), header: () => null };
  } });
  const words = ["ada", "bo", "cy", "dee", "ed", "fay"], S = await shellLead(world, lab, { roster, recovery: true, notes: true, wrap: listed, verbs: ["watchAdmit", "seatProofs", "removeMember", "signTeamAgain", "resealBehind", "readAllTeams"],
    /* Eve's is made a request the look leaves for the leader to see (watchAdmit's `waits`), so it is not dropped at the relay. */
    onAdmit: (r) => { lets.push({ epoch: r.written.epoch, ids: r.admitted.slice() }); if (stays) r.waits = [stays]; } });
  let stays = "";
  team = S.teamId;
  const ids = async () => ((await heldTeam(S.mirror, { key: S.keyAt })).team || { roster: [] }).roster.map((e) => e.desk.id), on = async (d) => (await ids()).includes(d.who.keyId);
  const asked = (d) => fs.existsSync(path.join(S.mirror, "desks", d.who.keyId, "join.json"));
  const knock = async (word) => { const d = a4Desk(world, S.lab, S, "a4g-" + word, word); desks.push(d); d.ch.start(); await settle(d.ch); return d; };
  const focused = (done, ms) => orderPass(S.shell, done, ms);
  /* Whether the leader was told, by a notification, that this desk asks to join. */
  const told = (d) => { let j = {}; try { j = JSON.parse(fs.readFileSync(path.join(S.ud, "studio.json"), "utf8")); } catch { j = {}; } return (j.told || []).some((x) => String(x).endsWith(":" + d.who.keyId)); };
  /* Asked, seen by three looks after, and still not on the team. */
  const waits = async (d) => { const seen = await focused(() => asked(d)); for (let i = 0; i < 3; i++) { await S.shell.fire("focus"); await until(() => false, 700); } return seen && !(await on(d)); };
  const got = {};
  try {
    await until(() => !!world.store(S.rt) && !!world.store(S.rt).get("dev:" + roster[0].keyId), 20000);
    seatState(path.join(S.ud, "licence-service.json"), { by: "signin", provider: "microsoft", licenceRef: A4_REF });
    fs.writeFileSync(path.join(S.ud, "team-people.json"), JSON.stringify({ [S.teamId]: Object.fromEntries(words.map((w) => [a4Person(w), { via: "admit", at: Date.now() }])) }));
    await focused(() => a4Door(world, S) === A4_REF);
    const ada = await knock("ada"); got.first = await focused(() => on(ada));
    const bo = await knock("bo"); got.fiftieth = await focused(() => on(bo));
    const cy = await knock("cy"), eve = await knock("eve"), gus = await knock("gus"); stays = eve.who.keyId; got.waits = await waits(cy) && await waits(eve) && await waits(gus); got.quiet = !told(cy) && !told(eve) && !told(gus);
    /* Read once, as People reads it, so that a later look which reaches no service waits for it. */
    const read = await S.shell.ask("studio:people-list", S.dir); away = true;
    const off = await S.shell.ask("studio:member-remove", S.dir, S.teamId, roster[5].keyId, true);
    got.off = !!off && off.removed === roster[5].keyId && !(await ids()).includes(roster[5].keyId);
    got.behind = await until(() => on(cy), 15000) && lets.length === 3 && lets[2].epoch === 2;
    /* Gus needs a read of the list, not to be had at that look: the next one lets him in, not the end of the wait Cy's letting in began. */
    got.later = Array.isArray(read.people) && !read.reason && !(await on(gus)); away = false; got.byRead = await until(() => on(gus), 15000) && lets.length === 4;
    got.stranger = await until(() => told(eve), 15000) && !(await on(eve));
    const dee = await knock("dee"); got.again = await waits(dee) && !told(dee);
    process.env.STUDIO_TEST_GATHER = "8000";
    await S.restart(); await S.shell.fire("focus");
    got.nextStart = await until(() => on(dee), 15000) && lets.length === 5;
    const ed = await knock("ed"), fay = await knock("fay");
    got.together = await focused(async () => (await on(ed)) && (await on(fay))) && lets.length === 6 && lets[5].ids.length === 2;
    got.untold = ![cy, gus, dee, ed, fay].some(told);
    got.answered = await focused(() => [cy, dee, ed, fay].every((d) => !!world.store(S.rt).get("dev:" + d.who.keyId)));
  } catch (e) { got.threw = String(e && e.stack || e).split("\n").slice(0, 3).join(" / "); }
  finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    if (wasGather === undefined) delete process.env.STUDIO_TEST_GATHER; else process.env.STUDIO_TEST_GATHER = wasGather;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    await S.shell.done();
  }
  check(Object.keys(got).length === 14 && Object.values(got).every((v) => v === true),
    "rsA4gather in a team of fifty whoever comes after another waits and is let in with the others; a member taken off goes at once and the one waiting follows; one still waiting when Studio closes is let in first at its next start; one who needs a read of the leader's list goes at that read, not at the end of a wait begun meanwhile; and the leader is told of nobody who only waits this out, but of whoever still asks after it: "
    + JSON.stringify({ got, lets: lets.map((x) => [x.epoch, x.ids.length]) }));
};

/* ---- board 926: a team first made on the Etiuda relay ----------------------------------------------------------------- */

/* A lead's Studio at rest: its signing key, a project with one card, and what a leg reads the result with. The shell is
   loaded over it as the other legs load it (loadStudioShell), with the two thread verbs the handler asks for run for real. */
async function leadAtRest(lab, name, noKey, o) {
  const x = o || {};
  const S = await import("../src/studio.mjs");
  const ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json");
  const made = noKey ? null : (x.passphraseFile ? await makeKeyFile({ passphrase: PASS }) : await labLeadKey());
  if (made) {
    fs.writeFileSync(keyAt, JSON.stringify(made, null, 1) + "\n");
    if (x.passphraseFile) namePassphraseFile(keyAt);
  }
  /* The grant the relay comes with (board 935, G3), unless a leg is to be without one (`o.noGrant`) or wants it made otherwise. */
  const grant = made && !x.noGrant ? granted(keyAt, made.public, undefined, x.grantOpts) : null;
  const proj = (await S.newProject(path.join(lab, "projects"), name, [{ code: "en", name: "English" }])).dir;
  const shelf = (await S.addTag(proj, "shelf", { en: "Openers" })).tag.id;
  await S.addCard(proj, shelf, "Warm opening", "Good day, and welcome to Lantern Quay.");
  const projectJson = () => oneTeam(JSON.parse(fs.readFileSync(path.join(proj, "project.json"), "utf8")));
  return { S, ud, keyAt, made, grant, proj, teamsFile: K.teamsFile(ud), vault: shellVault(), projectJson,
    env: Object.assign({ STUDIO_PROJECTS: path.join(lab, "projects"), STUDIO_SIGNING_KEY: keyAt, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB },
      x.passphraseFile ? { STUDIO_KEY_PASSPHRASE: PASS } : {}),
    thread: (verb, ...a) => (verb === "teamFacts" || verb === "startRelayTeam" || verb === "undoRelayTeam" || verb === "chooseTeam" ? S[verb](...a) : {}) };
}
/* The shell asks the relay for the team's space as soon as the team is kept, and the lab does not reach it: that sync has said
   its piece when the shell has printed it, and only then is the shell put down, so it leaves no runner behind. The line comes
   with the sync or not at all, so this wait is not what the part proves. The test architect's profile found h2e
   spending about 63 s of 95 s in three idle stretches that run this ceiling out after the mirrors and the sequence are already
   written. Five seconds is the give-up: the line came inside two in every part that prints it, and a loaded machine gets room (the test architect's read); a
   part that proves the line waits in its own until. */
const shellSettled = (shell) => until(() => shell.said.some((l) => /team t-[0-9a-f]+:|server could not/.test(l)), 5000);
/* A RELAY TEAM WITH A CATALOG ON IT, made as the product makes one: Make a team with no catalog (studio:team-new), then the catalog joins it
   (studio:team-choose). A verb of its own, studio:team-relay, made the team through the catalog until then, and the page never reached it. The reply is shaped as that
   one's was ({ error, created, relay, team }), and carries the choose's refusal where the catalog could not join. */
const madeWithCatalog = async (shell, proj) => {
  const made = await shell.ask("studio:team-new");
  if (!made || made.error || !made.team) return made;
  const chose = await shell.ask("studio:team-choose", proj, made.team.id);
  return chose && chose.error ? chose : Object.assign({}, made, { carried: !!(chose && chose.carried) });
};

/* The lead's choice of the relay, where a team is first made, is one handler in the shell. It mints the relay team id, keeps the
   team's key and the mirror through keepRelay with the built-in address, has the signed team file written into the mirror with the
   relay as its channel, and points the project's publish place at the mirror. Its reply holds no path, address or relay team id. */
LEGS.rs926a = async () => {
  const lab = labDir("relay-rs926a"), R = await leadAtRest(lab, "Lantern Quay");
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: R.thread });
  const have = typeof shell.handlers["studio:team-new"] === "function"; /* the shell answers the one verb that makes a team */
  let reply = null;
  try {
    if (have) { reply = await madeWithCatalog(shell, R.proj); await shellSettled(shell); }
  } finally { shell.done(); }
  const rec = K.relayTeams(R.teamsFile)[0] || null, mirror = rec ? rec.folder : "";
  const kept = rec ? K.keptTeam(R.teamsFile, rec.team) : null;
  const keys = rec ? K.teamKeysOf(R.teamsFile, R.vault)[rec.team] : null;
  const read1 = rec && fs.existsSync(mirror) ? await heldTeam(mirror, { key: R.keyAt }) : { team: null };
  const t = read1.team, project = R.projectJson();
  const facts = rec ? await R.S.teamFacts(R.proj, { key: R.keyAt }) : null;
  const wire = JSON.stringify(reply), seps = (p) => [p, p.split("\\").join("/"), p.split("/").join("\\")];
  const leaks = rec ? seps(mirror).concat(seps(R.ud), [Relay.RELAY_URL, "etiuda.dev", rec.rt]).filter((x) => wire.indexOf(x) >= 0) : ["no team"];
  const ok = {
    handler: have,
    reply: !!reply && reply.error === null && reply.relay === true && reply.created === true && !!reply.team && /^t-[0-9a-f]{16}$/.test(reply.team.id),
    kept: !!rec && !!reply && !!reply.team && rec.team === reply.team.id && rec.url === Relay.RELAY_URL && /^[0-9a-f]{32}$/.test(rec.rt)
      && mirror === K.relayMirror(R.teamsFile, rec.rt) && !!kept && !!kept.relay && kept.relay.rt === rec.rt && kept.folder === mirror
      && kept.sealed === true && kept.epochs.indexOf(1) >= 0,
    key: !!keys && !!keys[1] && keys[1].length === 32,
    file: !!t && !!rec && t.id === rec.team && t.lead.public === R.made.public && t.sealed === true && t.epoch === 1
      && Engine.relayRules().channel.canon(t.channel) === Engine.relayRules().channel.canon({ kind: "relay", rt: rec.rt, url: Relay.RELAY_URL })
      && !!t.ring && t.ring.keys.length === 1 && t.ring.keys[0].catalog === project.id /* MOVED 2026-11-26: the team was made with the catalog on it and no ring entry (keys.length 0); the choose vouches for the catalog in the ring */ && t.catalogs[0] === project.id && t.recovery !== undefined,
    place: !!rec && project.folder === mirror && project.sealedTeam === (rec && rec.team),
    desks: !!facts && facts.file === "ours" && !!facts.team && facts.team.sealed === true && facts.folder === mirror,
    quiet: leaks.length === 0,
    synced: !!rec && shell.said.some((l) => l.indexOf("team " + rec.team) >= 0),
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs926a the lead's choice of the relay is one handler: " + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ")
    + (rec ? "; the relay team kept at <user data>/relay/<its id>, channel " + JSON.stringify(t && t.channel && t.channel.kind) : "; no relay team kept")
    + (leaks.length ? "; the reply leaks " + JSON.stringify(leaks) : "") + (reply && reply.error ? "; error " + JSON.stringify(reply.error) : ""));
};

/* A second team, and the undo. A second press makes another team and the catalog goes on both; a throw part way leaves
   nothing behind: not the team, not its key, not the mirror, and the project's place is as it was. */
LEGS.rs926b = async () => {
  const lab = labDir("relay-rs926b"), R = await leadAtRest(lab, "Lantern Quay");
  let first = null, second = null;
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: R.thread });
  const have = typeof shell.handlers["studio:team-new"] === "function"; /* the shell answers the one verb that makes a team */
  try {
    if (have) { first = await madeWithCatalog(shell, R.proj); await shellSettled(shell); second = await madeWithCatalog(shell, R.proj); }
  } finally { shell.done(); }
  const book = () => { try { return Object.keys(JSON.parse(fs.readFileSync(R.teamsFile, "utf8")).teams); } catch { return []; } };
  /* The team of its own a second press makes takes the catalog too: a catalog goes on as many of its leader's teams as they choose. */
  const rows = (JSON.parse(fs.readFileSync(path.join(R.proj, "project.json"), "utf8")).teams || []).map((r) => r.team);
  const twice = { first: !!first && first.error === null, both: !!second && second.error === null
    && rows.join() === [first && first.team && first.team.id, second.team && second.team.id].join() && rows[0] !== rows[1],
    one: K.relayTeams(R.teamsFile).length === 2 && book().length === 2 };
  /* A key that will not open: the thread throws before it writes, and the shell forgets the team it had kept. */
  const labW = labDir("relay-rs926b-key"), W = await leadAtRest(labW, "Quay Lamps", false, { passphraseFile: true });
  let wrong = null;
  const shellW = await loadStudioShell(W.ud, { env: Object.assign({}, W.env, { STUDIO_KEY_PASSPHRASE: "not-the-passphrase" }), thread: W.thread });
  try { wrong = await madeWithCatalog(shellW, W.proj); } finally { shellW.done(); }
  const none = { refused: !!wrong && !!wrong.error, book: (() => { try { return Object.keys(JSON.parse(fs.readFileSync(W.teamsFile, "utf8")).teams).length === 0; } catch { return true; } })(),
    relays: K.relayTeams(W.teamsFile).length === 0, mirror: !fs.existsSync(path.join(W.ud, "relay")), place: W.projectJson().folder === null };
  /* A write the signing refuses after the mirror is made: a floor above the team's epoch, kept beside the key, refuses the team
     file, and the verb takes back the mirror it made. */
  const labU = labDir("relay-rs926b-undo"), U = await leadAtRest(labU, "Quay Lanes");
  const teamId = "t-" + hex(8), rt = Relay.relayId(), mirror = K.relayMirror(U.teamsFile, rt);
  K.keepTeamKey(U.teamsFile, U.vault, teamId, 1, crypto.randomBytes(32));
  fs.writeFileSync(path.join(path.dirname(U.keyAt), "team-revs.json"), JSON.stringify({ format: 1, kind: "etiuda-studio-team-revs",
    teams: { [teamId]: { [U.made.public]: { epoch: 2, rev: 5 } } } }, null, 1) + "\n");
  let threw = null;
  /* MOVED 2026-11-26 with the folder remnants' retirement. Was: startRelayTeam(U.proj, ...), the team made through the catalog. Now: the team is made on its own (null), and the
     project's place stays null because no catalog is read at all. */
  try {
    await U.S.startRelayTeam(null, { key: U.keyAt, passphrase: labSecret(U.keyAt), teamId, rt, url: Relay.RELAY_URL, mirror, teamKeys: K.teamKeysOf(U.teamsFile, U.vault) });
  } catch (e) { threw = e; }
  const undone = { threw: !!threw && threw.older === true, mirror: !fs.existsSync(mirror), place: U.projectJson().folder === null };
  check(have && twice.first && twice.both && twice.one && Object.keys(none).every((k) => none[k]) && Object.keys(undone).every((k) => undone[k]),
    "rs926b a catalog on a team takes another beside it, and a throw part way leaves nothing behind: handler " + have + ", first press "
    + twice.first + ", the catalog on both " + twice.both + ", two teams kept " + twice.one + "; a key that will not open: " + JSON.stringify(none)
    + "; a write the signing refuses after the mirror is made: " + JSON.stringify(undone));
};

/* The made team is a working team and not only a file: a desk of it, through the lab relay as the other legs use it, reads the team
   file and an edition the project published into its own place. The relay's space is made by the runner, as for any kept relay team. */
LEGS.rs926c = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs926c"), R = await leadAtRest(lab, "Lantern Quay");
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: R.thread });
  let reply = null;
  try {
    { reply = await madeWithCatalog(shell, R.proj); await shellSettled(shell); }
  } finally { shell.done(); }
  const rec = K.relayTeams(R.teamsFile)[0];
  if (!rec) { check(false, "rs926c no relay team was made, so there is nothing for a desk to read" + (reply && reply.error ? ": " + reply.error : "")); return; }
  const teamKey = K.teamKeysOf(R.teamsFile, R.vault)[rec.team][1], mirror = rec.folder;
  /* The lead admits a desk as an admission does: the roster names it, and its entry carries the team key wrapped to its box. */
  const X = deskKeys();
  const held = (await heldTeam(mirror, { key: R.keyAt })).team;
  const roster = withDesk(held, { id: X.keyId, key: X.pub, box: X.box.pub });
  roster.roster.find((e) => e.desk.id === X.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, X.box.pub, rec.team, 1, X.keyId);
  await writeTeam(mirror, roster, { key: R.keyAt, passphrase: labSecret(R.keyAt) });
  /* An edition from Studio's own publish, which names no folder: the project's own place is the mirror. */
  const pub = await R.S.publishProject(R.proj, { notes: "Edition one.", now: "2026-10-20T07:00:00.000Z", leadKey: R.keyAt,
    teamKeys: K.teamKeysOf(R.teamsFile, R.vault), key: R.keyAt, passphrase: labSecret(R.keyAt) });
  const lines = [], t = world.transport("studio");
  const runner = trackRunner({ roots: GRANT_ROOTS, teamsFile: R.teamsFile, vault: R.vault, keyFile: R.keyAt, secret: () => labSecret(R.keyAt), request: t.request,
    connect: t.connect, watch: false, pollMs: 1e9, say: (l) => lines.push(l) });
  const spaceBefore = !!world.store(rec.rt) && !!world.store(rec.rt).get("team");
  await runner.sync(); await runner.idle();
  const space = world.store(rec.rt) && world.store(rec.rt).get("team");
  const s = { rt: rec.rt, teamId: rec.team, lead: { keyId: R.made.keyId, public: R.made.public } };
  const desk = deskOf(world, lab, s, "desk", X, new Map([[1, teamKey]]));
  desk.ch.start(); await settle(desk.ch);
  const names = (fs.existsSync(mirror) ? fs.readdirSync(mirror) : []).filter((n) => /\.ec$/i.test(n));
  const T = Engine.teamRules(), text = read(desk.mirror, world.C.TEAM_NAME);
  const got = T.v2TeamRead(text), sig = got.team ? await T.v2TeamSigState(got.team) : T.states.none;
  const seal = Engine.sealRules();
  let edition = null;
  try { edition = JSON.parse(seal.openSealed(teamKey, JSON.parse(read(desk.mirror, names[0] || "none.ec")))); } catch { edition = null; }
  const ok = {
    published: !!pub && !pub.error && names.length > 0 && names.every((n) => read(desk.mirror, n) === read(mirror, n)),
    space: !spaceBefore && !!space && space.lead.pub === R.made.public && K.relayTeams(R.teamsFile)[0].created === true,
    teamFile: !!got.team && sig === T.states.valid && got.team.id === rec.team && got.team.lead.public === R.made.public
      && !!got.team.channel && got.team.channel.kind === "relay" && got.team.channel.rt === rec.rt && text === read(mirror, world.C.TEAM_NAME)
      && got.team.roster.some((e) => e && e.desk && e.desk.id === X.keyId),
    opens: !!edition && edition.id === R.projectJson().id && JSON.stringify(edition).indexOf("welcome to Lantern Quay") >= 0,
    nowhereElse: world.foreign.length === 0,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs926c a desk of the team made by the handler reads its team file and a published edition through the lab relay: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + "; editions " + JSON.stringify(names) + ", calls elsewhere " + world.foreign.length
    + (lines.length ? " (" + lines.slice(0, 2).join(" | ") + ")" : ""));
  await desk.ch.stop(); await runner.stop();
};

/* Board 962 stage 6, U1: a relay team of two catalogs takes B off, then A. A desk of the team, through the lab relay, follows A only
   after B leaves: its team file lists A alone, B's file leaves its mirror, A's stays, and the head names A only; once A leaves too, the
   runner deletes the head it signed (it leads no edition) and the desk's mirror holds no head, no catalog file. */
LEGS.rs962s6g = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs962s6g"), R = await leadAtRest(lab, "Lantern Quay");
  const rt = Relay.relayId(), teamId = "t-" + crypto.randomBytes(8).toString("hex"), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(R.teamsFile, R.vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(R.teamsFile, teamId, rt, Relay.RELAY_URL);
  const keys = () => K.teamKeysOf(R.teamsFile, R.vault);
  /* MOVED 2026-11-26 with the folder remnants' retirement. Was: startRelayTeam(R.proj, ...) made the team and took A in one call. Now: the team is made on its own and A joins it by chooseTeam, as B does. */
  await R.S.startRelayTeam(null, { key: R.keyAt, passphrase: labSecret(R.keyAt), teamId, rt, url: Relay.RELAY_URL, mirror, teamKeys: keys(), userData: R.ud });
  const made = await R.S.chooseTeam(R.proj, { key: R.keyAt, passphrase: labSecret(R.keyAt), teamId, folder: mirror, work: mirror, relay: { rt, url: Relay.RELAY_URL }, elsewhere: [], teamKeys: keys(), userData: R.ud });
  K.chooseSealed(R.teamsFile, teamId, true, mirror, made.written);
  const B = (await R.S.newProject(path.join(lab, "projects"), "Harbour Notes", [{ code: "en", name: "English" }])).dir;
  const shelfB = (await R.S.addTag(B, "shelf", { en: "Notes" })).tag.id;
  await R.S.addCard(B, shelfB, "Tide note", "The tide turns at the harbour wall.");
  const relay = { rt, url: Relay.RELAY_URL };
  const chose = await R.S.chooseTeam(B, { key: R.keyAt, passphrase: labSecret(R.keyAt), teamId, folder: mirror, work: mirror, relay, elsewhere: [], teamKeys: keys(), userData: R.ud });
  K.chooseSealed(R.teamsFile, teamId, true, mirror, chose.written);
  /* A desk admitted as an admission does it. */
  const X = deskKeys();
  const held = (await heldTeam(mirror, { key: R.keyAt })).team;
  const roster = withDesk(held, { id: X.keyId, key: X.pub, box: X.box.pub });
  roster.roster.find((e) => e.desk.id === X.keyId).wrap = Engine.hpkeRules().wrapTeamKey(teamKey, X.box.pub, teamId, 1, X.keyId);
  await writeTeam(mirror, roster, { key: R.keyAt, passphrase: labSecret(R.keyAt) });
  const signed = { leadKey: R.keyAt, key: R.keyAt, passphrase: labSecret(R.keyAt), userData: R.ud };
  await R.S.publishProject(R.proj, Object.assign({ notes: "A one.", now: "2026-11-09T07:00:00.000Z", teamKeys: keys() }, signed));
  await R.S.publishProject(B, Object.assign({ notes: "B one.", now: "2026-11-09T07:05:00.000Z", teamKeys: keys() }, signed));
  const idA = R.projectJson().id, idB = JSON.parse(fs.readFileSync(path.join(B, "project.json"), "utf8")).id;
  const lines = [], t = world.transport("studio");
  const runner = trackRunner({ roots: GRANT_ROOTS, teamsFile: R.teamsFile, vault: R.vault, keyFile: R.keyAt, secret: () => labSecret(R.keyAt), request: t.request,
    connect: t.connect, watch: false, pollMs: 1e9, say: (l) => lines.push(l) });
  const s = { rt, teamId, lead: { keyId: R.made.keyId, public: R.made.public } };
  const desk = deskOf(world, lab, s, "desk", X, new Map([[1, teamKey]]));
  const seal = Engine.sealRules();
  const idsAt = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((n) => /\.ec$/i.test(n)).map((n) => {
    try { return JSON.parse(seal.openSealed(teamKey, JSON.parse(read(dir, n)))).id; } catch { return "?"; }
  }).sort();
  const headIds = (dir) => { try { return (JSON.parse(read(dir, Relay.HEAD_NAME)).editions || []).map((e) => e.catalog).sort(); } catch { return null; } };
  const listed = (dir) => { try { return JSON.parse(read(dir, world.C.TEAM_NAME)).catalogs.slice().sort(); } catch { return null; } };
  const round = async () => { await runner.sync(); await runner.idle(); await settle(desk.ch); };
  const leaveOpts = { key: R.keyAt, passphrase: labSecret(R.keyAt), teamId, folder: mirror, work: mirror, relay, root: path.join(lab, "projects"), userData: R.ud };
  const both = [idA, idB].sort();
  try {
    desk.ch.start();
    await round();
    const before = { listed: JSON.stringify(listed(desk.mirror)) === JSON.stringify(both), files: JSON.stringify(idsAt(desk.mirror)) === JSON.stringify(both),
      head: JSON.stringify(headIds(desk.mirror)) === JSON.stringify(both) };
    await R.S.leaveTeam(B, Object.assign({ teamKeys: keys() }, leaveOpts));
    await round();
    const afterB = { listed: JSON.stringify(listed(desk.mirror)) === JSON.stringify([idA]), files: JSON.stringify(idsAt(desk.mirror)) === JSON.stringify([idA]),
      head: JSON.stringify(headIds(desk.mirror)) === JSON.stringify([idA]) };
    await R.S.leaveTeam(R.proj, Object.assign({ teamKeys: keys() }, leaveOpts));
    await round();
    const afterA = { listed: JSON.stringify(listed(desk.mirror)) === "[]", files: idsAt(desk.mirror).length === 0,
      noHead: !fs.existsSync(path.join(mirror, Relay.HEAD_NAME)) && read(desk.mirror, Relay.HEAD_NAME) === null };
    const all = Object.assign({}, ...Object.entries({ before, afterB, afterA }).map(([k, v]) => Object.fromEntries(Object.entries(v).map(([q, b]) => [k + "." + q, b]))));
    check(Object.values(all).every((v) => v === true) && world.foreign.length === 0,
      "rs962s6g a desk on a relay team follows A only once B leaves (its team file, its mirror's files, the head), and once A leaves too the head"
      + " is gone from the relay and the desk: " + Object.keys(all).map((k) => k + " " + all[k]).join(", ") + "; desk holds " + JSON.stringify(idsAt(desk.mirror))
      + ", head " + JSON.stringify(headIds(desk.mirror)) + (lines.length ? " (" + lines.slice(0, 2).join(" | ") + ")" : ""));
  } finally { await desk.ch.stop(); await runner.stop(); }
};

/* A lead who opens a relay team's project on a second computer of their own (a fresh profile B with the lead's signing key,
   the project folder brought over or synced) gets the project back onto its relay team, its key and team file restored. */
LEGS.rs2comp = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs2comp");
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay");
  const tA = world.transport("shellA");
  const shellA = await loadStudioShell(R.ud, { relay: tA, env: R.env, thread: R.thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { shellA.done(); }
  if (!recA) { check(false, "rs2comp profile A did not create the relay team"); return; }
  const keyA = K.teamKeysOf(R.teamsFile, R.vault)[recA.team][1];

  /* Profile B: a second computer with a fresh profile, the lead's signing key restored, teams.json knowing nothing yet. */
  const udB = path.join(lab, "b", "ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  fs.writeFileSync(keyAtB, JSON.stringify(R.made, null, 1) + "\n");
  granted(keyAtB, R.made.public);
  const teamsFileB = K.teamsFile(udB), vaultB = shellVault();
  const tB = world.transport("shellB");
  const threadB = (verb, ...a) => (verb === "teamFacts" || verb === "teamKeyBack" || verb === "openProject" ? R.S[verb](...a) : {});
  /* Profile B opens the shared project folder R.proj, so its projects root lists R.proj. */
  const envB = { STUDIO_PROJECTS: path.dirname(R.proj), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  const shellB = await loadStudioShell(udB, { relay: tB, env: envB, thread: threadB });
  try {
    await shellB.ask("studio:desks", R.proj);
    await shellSettled(shellB);
  } finally { shellB.done(); }

  const recB = K.relayTeams(teamsFileB)[0] || null;
  const mirrorB = recB ? recB.folder : "";
  const keptB = recB ? K.keptTeam(teamsFileB, recB.team) : null;
  const keysB = recB ? (K.teamKeysOf(teamsFileB, vaultB)[recB.team] || {})[1] : null;
  const readB = recB && fs.existsSync(mirrorB) ? await heldTeam(mirrorB, { key: keyAtB }) : { team: null };
  const projectAfter = R.projectJson();

  const ok = {
    registered: !!recB && recB.team === recA.team && recB.rt === recA.rt && mirrorB === K.relayMirror(teamsFileB, recB.rt),
    kept: !!keptB && keptB.sealed === true && keptB.folder === mirrorB,
    key: !!keysB && Buffer.from(keysB).equals(keyA),
    teamFile: !!readB.team && readB.team.id === recA.team,
    /* The shared project keeps the first computer's folder. The second computer's mirror stays in its own teams file (h2a). */
    place: projectAfter.folder === recA.folder && projectAfter.folder !== mirrorB && projectAfter.sealedTeam === recA.team && !!projectAfter.relay && projectAfter.relay.rt === recA.rt,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs2comp opening a relay project on a fresh profile restores the relay team, key and team file: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* Board 962 stage 5, T5: on the relay's first-team cover, a team this Studio leads is the third place. Chosen, the cover is that
   team's: no relay sentence and no trial (a team kept already has its licence, judged by the shell), the press goes to
   studio:team-choose and never makes a relay team, and nothing shown names the kept relay team's id or address. */
LEGS.rs962t5 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const lab = labDir("relay-rs962t5");
  const S0 = await import("../src/studio.mjs");
  const made = await S0.newProject(path.join(lab, "projects"), "Tide Book", [{ code: "en", name: "English" }]);
  const base = await S0.openProject(made.dir), calls = [];
  const kept = { id: "t-00000000000000d4", connection: "relay", relay: { rt: "0123456789abcdef0123456789abcdef", url: Relay.RELAY_URL }, sealed: true, led: true,
    leadPrint: "87ad0879ac3e9ff6", catalogs: ["c-lantern"], projects: [{ id: "c-lantern", name: "Lantern Quay", dir: "C:/lib/lantern", rev: 4 }],
    project: { id: "c-lantern", name: "Lantern Quay", dir: "C:/lib/lantern", rev: 4 }, teammates: [{ id: "k-1", name: "Iga", admitted: true, version: "2.0.0" }], count: 1 };
  const api = {
    teamChoose: async (d, t) => { calls.push(["choose", d, t]); return { error: null, folder: "x", team: { id: t }, carried: true, relay: true }; },
    desks: async () => ({ folder: null, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null }) };
  const home = loadPage({ api, uiLang: "en" }), P = home.page, T = P.T;
  /* A provider offered, so the relay's cover in evaluation offers signing in (its trial). */
  Object.assign(P.S, { open: Object.assign({}, base, { project: Object.assign({}, base.project, { folder: null }) }), host: { tour: { offered: true }, signIn: ["microsoft"] },
    screen: "projects", home: "team", teamDir: base.dir, teamPickDir: base.dir, cover: "team", teamWant: "sealed", teamWhere: "relay", err: null, dkNote: null, q: "",
    teamLic: { licence: { status: "none" }, grant: null }, teams: [kept],
    desks: { folder: null, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null } });
  /* Retired as a choice 2026-11-26: the team cover is Make a team's, and a catalog goes on a team from its own page. */
  P.S.teamWant = "new";
  const cover = String(P.teamCoverHtml());
  const f = {
    noPlace: cover.indexOf('data-act="team-where"') < 0 && cover.indexOf('data-v="folder"') < 0 && cover.indexOf('data-v="team"') < 0,
    noChoose: cover.indexOf("do-team-choose") < 0 && cover.indexOf("Lantern Quay") < 0 && typeof P.ACTS["do-team-choose"] !== "function",
    press: cover.indexOf('data-act="do-team-new"') >= 0 && cover.indexOf('data-act="cover-close"') >= 0,
    hidden: [kept.relay.rt, Relay.RELAY_URL, "etiuda.dev"].every((x) => cover.indexOf(x) < 0),
    nothing: calls.length === 0,
  };
  check(Object.keys(f).every((k) => f[k]), "rs962t5 the Make a team cover offers no choice of place, no existing team and no studio:team-choose press, and names no relay team id or address"
    + " (was: the first-team cover offered a team this Studio leads; retired 2026-11-26, when a team came to be made on its own): "
    + JSON.stringify(f));
};

/* The page: the Make a team cover names the relay; an
   existing team's cover asks nothing; and nothing shown names the mirror's path, the address or the relay team id. */
LEGS.rs926d = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const lab = labDir("relay-rs926d"), ud = path.join(lab, "ud"), rt = Relay.relayId();
  const mirror = K.relayMirror(K.teamsFile(ud), rt), share = "C:/quay/share";
  const S0 = await import("../src/studio.mjs");
  const made = await S0.newProject(path.join(lab, "projects"), "Lantern Quay", [{ code: "en", name: "English" }]);
  const dir = made.dir, base = await S0.openProject(dir);
  const calls = [];
  const api = {
    teamNew: async () => { calls.push(["new"]); return { error: null, relay: true, created: true, team: { id: "t-0123456789abcdef" } }; },
    desks: async () => ({ folder: mirror, file: "ours", signing: "studio-0123456789abcdef", requests: [], canKeep: true,
      team: { id: "t-0123456789abcdef", epoch: 1, relay: true, roster: [], sealed: true, exportsSealed: true, leadPrint: "87ad0879ac3e9ff6" } }) };
  const project = (folder) => Object.assign({}, base, { project: Object.assign({}, base.project, { folder }), fileName: "lanterns.ec" });
  const state = (P, extra) => Object.assign(P.S, { open: project(null), host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: dir, cover: "team",
    teamWant: "sealed", teamWhere: "relay", err: null, dkNote: null, q: "",
    desks: { folder: share, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null } }, extra || {});
  const seen = {};
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api, uiLang: lang }), P = home.page, T = P.T;
    const labels = [T("Etiuda's servers ##tile")];
    /* The cover names the relay and no catalog, and its press is teamNew with nothing. */
    state(P, { desks: { folder: null, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null }, cover: null });
    P.paintMain();
    const teamless = home.node("#main").innerHTML;
    /* The press asks for the name; its Confirm asks teamNew with nothing where the default stands, and the bubble goes. */
    calls.length = 0;
    try { await P.ACTS["team-new"](); await P.ACTS["do-team-new"](); } catch { /* a repaint the stand-in cannot finish; the calls are what is read */ }
    const firstCalls = calls.slice(), firstCover = P.S.cover;
    calls.length = 0;
    state(P, { teamWant: "new", desks: { folder: share, file: "ours", signing: "studio-0123456789abcdef", requests: [], canKeep: true,
      team: { id: "t-0123456789abcdef", epoch: 1, roster: [], sealed: false } } });
    const existing = String(P.teamCoverHtml());
    seen[lang] = {
      labels, first: firstCalls.length === 1 && firstCalls[0].join() === "new" && firstCover !== "team",
      teamless: /data-act="team-new"/.test(teamless) && !/data-act="team-seal"/.test(teamless) && !/data-act="settings-folder"/.test(teamless),
      existing: existing.indexOf("team-where") < 0,
    };
  }
  /* The press: teamNew, with no project. */
  const run = async () => {
    const home = loadPage({ api, uiLang: "en" }), P = home.page;
    state(P, { teamWant: "new" });
    calls.length = 0;
    try { await P.ACTS["do-team-new"](); } catch { /* a repaint the stand-in cannot finish; the calls are what is read */ }
    return { calls: calls.slice() };
  };
  const byDefault = await run();
  const routes = { relay: byDefault.calls.length === 1 && byDefault.calls[0][0] === "new" && byDefault.calls[0].length === 1 };
  /* What a relay team's screens show. */
  const shown = {};
  for (const lang of ["en", "pl"]) {
    /* each place shows the name on its own, so it is the tile's word, capitalised in Polish (ui/app.js relayName) */
    const home = loadPage({ api, uiLang: lang }), P = home.page, name = P.T("Etiuda's servers ##tile");
    state(P, { cover: null, open: project(mirror), desks: await api.desks() });
    P.paintMain();
    const desksHtml = home.node("#main").innerHTML;
    P.paintProjectSettings();
    const settings = home.node("#main").innerHTML;
    const row = String(P.__get("writtenTo")({ folder: mirror, fileName: "lanterns.ec", published: "2026-10-20T07:00:00.000Z" }));
    const all = [desksHtml, settings, row].join("\n");
    /* The IT department's policy template now carries LeadKey alone and is offered on both folder and relay teams. */
    state(P, { cover: null, open: project(share), desks: Object.assign(await api.desks(), { folder: share }) });
    P.paintMain();
    const policy = home.node("#main").innerHTML.indexOf("data-it") >= 0 && desksHtml.indexOf("data-it") >= 0;
    /* The Library's row names the relay. The Team page and Catalog details name none: neither says where a catalog is written, and
       Catalog details still lists the file (painted, so its silence is read off the page). The path, address and id show nowhere. */
    const word = name.replace(/'/g, "&#39;");
    shown[lang] = { named: row.indexOf(word) >= 0, unnamed: [desksHtml, settings].every((h) => h.indexOf(word) < 0),
      painted: settings.indexOf('data-row="file"') >= 0 && settings.indexOf("lanterns.ec") >= 0, policy,
      nothing: [mirror, mirror.split("\\").join("/"), ud, ud.split("\\").join("/"), rt, Relay.RELAY_URL, "etiuda.dev"].every((x) => all.indexOf(x) < 0),
      noChange: settings.indexOf('data-act="settings-folder"') < 0 };
  }
  /* The page's tell for a mirror is the store's shape and no other. */
  const home = loadPage({ api, uiLang: "en" }), on = home.page.__get("onRelay");
  const tell = { mirror: on(mirror) && on(mirror + path.sep) && on(K.relayMirror(K.teamsFile(path.join(lab, "ud2")), Relay.relayId())),
    others: !on(share) && !on("C:/quay/relay/team") && !on(path.join(ud, "relay", "not-a-relay-team-id")) && !on("") };
  const bad = [];
  ["en", "pl"].forEach((l) => Object.keys(seen[l]).forEach((k) => { if (k !== "labels" && seen[l][k] !== true) bad.push("ask " + l + " " + k); }));
  ["en", "pl"].forEach((l) => Object.keys(shown[l]).forEach((k) => { if (shown[l][k] !== true) bad.push("show " + l + " " + k); }));
  Object.keys(routes).forEach((k) => { if (routes[k] !== true) bad.push("press " + k); });
  Object.keys(tell).forEach((k) => { if (tell[k] !== true) bad.push("tell " + k); });
  check(bad.length === 0 && seen.en.labels[0] !== seen.pl.labels[0],
    "rs926d the page makes a team on the relay with no catalog asked for, and"
    + " shows the relay in place of the mirror's path, the address and the relay team id in the Library row, and names no relay on the"
    + " Team page or on Catalog details, in English and in Polish: "
    + (bad.length ? "failing " + JSON.stringify(bad) : "every part holds") + "; labels " + JSON.stringify(seen.en.labels) + " / " + JSON.stringify(seen.pl.labels));
};

/* ---- board 926, the test architect's edit E1: a press that fails after the thread's writes landed ------------------------ */

/* The thread as the shell has it, over the real verbs, with the fault a leg wants put in after the writes have landed: the
   reply never comes back, the reply comes back in a shape the store cannot keep, or the verb that takes the writes back
   cannot be asked. A leg clears `fault` for the press it makes next. */
function leadThread(S, fault) {
  return async (verb, ...a) => {
    if (verb !== "teamFacts" && verb !== "startRelayTeam" && verb !== "undoRelayTeam") return {};
    if (verb === "undoRelayTeam" && fault.cannotUndo) throw new Error("the thread could not be asked to take it back");
    const out = await S[verb](...a);
    if (verb !== "startRelayTeam") return out;
    if (fault.reply) throw new Error("the thread went away before its reply came");
    if (fault.store) { const loop = {}; loop.self = loop; return Object.assign({}, out, { written: loop }); }
    return out;
  };
}
/* What a lead's disk says of its team after a press: the store's teams and the keys it keeps for them, the team files in the
   mirrors, and the project's place and seal mark. A press leaves these three agreeing, a whole team or none. */
async function standing(R) {
  let book = {};
  try { book = JSON.parse(fs.readFileSync(R.teamsFile, "utf8")).teams || {}; } catch { book = {}; }
  const ids = Object.keys(book), keys = K.teamKeysOf(R.teamsFile, R.vault), base = path.join(R.ud, "relay"), files = {};
  for (const m of fs.existsSync(base) ? fs.readdirSync(base) : []) {
    const t = (await readTeam(path.join(base, m))).team;
    if (t) files[m] = t.id;
  }
  const p = R.projectJson();
  return { ids, keyed: ids.filter((t) => keys[t] && keys[t][1] && keys[t][1].length === 32), files, fileIds: Object.keys(files).map((m) => files[m]),
    folder: p.folder || null, mark: p.sealedTeam || null, relays: K.relayTeams(R.teamsFile) };
}
/* MOVED 2026-11-26 with studio:team-relay: a team is made on its own, so it is whole when its key, its file in the mirror and the store's row agree, and the project is
   untouched (was: the project's place and seal mark pointed at it too). */
const wholeTeam = (s, n) => s.ids.length === (n || 1) && s.keyed.length === s.ids.length && s.fileIds.length === s.ids.length && s.relays.length === s.ids.length
  && s.ids.every((id) => s.fileIds.indexOf(id) >= 0 && s.relays.some((r) => r.team === id && s.files[path.basename(r.folder)] === id)) && s.mark === null && s.folder === null;
const noTeam = (s) => s.ids.length === 0 && s.fileIds.length === 0 && s.folder === null && s.mark === null && s.relays.length === 0;
/* One press that fails after the thread's writes landed, what the disk says then, and the lead's next press. */
async function failThenPress(name, fault) {
  const lab = labDir("relay-" + name), R = await leadAtRest(lab, "Lantern Quay"), f = Object.assign({}, fault);
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: leadThread(R.S, f) });
  const out = { first: null, mid: null, second: null, end: null };
  try {
    {
      out.first = await shell.ask("studio:team-new");
      out.mid = await standing(R);
      f.reply = f.store = f.cannotUndo = false;
      out.second = await shell.ask("studio:team-new");
      if (out.second && !out.second.error) await shellSettled(shell);
      out.end = await standing(R);
    }
  } finally { shell.done(); }
  return out;
}

/* The thread's reply is lost after it wrote the team file and the project's place: the press is taken back whole (no team, key,
   mirror or file, the project's place and mark as they were), so the lead's next press is a first press and succeeds, leaving one
   team whose key, file and place agree. */
LEGS.rs926f = async () => {
  const r = await failThenPress("rs926f", { reply: true });
  const ok = { failed: !!r.first && !!r.first.error, takenBack: !!r.mid && noTeam(r.mid),
    pressed: !!r.second && r.second.error === null && r.second.relay === true && r.second.created === true, whole: !!r.end && wholeTeam(r.end) };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs926f a press whose thread reply is lost after its writes landed is taken back whole, and the next press makes one team: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + (r.mid ? "; after the failure " + JSON.stringify({ teams: r.mid.ids.length, files: r.mid.fileIds.length, place: !!r.mid.folder, mark: !!r.mid.mark }) : "")
    + (r.second && r.second.error ? "; second press said " + JSON.stringify(r.second.error) : ""));
};

/* The store's own write fails after the thread wrote (the reply it is handed cannot be kept): the same. */
LEGS.rs926g = async () => {
  const r = await failThenPress("rs926g", { store: true });
  const ok = { failed: !!r.first && !!r.first.error, takenBack: !!r.mid && noTeam(r.mid),
    pressed: !!r.second && r.second.error === null && r.second.relay === true && r.second.created === true, whole: !!r.end && wholeTeam(r.end) };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs926g a press whose store write fails after the thread's writes landed is taken back whole, and the next press makes one team: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + (r.mid ? "; after the failure " + JSON.stringify({ teams: r.mid.ids.length, files: r.mid.fileIds.length, place: !!r.mid.folder, mark: !!r.mid.mark }) : "")
    + (r.second && r.second.error ? "; second press said " + JSON.stringify(r.second.error) : ""));
};

/* Where the thread cannot be asked to take the writes back, the shell forgets nothing: the team, its key and its mirror stay
   with the team file and the project's place that point at them, so the key store never forgets a team whose file is there. */
LEGS.rs926h = async () => {
  const r = await failThenPress("rs926h", { reply: true, cannotUndo: true });
  const ok = { failed: !!r.first && !!r.first.error, kept: !!r.mid && wholeTeam(r.mid),
    /* MOVED 2026-11-26: was "refused": the second press found the project's team and was refused, one team stood. Now it makes a second team on its own, and both stand whole. */
    another: !!r.second && r.second.error === null, stillWhole: !!r.end && wholeTeam(r.end, 2) };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs926h a press the thread cannot take back keeps the team, its key, its mirror and its file together, and the next press makes another: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + (r.mid ? "; after the failure " + JSON.stringify({ teams: r.mid.ids.length, keyed: r.mid.keyed.length, files: r.mid.fileIds.length, place: !!r.mid.folder, mark: !!r.mid.mark }) : ""));
};

/* ---- board 926, the test architect's edit E2: the refusals, each with nothing written ---------------------------------------- */

/* Every file under a folder with its sha256, and every folder in it, so that "nothing was written" is two maps that are the same. */
function treeOf(root) {
  const out = {};
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name), rel = path.relative(root, p).split(path.sep).join("/");
      if (e.isDirectory()) { out[rel + "/"] = "folder"; walk(p); } else out[rel] = sha(fs.readFileSync(p));
    }
  };
  walk(root);
  return out;
}
/* THE PROJECTS FOLDER'S HOLD IS THE STUDIO'S OWN PRESENCE, NOT A WRITE BY THE PRESS. A Studio takes a hold file in a projects folder that
   can be shared (src/root-hold.cjs), and a folder on a disk other than the system's is taken as one: a checkout on D: with the system on
   C:, as a hosted Windows runner has it, holds every lab's projects folder, where a desk's checkout on its system disk holds none. In
   rs926e and rs935n's case a (no signing key) it was first taken inside the press, and read as the press writing. The trees a refused
   press is judged by leave the hold file out, its probe, lock and temporary names included. */
const HOLD_NAME = nodeRequire("../src/root-hold.cjs").HOLD_FILE;
function treeOfButHold(root) {
  const out = treeOf(root);
  for (const k of Object.keys(out)) if (k.split("/").some((n) => n === HOLD_NAME || n.startsWith(HOLD_NAME + "."))) delete out[k];
  return out;
}
/* RETIRED 2026-11-26 with studio:team-relay, rs926i, rs926j and rs926k, and their helper refusedWhole: a project that has a team in one of three ways (it remembers a seal; its
   folder has a team kept for it; its folder holds this Studio's own team file) was refused a second press in "This catalog has a team already, so no other was started.", with the
   lab byte for byte what it was. The press that took a catalog is gone, so there is nothing of a catalog to refuse; the catalog's join meets the choose's refusals, held by
   tests/team-choose.mjs (a catalog on a team, a team file of this Studio's own at its place, a catalog on another team). */

/* The test architect's R2, through the shell's own studio:publish (driven with no window over the lab's relay): a lead with a relay team
   publishes, and the moment the publish returns, before the watch, a focus or any timer, the relay holds the edition's head and the team
   file's ring, so a desk of the team that opens its channel then reads both. The shell's first sync has settled before the press, so
   what the relay holds at that moment is the team file as first written, with no ring key and no head. */
LEGS.r2pub = async () => {
  const world = await relayWorld(), lab = labDir("relay-r2pub"), D = deskKeys();
  const S = await shellLead(world, lab, { roster: [D], verbs: ["publishProject"] });
  signedIn(S.ud);
  const seqNow = () => { const s = world.store(S.rt); return s ? (s.get("seq") || 0) : 0; };
  const Studio = await import("../src/studio.mjs");
  const shelf = (await Studio.addTag(S.dir, "shelf", { en: "Openers" })).tag.id;
  await Studio.addCard(S.dir, shelf, "Warm opening", "Good day, and welcome to Lantern Quay.");
  let why = "", desk = null, hold = false, release = null;
  try {
    const first = await until(() => !!world.store(S.rt) && !!world.store(S.rt).get("team") && seqNow() > 0, 20000);
    if (first) { for (let was = -1; was !== seqNow();) { was = seqNow(); await wait(300); } }
    else why = "the shell's first sync did not reach the relay";
    const before = seqNow();
    const reply = first ? await S.shell.ask("studio:publish", S.dir, { notes: "Edition one." }) : null;
    const after = seqNow();
    const landed = !!reply && reply.error === null && reply.refused === null && typeof reply.edition === "string";
    const k1 = (K.teamKeysOf(S.teamsFile, S.vault)[S.teamId] || {})[1];
    const held = new Map([[1, k1 ? Buffer.from(k1) : null]]);
    desk = deskOf(world, lab, S, "desk", D, held);
    desk.ch.start(); await settle(desk.ch);
    let head = null, doc = null;
    try { head = JSON.parse(read(desk.mirror, Relay.HEAD_NAME)); } catch { head = null; }
    try { doc = JSON.parse(read(desk.mirror, world.C.TEAM_NAME)); } catch { doc = null; }
    const entry = head && Array.isArray(head.editions) ? head.editions[0] : null;
    const headOk = !!head && head.team === S.teamId && !!entry && !!reply && entry.edition === reply.edition;
    const ringOk = !!doc && !!doc.ring && Array.isArray(doc.ring.keys) && doc.ring.keys.some((k) => k && k.keyId === S.lead.keyId && k.public === S.lead.public);
    const ok = landed && headOk && ringOk && after > before;
    check(ok, "r2pub right after a publish on a relay team, before any timer or focus, the relay holds the edition's head " + headOk
      + " and the team file's ring " + ringOk + ", and the publish landed " + landed + " (the relay took " + (after - before) + " writes by the time the press returned)"
      + (reply && reply.error ? ": " + JSON.stringify(reply.error) : "") + (why ? ": " + why : ""));

    await wait(500);

    /* condition E1: a publish press waits a bounded time when the relay does not answer */
    process.env.STUDIO_PUBLISH_SYNC_WAIT_MS = "50";
    hold = true;
    S.t.answer = async () => (hold ? new Promise((r) => { release = r; }) : null);
    const hangSafety = setTimeout(() => {
      hold = false;
      if (release) release({ status: 503, header: () => null, bytes: Buffer.alloc(0) });
    }, 10000); /* the relay stays silent for ten seconds, far past the bound; the test architect's E1 */
    await Studio.addCard(S.dir, shelf, "Second card", "Still here.");
    const t0 = Date.now();
    const reply2 = await S.shell.ask("studio:publish", S.dir, { notes: "Edition two." });
    const elapsed = Date.now() - t0;
    clearTimeout(hangSafety);
    hold = false;
    if (release) release({ status: 503, header: () => null, bytes: Buffer.alloc(0) });
    delete process.env.STUDIO_PUBLISH_SYNC_WAIT_MS;
    const landed2 = !!reply2 && reply2.error === null && reply2.refused === null && typeof reply2.edition === "string";
    const boundOk = landed2 && elapsed < 2000 && reply2.syncPending === true;
    check(boundOk, "r2bound a publish on a relay team when the relay does not answer returns within the bound " + boundOk
      + " (took " + elapsed + "ms, edition " + (reply2 && reply2.edition) + ", syncPending " + (reply2 && reply2.syncPending) + ")"
      + (reply2 && reply2.error ? ": " + JSON.stringify(reply2.error) : ""));

    /* condition E1, the late catch-up: a relay that answers the catch-up only after its bound, and the publish's own sync inside its
       wait, still leaves the press marked not in step, since it was numbered from a mirror that may have been behind. */
    process.env.STUDIO_PUBLISH_SYNC_WAIT_MS = "1000";
    await Studio.addCard(S.dir, shelf, "Late card", "Still here.");
    const tLate = Date.now();
    S.t.answer = async () => { const left = 1500 - (Date.now() - tLate); if (left > 0) await wait(left); return null; };
    const replyLate = await S.shell.ask("studio:publish", S.dir, { notes: "Edition late." });
    const elapsedLate = Date.now() - tLate;
    S.t.answer = null;
    delete process.env.STUDIO_PUBLISH_SYNC_WAIT_MS;
    const lateOk = !!replyLate && replyLate.error === null && replyLate.refused === null && typeof replyLate.edition === "string"
      && replyLate.syncPending === true && !replyLate.syncFailed;
    check(lateOk, "r2late a publish whose catch-up the relay answers only after the bound is marked not in step (syncPending) " + lateOk
      + " (took " + elapsedLate + "ms, edition " + (replyLate && replyLate.edition) + ", syncPending " + (replyLate && replyLate.syncPending)
      + ", syncFailed " + (replyLate && replyLate.syncFailed) + ")" + (replyLate && replyLate.error ? ": " + JSON.stringify(replyLate.error) : ""));
    await wait(500);

    /* a publish that hangs past the bound and then fails is told to the page, as not sent */
    process.env.STUDIO_PUBLISH_SYNC_WAIT_MS = "50";
    const heard = [];
    S.shell.win.webContents.send = (ch, v) => { if (ch === "studio:publish-sent") heard.push(v); };
    let fail = null;
    const failing = new Promise((r) => { fail = r; });
    S.t.answer = async () => { await failing; return { status: 503, header: () => null, bytes: Buffer.alloc(0) }; };
    await Studio.addCard(S.dir, shelf, "Lost card", "Still here.");
    const replyLost = await S.shell.ask("studio:publish", S.dir, { notes: "Edition lost." });
    fail();
    const lost = () => heard.some((v) => v && v.sent === false && replyLost && v.edition === replyLost.edition && v.dir === S.dir);
    await until(lost, 5000);
    S.t.answer = null;
    delete process.env.STUDIO_PUBLISH_SYNC_WAIT_MS;
    const lostOk = !!replyLost && replyLost.syncPending === true && lost();
    check(lostOk, "r2lost a publish whose sending fails after the press was answered is told to the page as not sent " + lostOk
      + " (heard " + JSON.stringify(heard) + ")");
    await wait(500);

    /* condition E1: the landing line shows whenever this publish's sync ended without the relay holding the edition */
    const { loadPage, publishAnswered } = await import("./page-stand-in.mjs");
    const { en: failLineEn, pl: failLinePl } = tableSaid("Saved on this computer. Studio sends it when it next connects");
    const pageLineOf = async (r, lang) => {
      try {
        const P = loadPage({ api: {}, uiLang: lang }).page;
        Object.assign(P.S, { screen: "project", section: "cards", lang: "en", open: { dir: S.dir, name: "", project: { rev: r.rev - 1 }, draft: { cards: [], tags: [], langs: [{ code: "en" }] } } });
        const win = await publishAnswered(P, { rev: r.rev - 1, next: r.rev }, r, r.syncFailed ? { teams: [{ team: "t-1", relay: true, owed: true }] } : null);
        return win.sec("team").replace(/<[^>]*>/g, " ").split("\u00a0").join(" ").replace(/\s+/g, " ").trim();
      } catch (e) { return "threw " + (e && e.message); }
    };

    /* case 1: the lab relay itself refuses the publish's upload */
    S.t.answer = async (method, url) => {
      if (method === "PUT" && /\/b\/[0-9a-f]{32}$/.test(String(url))) {
        return { status: 503, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "unavailable" })) };
      }
      return null;
    };
    await Studio.addCard(S.dir, shelf, "Third card", "Still here.");
    const reply3 = await S.shell.ask("studio:publish", S.dir, { notes: "Edition three." });
    S.t.answer = null;
    const landed3 = !!reply3 && reply3.error === null && reply3.refused === null && typeof reply3.edition === "string";
    const body3En = await pageLineOf(reply3, "en"), body3Pl = await pageLineOf(reply3, "pl");
    const fail1Ok = landed3 && reply3.syncFailed === true && !reply3.syncPending
      && body3En.includes(failLineEn) && body3Pl.includes(failLinePl);
    check(fail1Ok, "r2fail a publish whose upload the lab relay refuses lands with syncFailed true and the copywriter's failure sentence " + fail1Ok
      + " (edition " + (reply3 && reply3.edition) + ", syncFailed " + (reply3 && reply3.syncFailed) + ", syncPending " + (reply3 && reply3.syncPending) + ")"
      + (reply3 && reply3.error ? ": " + JSON.stringify(reply3.error) : ""));

    /* case 2: the lab relay cannot be reached */
    S.t.down = true;
    await Studio.addCard(S.dir, shelf, "Fourth card", "Still here.");
    const reply4 = await S.shell.ask("studio:publish", S.dir, { notes: "Edition four." });
    S.t.down = false;
    const landed4 = !!reply4 && reply4.error === null && reply4.refused === null && typeof reply4.edition === "string";
    const body4En = await pageLineOf(reply4, "en"), body4Pl = await pageLineOf(reply4, "pl");
    const fail2Ok = landed4 && reply4.syncFailed === true && !reply4.syncPending
      && body4En.includes(failLineEn) && body4Pl.includes(failLinePl);
    check(fail2Ok, "r2fail a publish when the lab relay cannot be reached lands with syncFailed true and the copywriter's failure sentence " + fail2Ok
      + " (edition " + (reply4 && reply4.edition) + ", syncFailed " + (reply4 && reply4.syncFailed) + ", syncPending " + (reply4 && reply4.syncPending) + ")"
      + (reply4 && reply4.error ? ": " + JSON.stringify(reply4.error) : ""));

    /* case 3: the relay takes the edition, and the flag is absent */
    await Studio.addCard(S.dir, shelf, "Fifth card", "Still here.");
    const reply5 = await S.shell.ask("studio:publish", S.dir, { notes: "Edition five." });
    const landed5 = !!reply5 && reply5.error === null && reply5.refused === null && typeof reply5.edition === "string";
    const body5En = await pageLineOf(reply5, "en");
    const fail3Ok = landed5 && !reply5.syncFailed && !reply5.syncPending
      && !body5En.includes(failLineEn) && !body5En.includes("shortly");
    check(fail3Ok, "r2fail a publish when the relay takes the edition lands with syncFailed absent " + fail3Ok
      + " (edition " + (reply5 && reply5.edition) + ", syncFailed " + (reply5 && reply5.syncFailed) + ", syncPending " + (reply5 && reply5.syncPending) + ")"
      + (reply5 && reply5.error ? ": " + JSON.stringify(reply5.error) : ""));
  } finally {
    hold = false;
    if (release) release({ status: 503, header: () => null, bytes: Buffer.alloc(0) });
    delete process.env.STUDIO_PUBLISH_SYNC_WAIT_MS;
    if (S && S.t) { S.t.down = false; S.t.answer = null; }
    await S.shell.done();
    if (desk) await desk.ch.stop();
  }
};

/* ---- board 935, slice G3: the relay comes with a licence --------------------------------------------------------------------- */

/* The pinned engine's vector, and the keys it is made over (relay/test/grant-vector.json: test keys that sign nothing real). */
const VECTOR = () => JSON.parse(fs.readFileSync(path.join(ROOT, "engine", "pinned", "relay", "test", "grant-vector.json"), "utf8"));
const PKCS8_ED25519 = Buffer.from("302e020100300506032b657004220420", "hex");

/* The root a grant must trace to is the vendor's, the one Studio embeds for a licence; and the shared vector, made by the engine for
   every program that judges a grant, holds through Studio's own door (src/relay.mjs grantRefusal, which asks the pinned relay's grantOk):
   both grants hold under the vector's root, neither under the vendor's, neither at its end, neither for another lead. */
LEGS.rs935a = async () => {
  const core = Engine.relayRules().core, Lic = await import("../src/licence.mjs"), V = VECTOR();
  const g = V.grants, roots = [V.root.pub], both = [g.root.grant, g.delegated.grant];
  /* Each case its own sentence since N1 (Relay.GRANT_SAID by why). */
  const refused = (r, why) => !!r && r.ok === false && r.reason === "grant" && r.why === why && r.said === Relay.GRANT_SAID[why];
  const ok = {
    rootIsVendors: /^[0-9a-f]{64}$/.test(core.ROOT_PUB) && core.ROOT_PUB === Lic.EMBEDDED_VENDOR_ROOT_KEY,
    controlTestRootIsNot: core.ROOT_PUB !== V.root.pub && GRANT_ROOT_PUB === V.root.pub && V.root.pub !== Lic.EMBEDDED_VENDOR_ROOT_KEY,
    hold: both.every((x) => Relay.grantRefusal(x, V.lead.pub, V.now, roots) === null),
    notVendors: both.every((x) => { const r = Relay.grantRefusal(x, V.lead.pub, V.now); return !!r && r.ok === false && r.reason === "grant"; }),
    ended: both.every((x) => refused(Relay.grantRefusal(x, V.lead.pub, x.until, roots), "ended")),
    otherLead: both.every((x) => refused(Relay.grantRefusal(x, V.root.pub, V.now, roots), "lead")),
    none: refused(Relay.grantRefusal(null, V.lead.pub, V.now, roots), "none") && refused(Relay.grantRefusal(undefined, V.lead.pub, V.now, roots), "none"),
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs935a the root a grant traces to is the vendor's, and the engine's shared vector holds through Studio's door: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + "; the pinned ROOT_PUB " + core.ROOT_PUB.slice(0, 12) + ", Studio's " + Lic.EMBEDDED_VENDOR_ROOT_KEY.slice(0, 12));
};

/* Studio's create is the vector's: given the vector's lead, its grant and its time, the body Studio posts carries that grant and the
   lead's signature over the create-2 bytes, the very signature the vector holds (Ed25519 is deterministic). */
LEGS.rs935b = async () => {
  const V = VECTOR(), posted = [];
  const request = async (method, url, headers, body) => {
    posted.push({ method, url: String(url), body: JSON.parse(Buffer.from(body).toString("utf8")) });
    return { status: 200, bytes: Buffer.from("{}"), header: () => null };
  };
  const privateKey = crypto.createPrivateKey({ key: Buffer.concat([PKCS8_ED25519, Buffer.from(V.lead.seed, "hex")]), format: "der", type: "pkcs8" });
  const open = { keyId: V.lead.keyId, public: V.lead.pub, privateKey };
  const grant = V.grants[V.create.grant].grant;
  const r = await Relay.relaySpace({ url: Relay.RELAY_URL, rt: V.create.rt, open, request, t: V.create.t, grant, roots: [V.root.pub] });
  const b = posted.length === 1 ? posted[0].body : null;
  const ok = {
    made: r.ok === true && posted.length === 1 && posted[0].method === "POST" && posted[0].url === Relay.RELAY_URL + "/teams",
    fields: !!b && Object.keys(b).sort().join() === "grant,lead,rt,sig,t" && b.rt === V.create.rt && b.t === V.create.t
      && b.lead.keyId === V.lead.keyId && b.lead.pub === V.lead.pub,
    grant: !!b && JSON.stringify(b.grant) === JSON.stringify(grant),
    signature: !!b && b.sig === V.create.sig,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs935b Studio's create over the engine's vector carries its grant and the lead's signature over the create-2 bytes, the vector's own: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* A lead with no grant, one whose grant has ended, one whose grant names another key, one the root did not sign and one that
   will not read: the runner sends no create, makes no team and says why; and a good grant placed afterwards makes the team at the
   next sync, so nothing was spent or lost. */
LEGS.rs935c = async () => {
  const world = await relayWorld(), DAY = 24 * 60 * 60 * 1000;
  const cases = [
    ["no grant", { noGrant: true }, "none"],
    ["an ended grant", { grantOpts: { fields: { issued: Date.now() - 10 * DAY, until: Date.now() - DAY } } }, "ended"],
    ["a grant for another key", { grantOpts: { fields: { lead: keyPair(false).pub } } }, "lead"],
    ["a grant the root did not sign", { grantOpts: { signer: grantKit.DELEGATE } }, "signature"],
    ["a file that is no grant", { noGrant: true, garbage: true }, "none"],
  ];
  const seen = [];
  for (const [name, opts, why] of cases) {
    const lab = labDir("relay-rs935c"), s = await studioLead(world, lab, opts);
    try {
      if (opts.garbage) fs.writeFileSync(path.join(path.dirname(s.keyAt), "relay-grant.json"), "{ this is not a grant");
      const out = await s.runner.sync(); await s.runner.idle();
      const first = out[0] || {};
      const creates = s.t.log.filter((l) => l === "POST teams").length;
      const none = !world.store(s.rt) || !world.store(s.rt).get("team");
      const row = K.relayTeams(s.teamsFile)[0];
      /* Then the good grant, placed afterwards. */
      granted(s.keyAt, s.lead.public);
      await s.runner.sync(); await s.runner.idle();
      const made = !!world.store(s.rt) && !!world.store(s.rt).get("team");
      seen.push({ name, ok: first.ok === false && first.reason === "grant" && first.why === why,
        said: first.said === (Relay.GRANT_SAID ? (Relay.GRANT_SAID[why] || Relay.GRANT_SAID.other) : null), creates, none, notCreated: !!row && row.created === false,
        after: made && s.t.log.filter((l) => l === "POST teams").length === 1 && K.relayTeams(s.teamsFile)[0].created === true, why });
    } finally { await s.runner.stop(); }
  }
  const bad = seen.filter((x) => !(x.ok && x.said && x.creates === 0 && x.none && x.notCreated && x.after));
  check(seen.length === cases.length && bad.length === 0,
    "rs935c a lead with no grant, an ended one, one for another key, one the root did not sign or a file that is no grant sends no create and makes no team,"
    + " and a good grant placed afterwards makes it at the next sync: " + seen.map((x) => x.name + " " + JSON.stringify({ sent: x.creates, none: x.none, said: x.said, after: x.after })).join("; "));
};

/* The lead's choice of the relay, through the shell's own handler, with a key and no grant that holds: it is refused in the licence
   sentence, with nothing written (the lab, byte for byte as it was), no request and no team; the cases are none, ended, another
   key's and a file that is no grant. */
/* A Studio with no signing key holds no seat, so every closed channel answers it in the gate's own sentence, before the relay's. */
const STOPPED_SAID = "Studio works after signing in with a trial or a licence, so nothing was done.";
async function relayRefused(name, o, noKey) {
  const lab = labDir("relay-" + name), R = await leadAtRest(lab, "Lantern Quay", noKey, o);
  if (o && o.garbage) fs.writeFileSync(path.join(R.ud, "relay-grant.json"), "{ this is not a grant");
  const shell = await loadStudioShell(R.ud, { env: Object.assign({}, R.env, noKey ? { STUDIO_KEY_PASSPHRASE: "" } : {}), works: !noKey, thread: R.thread });
  /* THE SHELL'S OWN START-UP WRITES SETTLE BEFORE THE SNAPSHOT. Loading the shell asks the licence once, and that look
     writes studio.json a moment later; alone it lands before the snapshot, but in a whole-file run under load it landed
     inside the press's window and read as the press writing (rs926k, twice, 2026-11-10). So the lab must hold still for
     400 ms, within 10 s, before "before" is taken. */
  const settleTree = async () => {
    const end = Date.now() + 10000;
    let last = JSON.stringify(treeOf(lab)), still = 0;
    while (Date.now() < end && still < 400) {
      await wait(50);
      const now = JSON.stringify(treeOf(lab));
      if (now === last) still += 50; else { last = now; still = 0; }
    }
  };
  let reply = null, before = null, after = null;
  try {
    { await settleTree(); before = treeOfButHold(lab); reply = await madeWithCatalog(shell, R.proj); after = treeOfButHold(lab); }
  } finally { await shell.done(); }
  const spoke = shell.said.filter((l) => /team t-[0-9a-f]+:|server could not/.test(l));
  const wantFrame = noKey ? STOPPED_SAID
    : (o && o.noGrant && !o.garbage) ? (Relay.GRANT_SAID ? Relay.GRANT_SAID.none : null)
    : (o && o.grantOpts && o.grantOpts.fields && o.grantOpts.fields.until) ? (Relay.GRANT_SAID ? Relay.GRANT_SAID.ended : null)
    : (o && o.grantOpts && o.grantOpts.fields && o.grantOpts.fields.lead) ? (Relay.GRANT_SAID ? Relay.GRANT_SAID.lead : null)
    : (o && o.grantOpts && o.grantOpts.signer) ? (Relay.GRANT_SAID ? Relay.GRANT_SAID.other : null)
    : (o && o.garbage) ? (Relay.GRANT_SAID ? Relay.GRANT_SAID.none : null)
    : (Relay.GRANT_SAID ? Relay.GRANT_SAID.other : null);
  const wantDate = (o && o.grantOpts && o.grantOpts.fields && o.grantOpts.fields.until)
    ? new Date(o.grantOpts.fields.until).toISOString().slice(0, 10) : null;
  const wantError = wantDate && wantFrame ? wantFrame.replace("{DATE}", wantDate) : wantFrame;
  const saidOk = !!reply && !!wantFrame && !!reply.said && reply.said.frame === wantFrame
    && reply.error === wantError
    && (wantDate ? (!!reply.said.vars && reply.said.vars.DATE === wantDate) : true);
  return { R, reply, nothing: !!before && JSON.stringify(before) === JSON.stringify(after), spoke, relays: K.relayTeams(R.teamsFile).length,
    place: R.projectJson().folder === null && !R.projectJson().sealedTeam, key: fs.existsSync(R.keyAt),
    said: saidOk };
}
const refusedLine935 = (r) => "said " + r.said + ", nothing written " + r.nothing + ", no relay team " + (r.relays === 0) + ", project's place untouched " + r.place
  + ", no relay sync " + (r.spoke.length === 0);
LEGS.rs935d = async () => {
  const DAY = 24 * 60 * 60 * 1000;
  const cases = [
    ["no grant", { noGrant: true }],
    ["an ended grant", { grantOpts: { fields: { issued: Date.now() - 10 * DAY, until: Date.now() - DAY } } }],
    ["a grant for another key", { grantOpts: { fields: { lead: keyPair(false).pub } } }],
    ["a grant the root did not sign", { grantOpts: { signer: grantKit.DELEGATE } }],
    ["a file that is no grant", { noGrant: true, garbage: true }],
  ];
  const out = [];
  for (const [name, o] of cases) { const r = await relayRefused("rs935d", o); out.push([name, r]); }
  const bad = out.filter(([, r]) => !(r.said && r.nothing && r.relays === 0 && r.place && r.spoke.length === 0 && r.key));
  check(out.length === cases.length && bad.length === 0,
    "rs935d the lead's choice of the relay, through the shell's own handler, is refused in the licence sentence with nothing written where the lead has no grant that"
    + " holds: " + out.map(([n, r]) => n + " (" + refusedLine935(r) + ")").join("; "));
};

/* A Studio with no signing key holds no grant, for a grant names a key: the press is refused at the gate, nothing is made
   (the relay no longer makes the key, as a team on a folder does), and the lead is left to the folder. This leg was the first team making
   the key on the relay (rs926e), which a grant that names a key can no longer allow. */
LEGS.rs926e = async () => {
  const r = await relayRefused("rs926e", undefined, true);
  const ok = { none: !r.key, said: r.said, nothing: r.nothing, quiet: r.relays === 0 && r.place && r.spoke.length === 0 };
  check(Object.keys(ok).every((k) => ok[k]),
    "rs926e a Studio with no signing key, asked for the relay, is refused in the gate's sentence and makes nothing, neither the key nor a team: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* A good grant makes the team through the shell's own handler, as rs926a drives it, and the shell's own sync carries the grant to the
   lab's relay, which keeps the grant's end and whether it is paid, a trial's or a paid licence's, and Studio sent exactly one create,
   whose body holds the grant. */
LEGS.rs935e = async () => {
  const world = await relayWorld(), DAY = 24 * 60 * 60 * 1000, got = [];
  for (const paid of [true, false]) {
    const lab = labDir("relay-rs935e"), R = await leadAtRest(lab, "Lantern Quay", false, { grantOpts: { fields: { paid } } });
    const t = world.transport("shell-" + paid);
    const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread: R.thread });
    let reply = null, rec = null;
    try {
      reply = await madeWithCatalog(shell, R.proj);
      rec = K.relayTeams(R.teamsFile)[0] || null;
      if (rec) await until(() => !!world.store(rec.rt) && !!world.store(rec.rt).get("team"), 20000);
    } finally { await shell.done(); }
    const kept = rec && world.store(rec.rt) ? world.store(rec.rt).get("team") : null;
    const creates = t.sent.filter((l) => /^POST https:\/\/etiuda\.dev\/relay\/v1\/teams\n/.test(l));
    const body = creates.length === 1 ? JSON.parse(creates[0].slice(creates[0].lastIndexOf("\n") + 1)) : null;
    got.push({ paid, made: !!reply && reply.error === null && reply.relay === true && !!kept,
      lead: !!kept && kept.lead.pub === R.made.public, until: !!kept && kept.until === R.grant.until, paidKept: !!kept && kept.paid === paid,
      oneCreate: creates.length === 1 && !!body && JSON.stringify(body.grant) === JSON.stringify(R.grant) });
  }
  check(got.length === 2 && got.every((x) => Object.keys(x).every((k) => k === "paid" || x[k] === true)),
    "rs935e a good grant makes the team through the shell's own handler and sync, the relay keeps the grant's end and its paid, and Studio sends one create with the grant in it: "
    + got.map((x) => (x.paid ? "paid" : "trial") + " " + JSON.stringify(x)).join("; "));
};

/* The cover: the refusal is said under the choice, in English and in Polish, the cover stays open and no other place is offered. */
LEGS.rs935f = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const lab = labDir("relay-rs935f"), share = "C:/quay/share", S0 = await import("../src/studio.mjs");
  const made = await S0.newProject(path.join(lab, "projects"), "Lantern Quay", [{ code: "en", name: "English" }]);
  const dir = made.dir, base = await S0.openProject(dir), calls = [];
  const frame = Relay.GRANT_SAID.none;
  const api = { teamNew: async () => { calls.push(["new"]); return { error: frame, said: { frame, vars: {} } }; },
    desks: async () => ({ folder: null, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null }) };
  const seen = {};
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api, uiLang: lang }), P = home.page;
    Object.assign(P.S, { open: Object.assign({}, base, { project: Object.assign({}, base.project, { folder: null }) }), host: { tour: { offered: true } },
      screen: "projects", home: "team", teamDir: base.dir, cover: "team", teamWant: "new", err: null, dkNote: null, q: "",
      desks: { folder: share, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null } });
    calls.length = 0;
    try { await P.ACTS["do-team-new"](); } catch { /* a repaint the stand-in cannot finish; the calls and the cover are what is read */ }
    const html = String(P.teamCoverHtml()), said = P.T(frame);
    const newCall = calls.length === 1 && calls[0][0] === "new";
    const offers = html.indexOf('data-act="team-where"') < 0 && html.indexOf('data-v="folder"') < 0;
    const open = P.S.cover === "team" && !!P.S.err;
    const sentence = html.indexOf(said.replace(/&/g, "&amp;")) >= 0 && (lang === "en" ? said === frame : said !== frame);
    seen[lang] = { newCall, open, offers, sentence };
  }
  const bad = [];
  for (const l of ["en", "pl"]) for (const k of Object.keys(seen[l])) if (seen[l][k] !== true) bad.push(l + " " + k);
  check(bad.length === 0,
    "rs935f the Make a team cover says the licence refusal in English and in Polish when studio:team-new refuses the press, stays open and offers no other place"
    + " (was: through do-team-seal, with a forced folder answer going the relay's way; retired 2026-11-26): "
    + (bad.length ? "failing " + JSON.stringify(bad) : "every part holds"));
};

/* The handler: each of the six refusal cases says its own sentence in English and Polish with nothing sent and nothing written. */
LEGS.rs935n = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const homePl = loadPage({ uiLang: "pl" });
  const DAY = 24 * 60 * 60 * 1000;
  const endedUntil = Date.now() - DAY;
  const endedDate = new Date(endedUntil).toISOString().slice(0, 10);
  const cases = [
    ["case a (no key)", { noKey: true }, STOPPED_SAID, null],
    ["case b (no grant)", { noGrant: true }, Relay.GRANT_SAID && Relay.GRANT_SAID.none, null],
    ["case c (ended)", { grantOpts: { fields: { issued: Date.now() - 10 * DAY, until: endedUntil } } }, Relay.GRANT_SAID && Relay.GRANT_SAID.ended, { DATE: endedDate }],
    ["case d (another key)", { grantOpts: { fields: { lead: keyPair(false).pub } } }, Relay.GRANT_SAID && Relay.GRANT_SAID.lead, null],
    ["case e (future)", { grantOpts: { fields: { issued: Date.now() + 10 * DAY, until: Date.now() + 20 * DAY } } }, Relay.GRANT_SAID && Relay.GRANT_SAID.future, null],
    ["case f (not a grant)", { notGrant: true }, Relay.GRANT_SAID && Relay.GRANT_SAID.other, null],
  ];
  const out = [];
  for (const [name, o, wantFrame, wantVars] of cases) {
    const lab = labDir("relay-rs935n-" + name.replace(/[^a-z0-9]/gi, "_"));
    const noKey = !!o.noKey;
    const R = await leadAtRest(lab, "Lantern Quay", noKey, o);
    if (o.notGrant) fs.writeFileSync(path.join(R.ud, "relay-grant.json"), JSON.stringify({ kind: "not-a-grant", note: "not a grant" }));
    /* A lab relay of this case's own, its every call counted: what reaches it is what was sent. The team watch's own question to the licence
       service, which catalogs were offered, comes on its beat and is no part of the press. */
    const world = await relayWorld(), lane = world.transport("shell"), sentCalls = [];
    const relay = { request: async (method, url, headers, body) => { if (!/\/catalog\/offers$/.test(String(url))) sentCalls.push(String(method) + " " + String(url)); return lane.request(method, url, headers, body); },
      connect: lane.connect };
    const shell = await loadStudioShell(R.ud, { relay, env: Object.assign({}, R.env, noKey ? { STUDIO_KEY_PASSPHRASE: "" } : {}), works: !noKey, thread: R.thread });
    let reply = null, before = null, after = null;
    try {
      { before = treeOfButHold(lab); reply = await madeWithCatalog(shell, R.proj); after = treeOfButHold(lab); }
    } finally { await shell.done(); }
    /* Nothing sent: this case's own lab relay heard no call (the test architect's E1 on the combined run), and nothing was kept:
       no relay team, the project's place and seal untouched. The shell's said lines are not read: they gather every runner's
       stderr in the process, and in a whole run a runner an earlier leg left going writes into them. */
    const nothingWritten = !!before && JSON.stringify(before) === JSON.stringify(after);
    const nothingSent = sentCalls.length === 0 && K.relayTeams(R.teamsFile).length === 0 && R.projectJson().folder === null
      && !R.projectJson().sealedTeam;
    const wantEn = wantVars && wantFrame ? wantFrame.replace("{DATE}", wantVars.DATE) : wantFrame;
    const wantPl = wantFrame ? homePl.page.T(wantFrame, wantVars || {}) : "";
    const enOk = !!reply && !!wantEn && reply.error === wantEn && !!reply.said && reply.said.frame === wantFrame
      && (wantVars ? (!!reply.said.vars && reply.said.vars.DATE === wantVars.DATE) : true);
    const plActual = reply && reply.said ? homePl.page.T(reply.said.frame, reply.said.vars || {}) : null;
    const plOk = !!wantPl && plActual === wantPl && plActual !== wantEn;
    out.push({ name, enOk, plOk, nothingWritten, nothingSent, sent: sentCalls.slice(0, 4), error: reply && reply.error, plActual });
  }
  const bad = out.filter((x) => !(x.enOk && x.plOk && x.nothingWritten && x.nothingSent));
  check(out.length === cases.length && bad.length === 0,
    "rs935n each of the six refusal cases says its own sentence in English and Polish with nothing sent and nothing written: "
    + (bad.length ? "failed " + JSON.stringify(bad) : out.map((x) => x.name + " ok").join(", ")));
};

/* ---- R1, the test architect's condition of the first-hour triage: the published edition comes along ------------ */

/* MOVED 2026-11-26 with the folder remnants' retirement (the last plain-share publish): a project that published before its team moved
   used to publish rev 1 into a plain share that held no team (publishProject { folder: share }, which no longer takes a folder). It now
   publishes into a relay team of its own, the way the product does: the team is made on its own, the catalog chooses it, publishes into
   its mirror, and leaves it, so what is left is a catalog on no team with its edition in the archive, and the first team's mirror as the
   leave left it. The first team is forgotten, so the team a leg then makes is the only relay team. */
async function earlierTeam(R, lab) {
  const rt = Relay.relayId(), teamId = "t-" + crypto.randomBytes(8).toString("hex"), teamKey = crypto.randomBytes(32);
  K.keepTeamKey(R.teamsFile, R.vault, teamId, 1, teamKey);
  const mirror = K.keepRelay(R.teamsFile, teamId, rt, Relay.RELAY_URL);
  const keys = () => K.teamKeysOf(R.teamsFile, R.vault), pass = labSecret(R.keyAt), relay = { rt, url: Relay.RELAY_URL };
  await R.S.startRelayTeam(null, { key: R.keyAt, passphrase: pass, teamId, rt, url: Relay.RELAY_URL, mirror, teamKeys: keys(), userData: R.ud });
  const made = await R.S.chooseTeam(R.proj, { key: R.keyAt, passphrase: pass, teamId, folder: mirror, work: mirror, relay, elsewhere: [], teamKeys: keys(), userData: R.ud });
  K.chooseSealed(R.teamsFile, teamId, true, mirror, made.written);
  const publish = (opts) => R.S.publishProject(R.proj, Object.assign({ teamKeys: keys(), userData: R.ud }, opts));
  const leave = async () => {
    await R.S.leaveTeam(R.proj, { key: R.keyAt, passphrase: pass, teamId, folder: mirror, work: mirror, relay, root: path.join(lab, "projects"), userData: R.ud, teamKeys: keys() });
    K.forgetTeam(R.teamsFile, teamId);
  };
  return { mirror, publish, leave };
}
/* A project that published before its team moved: rev 1 into a team of its own it then left, signed by `key` (the lead's, unless a
   leg says otherwise) or, with `key` false, not signed. Answers the folder it published into (that team's mirror, as the leave left it,
   named `share` as the legs name it) and the publish. */
async function publishedBefore(R, lab, key) {
  const E = await earlierTeam(R, lab);
  /* The team is the lead's, so the team's publish is the lead's (leadKey); the edition's signature is `key`'s, another key's or none (was: leadKey and key both `key`, into a share no team held). */
  const named = key === false ? { leadKey: R.keyAt } : { leadKey: R.keyAt, key: key || R.keyAt, passphrase: labSecret(key || R.keyAt) };
  const pub = await E.publish(Object.assign({ notes: "Edition one.", now: "2026-10-20T07:00:00.000Z" }, named));
  await E.leave();
  return { share: E.mirror, pub };
}
/* The lead presses the relay through the shell's handler, and what the mirror holds at that moment, before any sync, is read.
   Then a known person's desk asks at the standing door, is admitted by the thread's own watch and answered joined, and catches up
   through the lab relay: what its mirror holds, and the key it was wrapped, are read. The desk's side is the pinned channel's, as in
   rsA4. MOVED (the hand-carried link removed): was a desk invited by a relay invitation, asking by it. */
async function moveThenAdmit(world, lab, R, thread) {
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: thread || R.thread });
  let reply = null;
  try { { reply = await madeWithCatalog(shell, R.proj); await shellSettled(shell); } } finally { shell.done(); }
  const rec = K.relayTeams(R.teamsFile)[0] || null;
  if (!rec) return { reply, rec: null };
  const mirror = rec.folder, lines = [], rootNames = () => (fs.existsSync(mirror) ? fs.readdirSync(mirror) : []);
  const atMove = { ec: rootNames().filter((n) => /\.ec$/i.test(n)), ring: rootNames().indexOf("etiuda-ring.json") >= 0 };
  const t = world.transport("studio");
  const runner = trackRunner({ roots: GRANT_ROOTS, teamsFile: R.teamsFile, vault: R.vault, keyFile: R.keyAt, secret: () => labSecret(R.keyAt), request: t.request,
    connect: t.connect, watch: false, pollMs: 1e9, say: (l) => lines.push(l), doorRefs: () => [A4_REF] });
  await runner.sync(); await runner.idle();
  const s = { rt: rec.rt, teamId: rec.team, keyAt: R.keyAt, lead: { keyId: R.made.keyId, public: R.made.public } };
  const joiner = a4Desk(world, lab, s, "joiner", "ada"), held = joiner.held;
  joiner.ch.start(); await settle(joiner.ch);
  await runner.sync(); await runner.idle();
  joiner.t.down = true;
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  let admitted = null;
  try {
    admitted = await R.S.watchAdmit(mirror, R.keyAt, labSecret(R.keyAt), { auto: false, teamKeys: K.teamKeysOf(R.teamsFile, R.vault), teamsFile: R.teamsFile,
      seatRef: A4_REF, people: { [rec.team]: { [a4Person("ada")]: { code: a4Code("ada"), at: Date.now() } } } });
  } finally { if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor; }
  await Relay.answerDoors(runner, { team: rec.team, doors: admitted.doors });
  await runner.sync(); await runner.idle(); await runner.sync(); await runner.idle();
  joiner.t.down = false;
  await settle(joiner.ch);
  await runner.sync(); await runner.idle(); await settle(joiner.ch);
  const names = (fs.existsSync(joiner.mirror) ? fs.readdirSync(joiner.mirror) : []).filter((n) => /\.ec$/i.test(n));
  const key = held.get(1) || null;
  let edition = null;
  try { edition = JSON.parse(Engine.sealRules().openSealed(key, JSON.parse(read(joiner.mirror, names[0] || "none.ec")))); } catch { edition = null; }
  let deskTeam = null;
  try { deskTeam = Engine.teamRules().v2TeamRead(read(joiner.mirror, world.C.TEAM_NAME)).team; } catch { deskTeam = null; }
  const stop = async () => { await joiner.ch.stop(); await runner.stop(); };
  return { reply, rec, mirror, lines, atMove, admitted, joiner, held, names, edition, deskTeam, stop,
    leadsFile: read(mirror, world.C.TEAM_NAME), deskFile: read(joiner.mirror, world.C.TEAM_NAME) };
}
const ringHolds = (team, id, made) => !!team && !!team.ring && Array.isArray(team.ring.keys)
  && team.ring.keys.some((e) => e && e.catalog === id && e.keyId === made.keyId && e.public === made.public);

/* A project that published rev 1 (to its own folder, with no team), then makes a relay team through the handler, has the edition
   and the ring in the mirror before the first sync, sealed as the team's are; a desk invited and admitted finds rev 1 on its
   first catch-up, its edition and the ring, and the folder the project published to is as the publish left it. */
LEGS.rsr1a = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsr1a"), R = await leadAtRest(lab, "Lantern Quay");
  const { share, pub } = await publishedBefore(R, lab);
  const was = treeOf(share), id = R.projectJson().id;
  const M = await moveThenAdmit(world, lab, R);
  if (!M.rec) { check(false, "rsr1a no relay team was made" + (M.reply && M.reply.error ? ": " + M.reply.error : "")); return; }
  const archived = JSON.parse(fs.readFileSync(path.join(pub.archive, "catalog.ec"), "utf8"));
  const name = path.basename(pub.ec);
  const T = Engine.teamRules(), sig = M.deskTeam ? await T.v2TeamSigState(M.deskTeam) : T.states.none;
  const ok = {
    published: !!pub && pub.refused === null && pub.rev === 1,
    moved: !!M.reply && M.reply.error === null && M.reply.relay === true && R.projectJson().folder === M.mirror,
    beforeSync: M.atMove.ec.length === 1 && M.atMove.ec[0] === name && M.atMove.ring,
    sealed: (() => { try { const d = JSON.parse(read(M.mirror, name)); return d.kind === Engine.sealRules().SEALED_KIND && d.team === M.rec.team && d.epoch === 1; } catch { return false; } })(),
    admitted: (M.admitted.admitted || []).length === 1 && M.held.has(1),
    deskEdition: M.names.length === 1 && M.names[0] === name && !!M.edition && M.edition.id === id && M.edition.rev === 1
      && JSON.stringify(M.edition) === JSON.stringify(archived) && M.edition.date === pub.edition,
    deskRing: !!M.deskTeam && sig === T.states.valid && ringHolds(M.deskTeam, id, R.made) && M.deskFile === M.leadsFile,
    oldPlace: JSON.stringify(treeOf(share)) === JSON.stringify(was),
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsr1a a project that published rev 1 and then makes a relay team has its edition and ring in the mirror before the first sync, sealed as the team's are, and an admitted desk's first catch-up holds rev 1 and the ring: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + "; desk holds " + JSON.stringify(M.names) + ", rev " + (M.edition && M.edition.rev) + ", at the move " + JSON.stringify(M.atMove)
    + (M.lines.length ? " (" + M.lines.slice(0, 2).join(" | ") + ")" : ""));
  await M.stop();
};

/* The control: a project that never published moves as it did, with nothing published, and the admitted desk is told of no
   catalog and no error: the mirror holds the team file alone, the desk holds the team and its key and no edition. */
LEGS.rsr1b = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsr1b"), R = await leadAtRest(lab, "Lantern Quay");
  const M = await moveThenAdmit(world, lab, R);
  if (!M.rec) { check(false, "rsr1b no relay team was made" + (M.reply && M.reply.error ? ": " + M.reply.error : "")); return; }
  const ok = {
    moved: !!M.reply && M.reply.error === null && M.reply.relay === true && R.projectJson().folder === M.mirror,
    nothingCarried: M.atMove.ec.length === 0 && M.atMove.ring === false,
    nothingPublished: !fs.existsSync(path.join(R.proj, "archive")) || fs.readdirSync(path.join(R.proj, "archive")).length === 0,
    admitted: (M.admitted.admitted || []).length === 1 && M.held.has(1) && !!M.deskTeam && M.deskFile === M.leadsFile,
    noCatalog: M.names.length === 0, /* MOVED 2026-11-26: and no ring entry (!ring.keys.length); the choose vouches for the catalog in the ring before it has published, and the desk still lists no catalog */
    noError: M.lines.length === 0 && M.joiner.ch.online(),
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsr1b a project that never published moves as before, and the admitted desk gets no catalog and no error: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + (M.lines.length ? " (" + M.lines.slice(0, 2).join(" | ") + ")" : ""));
  await M.stop();
};

/* An edition no key of this lead's signed, or none signed, is not carried: the desk would have no ring entry to trust it by.
   The move is made as for a project that never published, nothing is written for the edition, and the old place is untouched. */
LEGS.rsr1c = async () => {
  const got = {};
  for (const how of ["other", "unsigned"]) {
    const lab = labDir("relay-rsr1c-" + how), R = await leadAtRest(lab, "Lantern Quay");
    let key;
    if (how === "other") {
      key = path.join(R.ud, "other-key.json");
      fs.writeFileSync(key, JSON.stringify(await labLeadKey(), null, 1) + "\n");
    } else key = false;
    const { share, pub } = await publishedBefore(R, lab, key);
    const was = treeOf(share);
    const shell = await loadStudioShell(R.ud, { env: R.env, thread: R.thread });
    let reply = null;
    try { { reply = await madeWithCatalog(shell, R.proj); await shellSettled(shell); } } finally { shell.done(); }
    const rec = K.relayTeams(R.teamsFile)[0] || null;
    const root = rec && fs.existsSync(rec.folder) ? fs.readdirSync(rec.folder) : ["no mirror"];
    got[how] = { published: pub.rev === 1, moved: !!reply && reply.error === null && !!rec && R.projectJson().folder === rec.folder,
      nothing: root.filter((n) => /\.ec$/i.test(n) || n === "etiuda-ring.json").length === 0, oldPlace: JSON.stringify(treeOf(share)) === JSON.stringify(was) };
  }
  check(Object.keys(got).every((h) => Object.keys(got[h]).every((k) => got[h][k])),
    "rsr1c an edition signed by another key, or by none, is not carried, and the move is made as before: " + JSON.stringify(got));
};

/* A press that fails after the thread carried the edition is taken back whole: no team or key kept, nothing left in the relay
   folder (neither the sealed edition nor the ring), the project's place and mark as the publish left them and the old place
   untouched; the next press carries the edition into one team whose key, file and place agree. */
/* rsr1d RETIRED 2026-11-26 with studio:team-relay: a press that fails after the edition was carried is taken back whole, with the sealed edition and the ring gone from the
   relay folder, and the next press carries it. The carry at a team's start is the retired press's; the choose carries the edition as its fifth step (a stop after it is
   team-choose's own leg); rsr1e, which read startRelayTeam's undo, is retired below. */
/* rsr1e RETIRED 2026-11-26 with the project half of undoRelayTeam and takeBackCarried (the folder remnants' retirement): an undo after the draft id changed takes back the file
   carryEdition wrote, named from the archived catalog id, and a file already in the mirror is left as it was. A team is made on its own now, so an undo carries nothing out of the
   mirror but the team file (team-on-its-own ton2 and ton15 hold it); the choose's own carry is team-choose's. Its plants r1-take-name, r1-take-ec and r1-take-ring went with the code. */
/* An edition whose signature names this lead's key, and does not verify under that key's public half, is not carried.
   One letter of the archived catalog is changed after signing, and the signature's key id and value are left as they
   were. The move is made as for an edition signed by another key: nothing is written for the edition, and the old
   place is untouched. */
LEGS.rsr1f = async () => {
  const lab = labDir("relay-rsr1f"), R = await leadAtRest(lab, "Lantern Quay");
  const { share, pub } = await publishedBefore(R, lab);
  const catalogAt = path.join(pub.archive, "catalog.ec");
  const original = fs.readFileSync(catalogAt, "utf8");
  const parsed = JSON.parse(original);
  const swapped = original.replace("Lantern Quay", "Lantern Quaz");
  fs.writeFileSync(catalogAt, swapped);
  const afterDoc = JSON.parse(fs.readFileSync(catalogAt, "utf8"));
  const sameKey = !!parsed.sig && parsed.sig.keyId === R.made.keyId && !!afterDoc.sig
    && afterDoc.sig.keyId === parsed.sig.keyId && afterDoc.sig.value === parsed.sig.value;
  const was = treeOf(share);
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: R.thread });
  let reply = null;
  try { { reply = await madeWithCatalog(shell, R.proj); await shellSettled(shell); } } finally { shell.done(); }
  const rec = K.relayTeams(R.teamsFile)[0] || null;
  const root = rec && fs.existsSync(rec.folder) ? fs.readdirSync(rec.folder) : ["no mirror"];
  const ok = {
    tampered: swapped !== original && sameKey && swapped.length === original.length,
    moved: !!reply && reply.error === null && !!rec && R.projectJson().folder === rec.folder,
    nothing: root.filter((n) => /\.ec$/i.test(n) || n === "etiuda-ring.json").length === 0,
    oldPlace: JSON.stringify(treeOf(share)) === JSON.stringify(was),
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsr1f an edition whose signature names the lead key and does not verify is not carried, and the move is made as before: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + "; mirror " + JSON.stringify(root));
};

/* ---- Board 962 stage 5, section 4: carryEdition never writes over another catalog in the team's place -------------------- */

/* A project that published, and whose relay team is made through the shell's handler as rsr1c's is, with the edition carried
   into the mirror. Answers what a leg needs to call carryEdition again: the mirror, the file name, the team and its key. */
async function carriedTeam(lab) {
  const R = await leadAtRest(lab, "Lantern Quay");
  const { share, pub } = await publishedBefore(R, lab);
  const shell = await loadStudioShell(R.ud, { env: R.env, thread: R.thread });
  let reply = null;
  try { { reply = await madeWithCatalog(shell, R.proj); await shellSettled(shell); } } finally { shell.done(); }
  const rec = K.relayTeams(R.teamsFile)[0] || null;
  const teamKeys = K.teamKeysOf(R.teamsFile, R.vault);
  const key = rec && teamKeys[rec.team] ? teamKeys[rec.team][1] : null;
  return { R, share, pub, reply, rec, teamKeys, key, name: path.basename(pub.ec), mirror: rec ? rec.folder : "" };
}
/* A catalog of another id, invented here, as the bytes a sealed or plain file of another catalog would hold. */
const otherCatalog = (id) => JSON.stringify({ format: 2, id, rev: 3, langs: [{ code: "en", label: "English" }], cards: [] }) + "\n";
async function carryAgain(C) {
  const Pub = await import("../src/publish.mjs");
  try { return { out: await Pub.carryEdition({ project: C.R.proj, folder: C.mirror, key: C.R.keyAt, teamKeys: C.teamKeys }), frame: Pub.CARRY_TAKEN_REFUSAL }; }
  catch (e) { return { error: e, frame: Pub.CARRY_TAKEN_REFUSAL }; }
}

/* A team's place holding another catalog's file under the name this catalog's edition is carried by: sealed for the same team
   under its key, in the clear, and sealed for a team whose key this Studio does not hold. carryEdition is refused in its own
   frame, naming the file, and the place is byte for byte as it was, the other file and the ring included. */
LEGS.rsce1 = async () => {
  const C = await carriedTeam(labDir("relay-rsce1"));
  if (!C.rec || !C.key) { check(false, "rsce1 no relay team was made" + (C.reply && C.reply.error ? ": " + C.reply.error : "")); return; }
  const S = Engine.sealRules(), got = {};
  const kinds = {
    sealedOther: () => JSON.stringify(S.sealCatalog(C.key, C.rec.team, 1, otherCatalog("harbour-other-list")), null, 1) + "\n",
    plainOther: () => otherCatalog("harbour-plain-list"),
    foreignSeal: () => JSON.stringify(S.sealCatalog(crypto.randomBytes(32), "t-00000000000000f1", 1, otherCatalog("harbour-foreign-list")), null, 1) + "\n",
  };
  for (const k of Object.keys(kinds)) {
    fs.writeFileSync(path.join(C.mirror, C.name), kinds[k]());
    const before = treeOf(C.mirror);
    const r = await carryAgain(C);
    const said = r.error && r.error.said;
    got[k] = {
      refused: !!said && said.frame === r.frame && said.vars.FILE === C.name && !r.out,
      untouched: JSON.stringify(treeOf(C.mirror)) === JSON.stringify(before),
    };
  }
  check(Object.keys(got).every((k) => got[k].refused && got[k].untouched),
    "rsce1 carryEdition into a team's place holding another catalog's file of the same name (sealed for the team, in the clear, sealed for"
    + " a team not held here) is refused in its own frame, naming the file, and the place is byte for byte as it was: " + JSON.stringify(got));
};

/* The control: an older edition of this same catalog, sealed for the team, under that name is written over with the latest, as
   carryEdition always did. rev 1 and rev 2 are published; the move carries rev 2; rev 1 is put back; a second carry brings rev 2. */
LEGS.rsce2 = async () => {
  const lab = labDir("relay-rsce2"), R0 = await leadAtRest(lab, "Lantern Quay");
  /* MOVED 2026-11-26: the two editions went into a plain share (publishProject { folder: share }); they go into a team of its own now (earlierTeam), left before the move. */
  const E0 = await earlierTeam(R0, lab), named = { leadKey: R0.keyAt, key: R0.keyAt, passphrase: labSecret(R0.keyAt) };
  const one = await E0.publish(Object.assign({ notes: "Edition one.", now: "2026-10-20T07:00:00.000Z" }, named));
  let two = null;
  try {
    const tagId = (await R0.S.addTag(R0.proj, "shelf", { en: "Closers" })).tag.id;
    await R0.S.addCard(R0.proj, tagId, "Warm closing", "Thank you, and good evening from Lantern Quay.");
    two = await E0.publish(Object.assign({ notes: "Edition two.", now: "2026-10-20T08:00:00.000Z" }, named));
  } catch (e) { two = { refused: String(e && e.message || e) }; }
  await E0.leave();
  const shell = await loadStudioShell(R0.ud, { env: R0.env, thread: R0.thread });
  let reply = null;
  try { { reply = await madeWithCatalog(shell, R0.proj); await shellSettled(shell); } } finally { shell.done(); }
  const rec = K.relayTeams(R0.teamsFile)[0] || null;
  const teamKeys = K.teamKeysOf(R0.teamsFile, R0.vault), key = rec && teamKeys[rec.team] ? teamKeys[rec.team][1] : null;
  if (!rec || !key || !two || two.rev !== 2) {
    check(false, "rsce2 no relay team over two editions was made" + (reply && reply.error ? ": " + reply.error : "") + (two && two.refused ? "; " + two.refused : ""));
    return;
  }
  const C = { R: R0, mirror: rec.folder, teamKeys }, name = path.basename(two.ec), S = Engine.sealRules();
  const older = fs.readFileSync(path.join(one.archive, "catalog.ec"), "utf8");
  fs.writeFileSync(path.join(C.mirror, name), JSON.stringify(S.sealCatalog(key, rec.team, 1, older), null, 1) + "\n");
  const opened = () => { try { return JSON.parse(S.openSealed(key, JSON.parse(fs.readFileSync(path.join(C.mirror, name), "utf8")))); } catch { return null; } };
  const was = opened();
  const r = await carryAgain(C);
  const now = opened();
  /* review 29, finding 2: a NEWER edition of this catalog in the place (rev 9, another Studio's of the team) stays as it is,
     and nothing is carried over it. */
  const newer = Object.assign(JSON.parse(older), { rev: 9 });
  fs.writeFileSync(path.join(C.mirror, name), JSON.stringify(S.sealCatalog(key, rec.team, 1, JSON.stringify(newer)), null, 1) + "\n");
  const r9 = await carryAgain(C), kept9 = opened();
  const ok = {
    olderInPlace: !!was && was.rev === 1,
    carried: !r.error && !!r.out && r.out.rev === 2 && r.out.ec === path.join(C.mirror, name),
    latest: !!now && now.rev === 2 && JSON.stringify(now) === JSON.stringify(JSON.parse(fs.readFileSync(path.join(two.archive, "catalog.ec"), "utf8"))),
    newerStays: !r9.error && r9.out === null && !!kept9 && kept9.rev === 9,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsce2 carryEdition over an older edition of the same catalog, sealed for the team, still writes the latest, and leaves a newer one (rev 9) as it is: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + (r.error ? "; said " + r.error.message : ""));
};

/* rsce3 RETIRED 2026-11-26 with the carry in startRelayTeam (the folder remnants' retirement): the path through startRelayTeam, a relay folder that already holds, under this catalog's
   name, another catalog sealed for the very team being made. The press was refused in carryEdition's frame, the other catalog's file stayed byte for byte (taken back neither by the write
   nor by the undo after it), no team file was left, and the project still published where it did. startRelayTeam carries nothing now; the same refusal at the choose is team-choose's
   (CHOOSE_TAKEN, plant choose-taken), and carryEdition's own is rsce1's. Its plant ce-take-holds went with takeBackCarried. */

/* Board 920. The shell keeps the next epoch's key before removeMember writes the team file. Until that write lands the
   key is pending: the catch-up must not seal an owed root file under it, a desk must still be taken at the current
   epoch, and a sealed publish must write. The removal retried uses that same key and completes at the next epoch. */
LEGS.rs920 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs920");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  const S = await import("../src/studio.mjs");
  const proj = (await S.newProject(path.join(lab, "projects"), "Quay lamps", [{ code: "en", name: "English" }])).dir;
  const shelf = (await S.addTag(proj, "shelf", { en: "General" })).tag.id;
  await S.addCard(proj, shelf, "Quay lamp", "A quay lamp, lit at dusk.");
  setFolder(proj, s.mirror);
  await S.setTeamSealed(proj, true, { key: s.keyAt, passphrase: labSecret(s.keyAt), teamId: s.teamId, /* the relay team studioLead made, sealed by the verb (it writes a team on the relay) */
    teamKeys: K.teamKeysOf(s.teamsFile, s.vault) });
  await s.runner.sync(); await s.runner.idle();
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start();
  await settle(desk.ch);
  const nextKey = crypto.randomBytes(32);
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, nextKey);
  if (typeof K.markKeyPending === "function") K.markKeyPending(s.teamsFile, s.teamId, 2);
  const owed = "{\"kind\":\"etiuda-note\",\"note\":\"A root file the lead owes the relay\"}\n";
  put(s.mirror, "owed-root.ec", owed);
  const pendingOf = (file, team) => (typeof K.pendingEpochsOf === "function" ? (K.pendingEpochsOf(file)[team] || []) : []);
  let removeThrew = false, pubWhy = "", retryWhy = "";
  let stayed = false, noNext = false, taken = false, published = false, retried = false;
  try {
    await s.runner.sync(); await s.runner.idle();
    await Relay.catchUpBeforeMove(s.runner, s.teamId);
    try {
      await S.removeMember(proj, s.keyAt, s.teamId, D.keyId, "", {
        confirm: true, teamKeys: K.teamKeysOf(s.teamsFile, s.vault), nextKey, nextEpoch: 2, teamsFile: s.teamsFile,
      });
    } catch { removeThrew = true; }
    const still = await heldTeam(s.mirror, { key: s.keyAt });
    stayed = !!(still.team && still.team.epoch === 1);
    noNext = world.entries(s.rt).filter(([k, v]) => k.startsWith("blob:") && v && v.epoch === 2 && v.del !== true).length === 0;
    const body = "{\"note\":\"the desk writes at the current key\"}\n";
    const rel = "desks/" + D.keyId + "/quay-note.ec";
    put(desk.mirror, rel, body);
    await settle(desk.ch);
    await s.runner.sync(); await s.runner.idle();
    taken = read(s.mirror, rel) === body;
    try {
      const pendingKeys = typeof K.pendingEpochsOf === "function" ? K.pendingEpochsOf(s.teamsFile) : {};
      const r = await S.publishProject(proj, {
        notes: "After a removal that did not land.", now: "2026-10-19T09:00:00.000Z",
        leadKey: s.keyAt, key: s.keyAt, passphrase: labSecret(s.keyAt),
        teamKeys: K.teamKeysOf(s.teamsFile, s.vault), pendingKeys,
      });
      published = !!(r && r.refused === null && r.ec && fs.existsSync(r.ec));
    } catch (e) { pubWhy = String(e && e.message || e); }
    try {
      const rm = await S.removeMember(proj, s.keyAt, s.teamId, D.keyId, labSecret(s.keyAt), {
        confirm: true, teamKeys: K.teamKeysOf(s.teamsFile, s.vault), nextKey, nextEpoch: 2, teamsFile: s.teamsFile,
      });
      const again = await heldTeam(s.mirror, { key: s.keyAt });
      retried = !!(rm && rm.removed === D.keyId && again.team && again.team.epoch === 2
        && rm.teamKey && Buffer.from(rm.teamKey).equals(nextKey));
    } catch (e) { retryWhy = String(e && e.message || e); }
  } finally {
    try { await desk.ch.stop(); } catch { /* the desk is already down */ }
    try { await s.runner.stop(); } catch { /* the runner is already down */ }
  }

  /* The shell's own handler: a throw after the key is kept leaves it pending, and the retry clears that once the
     team write lands, keeping the same key. */
  const labS = labDir("relay-rs920-shell"), ud = path.join(labS, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const teamsFile = K.teamsFile(ud), vault = shellVault(), teamId = "t-" + hex(8), member = deskKeys().keyId;
  K.keepTeamKey(teamsFile, vault, teamId, 1, crypto.randomBytes(32));
  fs.mkdirSync(K.keepRelay(teamsFile, teamId, Relay.relayId(), Relay.RELAY_URL), { recursive: true });
  let tried = false, handed = null;
  const shell = await loadStudioShell(ud, { thread: (verb, ...args) => {
    if (verb === "teamFacts") return { team: { id: teamId, epoch: 1, roster: [{ id: member }] }, file: "share" };
    if (verb === "removeMember") {
      const o = args[5] || {};
      const key = o.nextKey ? Buffer.from(o.nextKey) : null;
      if (!tried) { tried = true; handed = key; throw new Error("the share refused the write"); }
      return { removed: member, team: { id: teamId, epoch: 2, roster: [] },
        written: { id: teamId, epoch: 2, roster: [] }, teamKey: key || Buffer.alloc(32, 7), epoch: 2 };
    }
    return {};
  } });
  let marked = false, cleared = false, shellWhy = "";
  const shellProj = path.join(ud, "Etiuda Studio", "project");
  /* Moved (the ruling). Old: this shell, with no relay to reach, kept the next key, marked it pending
     when the write threw, and cleared the mark when the retry landed. New: offline, a removal moves no epoch, so no key is made and
     none is marked; both presses wait, the removal kept once, and the thread is never asked to remove. The pending mark on a throw
     is held by the thread's half above, where the move is made. */
  try {
    const first = await shell.ask("studio:member-remove", shellProj, teamId, member, true);
    const midKey = (K.teamKeysOf(teamsFile, vault)[teamId] || {})[2];
    marked = !!(shell.win && first && !first.error && first.pending === member && !midKey && !tried && pendingOf(teamsFile, teamId).length === 0);
    const second = await shell.ask("studio:member-remove", shellProj, teamId, member, true);
    const afterKey = (K.teamKeysOf(teamsFile, vault)[teamId] || {})[2];
    const waiting = typeof K.removalsOf === "function" ? K.removalsOf(teamsFile, teamId).map((w) => w.desk) : [];
    cleared = !!(second && !second.error && second.pending === member && !afterKey && !tried && JSON.stringify(waiting) === JSON.stringify([member]));
    shellWhy = "pending " + JSON.stringify(pendingOf(teamsFile, teamId)) + ", waiting " + JSON.stringify(waiting);
  } finally { shell.done(); }

  check(removeThrew && stayed && noNext && taken && published && retried && marked && cleared,
    "rs920 a failed removal keeps the next key pending: no blob at epoch 2 " + noNext + ", the desk's upload at epoch 1 taken "
    + taken + ", a sealed publish writes " + published + (pubWhy ? " (" + pubWhy.slice(0, 140) + ")" : "")
    + ", the removal retried at epoch 2 with the same key " + retried + (retryWhy ? " (" + retryWhy.slice(0, 120) + ")" : "")
    + "; offline, the shell's removal waits with no key made or marked " + marked + ", and pressed again waits once more, kept once " + cleared
    + " (threw " + removeThrew + ", team file stayed " + stayed + ", " + shellWhy + ")");
};

LEGS.rs920b = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs920b");
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true });
  const S = await import("../src/studio.mjs");
  const proj = (await S.newProject(path.join(lab, "projects"), "Quay lamps", [{ code: "en", name: "English" }])).dir;
  const shelf = (await S.addTag(proj, "shelf", { en: "General" })).tag.id;
  await S.addCard(proj, shelf, "Quay lamp", "A quay lamp, lit at dusk.");
  setFolder(proj, s.mirror);
  await S.setTeamSealed(proj, true, { key: s.keyAt, passphrase: labSecret(s.keyAt), teamId: s.teamId, /* the relay team studioLead made, sealed by the verb (it writes a team on the relay) */
    teamKeys: K.teamKeysOf(s.teamsFile, s.vault) });
  await s.runner.sync(); await s.runner.idle();
  const desk = deskOf(world, lab, s, "desk", D, new Map([[1, s.teamKey]]));
  desk.ch.start();
  await settle(desk.ch);

  const pendingOf = (file, team) => (typeof K.pendingEpochsOf === "function" ? (K.pendingEpochsOf(file)[team] || []) : []);
  const oldTeamJson = fs.readFileSync(teamPath(s.mirror), "utf8");

  const nextKey = crypto.randomBytes(32);
  K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, nextKey);
  await S.removeMember(proj, s.keyAt, s.teamId, D.keyId, labSecret(s.keyAt), {
    confirm: true, teamKeys: K.teamKeysOf(s.teamsFile, s.vault), nextKey, nextEpoch: 2, teamsFile: s.teamsFile,
  });
  K.markKeyPending(s.teamsFile, s.teamId, 2);
  const markWasLeft = pendingOf(s.teamsFile, s.teamId).indexOf(2) >= 0;

  await s.runner.sync(); await s.runner.idle();
  const markCleared = pendingOf(s.teamsFile, s.teamId).indexOf(2) < 0;

  fs.writeFileSync(teamPath(s.mirror), oldTeamJson);
  const revsAt = path.join(s.ud, "team-revs.json");
  if (fs.existsSync(revsAt)) fs.unlinkSync(revsAt);

  let rollbackRefused = false, pubWhy = "";
  try {
    const pendingKeys = typeof K.pendingEpochsOf === "function" ? K.pendingEpochsOf(s.teamsFile) : {};
    await S.publishProject(proj, {
      notes: "After rollback attempt.", now: "2026-10-19T09:00:00.000Z",
      leadKey: s.keyAt, key: s.keyAt, passphrase: labSecret(s.keyAt),
      teamKeys: K.teamKeysOf(s.teamsFile, s.vault), pendingKeys, teamsFile: s.teamsFile,
    });
  } catch (e) {
    rollbackRefused = /is older than a team key this Studio holds/.test(String(e && e.message || e));
    pubWhy = String(e && e.message || e);
  } finally {
    try { await desk.ch.stop(); } catch { /* down */ }
    try { await s.runner.stop(); } catch { /* down */ }
  }

  const markGone = pendingOf(s.teamsFile, s.teamId).indexOf(2) < 0;
    check(markWasLeft && markCleared && rollbackRefused && markGone,
    "rs920b a stale pending mark is cleared when Studio reads its own team file: marked " + markWasLeft
    + ", cleared by sync " + markCleared + ", rollback refused " + rollbackRefused
    + (pubWhy ? " (" + pubWhy.slice(0, 300) + ")" : "") + ", mark gone " + markGone);
};

/* Board 974, C2 on the relay (the test architect's E2 on 586d4a2b): a removal whose write of the sealed edition in the mirror
   is refused EBUSY after the team file landed, then one look of the watch, which calls the thread's resealBehind on the mirror
   and ends with the sync. The mirror's edition is at key number 2 after the look, and the sync hands the relay that edition
   sealed at key number 2: a blob at epoch 2 that opens under the kept key to the edition's own path. */
LEGS.rsC2 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsC2");
  const D1 = deskKeys(), D2 = deskKeys();
  const s = await studioLead(world, lab, { roster: [D1, D2], wraps: true });
  const S = await import("../src/studio.mjs");
  const proj = (await S.newProject(path.join(lab, "projects"), "Quay lamps", [{ code: "en", name: "English" }])).dir;
  const shelf = (await S.addTag(proj, "shelf", { en: "General" })).tag.id;
  await S.addCard(proj, shelf, "Quay lamp", "A quay lamp, lit at dusk.");
  setFolder(proj, s.mirror);
  await S.setTeamSealed(proj, true, { key: s.keyAt, passphrase: labSecret(s.keyAt), teamId: s.teamId, /* the relay team studioLead made, sealed by the verb (it writes a team on the relay) */
    teamKeys: K.teamKeysOf(s.teamsFile, s.vault) });
  const realOpen = fs.openSync;
  let threw = "", ecName = "", mid = {}, look = null, atTwo = false, reached = false, before = false, why = "";
  try {
    const pub = await S.publishProject(proj, { notes: "Edition one.", now: "2026-10-19T09:00:00.000Z",
      leadKey: s.keyAt, key: s.keyAt, passphrase: labSecret(s.keyAt), teamKeys: K.teamKeysOf(s.teamsFile, s.vault) });
    ecName = path.basename(String(pub && pub.ec || ""));
    await s.runner.sync(); await s.runner.idle();
    const nextKey = crypto.randomBytes(32);
    K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, nextKey);
    const prefix = path.join(s.mirror, ecName) + ".";
    fs.openSync = function (p, ...a) {
      if (typeof p === "string" && p.startsWith(prefix) && /\.tmp$/i.test(p)) {
        const err = new Error("EBUSY: resource busy or locked, open '" + p + "'");
        err.code = "EBUSY";
        throw err;
      }
      return realOpen.call(this, p, ...a);
    };
    try {
      await S.removeMember(proj, s.keyAt, s.teamId, D1.keyId, labSecret(s.keyAt), { confirm: true, teamKeys: K.teamKeysOf(s.teamsFile, s.vault),
        nextKey, nextEpoch: 2, teamsFile: s.teamsFile });
    } catch (e) { threw = String(e && (e.code || e.message) || e); }
    finally { fs.openSync = realOpen; }
    const envNow = () => { try { return JSON.parse(read(s.mirror, ecName)); } catch { return {}; } };
    const held = await heldTeam(s.mirror, { key: s.keyAt });
    mid = { team: held.team && held.team.epoch, ec: envNow().epoch };
    const blobsAt = (epoch) => world.entries(s.rt).filter(([k, v]) => k.startsWith("blob:") && v && v.epoch === epoch && v.del !== true)
      .map(([, v]) => v);
    const edition = (v) => {
      const raw = world.R.bucket.objects.get(v.obj);
      const f = raw ? opensWith(world, s.rt, nextKey, v, Buffer.from(raw)) : null;
      return !!f && f.kind === "file" && f.path === ecName;
    };
    before = !blobsAt(2).some(edition);
    /* The watch's look: the verb it calls, then the sync it ends with. */
    look = typeof S.resealBehind === "function"
      ? await S.resealBehind(s.mirror, s.keyAt, { teamKeys: K.teamKeysOf(s.teamsFile, s.vault) }) : null;
    atTwo = envNow().epoch === 2;
    await s.runner.sync(); await s.runner.idle();
    reached = blobsAt(2).some(edition);
  } catch (e) { why = String(e && e.message || e); }
  finally {
    fs.openSync = realOpen;
    try { await s.runner.stop(); } catch { /* the runner is already down */ }
  }
  check(/EBUSY/.test(threw) && mid.team === 2 && mid.ec === 1 && before && !!look && atTwo && reached,
    "rsC2 a removal whose edition write is refused after the team file landed, then one look: the mirror's edition is at key"
    + " number 2 and the relay is handed it at epoch 2 (refused " + threw.slice(0, 40) + ", team " + mid.team + ", edition " + mid.ec
    + " before the look, none at epoch 2 on the relay before it " + before + "; after the look at 2 " + atTwo + ", on the relay "
    + reached + (why ? "; " + why.slice(0, 160) : "") + ")");
};

LEGS.rs923c5 = async () => {
  const lab = labDir("relay-rs923c5"), ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const file = K.teamsFile(ud), team = "t-" + hex(8);
  const desk = { id: "k-" + hex(8), key: hex(32) };
  const files1 = { ["desks/" + desk.id + "/stats.estat"]: sha(Buffer.from("tenure 1")) };
  const at1 = 1000;
  const r1 = K.markRemoved(file, team, desk, at1, 2, files1);
  const rec1 = (K.removedOf(file, team) || {})[desk.id] || null;

  const key2 = hex(32), files2 = { ["desks/" + desk.id + "/stats.estat"]: sha(Buffer.from("tenure 2")), ["desks/" + desk.id + "/extra.ec"]: sha(Buffer.from("extra 2")) };
  const at2 = 2000;
  const r2 = K.markRemoved(file, team, { id: desk.id, key: key2 }, at2, 4, files2);
  const rec2 = (K.removedOf(file, team) || {})[desk.id] || null;

  const key3 = hex(32), files3 = { ["desks/" + desk.id + "/stats.estat"]: sha(Buffer.from("stale tenure")) };
  const at3 = 3000;
  const r3 = K.markRemoved(file, team, { id: desk.id, key: key3 }, at3, 3, files3);
  const rec3 = (K.removedOf(file, team) || {})[desk.id] || null;

  const epoch2Record = !!rec1 && rec1.epoch === 2 && rec1.key === desk.key && rec1.at === at1
    && JSON.stringify(rec1.files) === JSON.stringify(files1);
  const epoch4Record = r2 === true && !!rec2 && rec2.epoch === 4 && rec2.key === key2 && rec2.at === at2
    && JSON.stringify(rec2.files) === JSON.stringify(files2);
  const staleIgnored = r3 === false && !!rec3 && rec3.epoch === 4 && rec3.key === key2 && rec3.at === at2
    && JSON.stringify(rec3.files) === JSON.stringify(files2);

  check(r1 === true && epoch2Record && epoch4Record && staleIgnored,
    "rs923c5 a second removal of a re-admitted desk keeps the record of its second tenure: first " + r1
    + ", second " + r2 + ", epoch 4 record " + epoch4Record + ", stale epoch 3 refused " + (r3 === false)
    + ", record kept " + staleIgnored);
};

/* ---- board 935, G2 on Studio's side: a later grant renewed at the relay, and where the team stands ------------------------- */

const G2_DAY = 24 * 60 * 60 * 1000;
/* A lead on the lab's relay whose two clocks, Studio's and the relay's, a leg moves together with `at`. `row` is the relay's own team
   row, `standing` where the pinned lapseOf stands it at the relay's clock, `kept` the runner's record of the team, `grantPosts` each
   body Studio posted to the team's grant route. */
async function g2Lead(name, grantOpts) {
  const world = await relayWorld(), T0 = Date.now(), lab = labDir("relay-" + name), said = [];
  world.R.clock.now = T0;
  const s = await studioLead(world, lab, { grantOpts, say: (l) => said.push(l) });
  s.setClock(T0);
  const at = (ms) => { world.R.clock.now = ms; s.setClock(ms); };
  const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
  const row = () => (world.store(s.rt) ? world.store(s.rt).get("team") : null);
  const standing = () => { const r = row(); return r ? world.core.lapseOf(r, world.R.clock.now).state : "none"; };
  const kept = () => K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
  const grantPosts = () => s.t.sent.filter((l) => /^POST https:\/\/etiuda\.dev\/relay\/v1\/t\/[0-9a-f]{32}\/grant\n/.test(l))
    .map((l) => { try { return JSON.parse(l.slice(l.lastIndexOf("\n") + 1)); } catch { return null; } });
  return { world, T0, lab, said, s, at, sync, row, standing, kept, grantPosts };
}
/* The lead's own session at the relay's clock, opened as src/relay.mjs leadSession opens it: its status and the lapse it is told. */
async function g2Session(L) {
  const t = L.world.transport("probe-" + hex(2)), base = Relay.RELAY_URL + "/t/" + L.s.rt, json = { "content-type": "application/json" };
  const h = await t.request("POST", base + "/hello", json, Buffer.from("{}"));
  let ch = "";
  try { ch = JSON.parse(Buffer.from(h.bytes).toString("utf8")).challenge; } catch { ch = ""; }
  const open = unlockKey(readKeyFile(L.s.keyAt), labSecret(L.s.keyAt));
  const body = { challenge: ch, key: open.keyId, pub: open.public, sig: crypto.sign(null, L.world.core.helloBytes(L.s.rt, ch, open.keyId), open.privateKey).toString("hex") };
  const r = await t.request("POST", base + "/session", json, Buffer.from(JSON.stringify(body)));
  let j = null;
  try { j = JSON.parse(Buffer.from(r.bytes).toString("utf8")); } catch { j = null; }
  return { status: r.status, lapse: j && j.lapse ? j.lapse : null, error: j && j.error ? j.error : null };
}
const g2Line = (ok) => Object.keys(ok).map((k) => k + " " + ok[k]).join(", ");

/* The lead's hello, as leadSession sends it, carries the lead's public half beside the key id. */
LEGS.rsPub = async () => {
  const world = await relayWorld(), lab = labDir("relay-rspub");
  const s = await studioLead(world, lab, {});
  await s.runner.sync();
  /* MOVED (the hand-carried link removed): the session was opened by the runner's heardState, an invitation's state, which is gone. */
  await Relay.leadSession({ request: s.t.request, url: Relay.RELAY_URL, rt: s.rt, open: unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt)) });
  const bodies = [];
  for (const line of s.t.sent) {
    if (line.indexOf("POST ") !== 0 || line.indexOf("/session") < 0) continue;
    const at = line.lastIndexOf("\n{");
    if (at < 0) continue;
    try { bodies.push(JSON.parse(line.slice(at + 1))); } catch { bodies.push(null); }
  }
  const open = unlockKey(readKeyFile(s.keyAt), labSecret(s.keyAt));
  const carried = bodies.some((b) => b && b.pub === open.public && b.key === open.keyId && /^[0-9a-f]{128}$/.test(String(b.sig)));
  check(carried, "rsPub the lead's hello carries the lead's public half: " + JSON.stringify(bodies.map((b) => b && { key: b.key, pub: b.pub })));
  await s.runner.stop();
};

/* A trial's team whose lead buys: the quiet check keeps the paid grant beside the key (as src/licence-client.mjs take writes it), the
   next sync posts it to the team's grant route, and past the trial's end the team still works: the relay's own row holds the paid end,
   the pinned lapseOf stands it working, the lead's session is answered, and the runner keeps the relay's word that it works. */
LEGS.g2s1 = async () => {
  const L = await g2Lead("g2s1", { fields: { paid: false, until: Date.now() + 14 * G2_DAY } });
  await L.sync();
  const trial = !!L.row() && L.row().paid === false && L.row().until === L.s.grant.until;
  L.at(L.T0 + 3 * G2_DAY);
  const bought = granted(L.s.keyAt, L.s.lead.public, L.T0 + 3 * G2_DAY);
  await L.sync();
  L.at(L.T0 + 20 * G2_DAY);
  await L.sync();
  const r = L.row(), ses = await g2Session(L), k = L.kept();
  const ok = { trialMade: trial, relayHoldsPaid: !!r && r.until === bought.until && r.paid === true, workingAtDay20: L.standing() === "working",
    sessionAnswered: ses.status === 200, toldWorking: !!k && !!k.lapse && k.lapse.state === "working" && k.lapse.until === bought.until };
  await L.s.runner.stop();
  check(Object.values(ok).every((v) => v === true),
    "g2s1 a trial's team that buys works past the trial's end (day 14): the bought grant is posted at the next sync and at day 20 " + g2Line(ok)
    + "; the relay's row " + JSON.stringify(r && { until: r.until, paid: r.paid }) + ", session " + ses.status + (ses.error ? " " + ses.error : ""));
};

/* A paid team the quiet check keeps renewed never turns read-only: a new paid grant kept every 25 days goes to the relay at the next
   sync, and at days 25, 50, 75 and 100, long past the first grant's read-only time (day 60), the team works and the lead's session is
   answered. */
LEGS.g2s2 = async () => {
  const L = await g2Lead("g2s2");
  await L.sync();
  const seen = [];
  let last = L.s.grant;
  for (const day of [25, 50, 75, 100]) {
    L.at(L.T0 + day * G2_DAY);
    if (day < 100) last = granted(L.s.keyAt, L.s.lead.public, L.T0 + day * G2_DAY);
    await L.sync();
    seen.push({ day, state: L.standing(), session: (await g2Session(L)).status });
  }
  const ok = { everWorking: seen.every((x) => x.state === "working" && x.session === 200), relayHoldsLast: !!L.row() && L.row().until === last.until,
    posts: L.grantPosts().length === 3 };
  await L.s.runner.stop();
  check(Object.values(ok).every((v) => v === true),
    "g2s2 a paid team kept renewed by the quiet check never turns read-only: " + g2Line(ok) + "; " + seen.map((x) => "day " + x.day + " " + x.state + " " + x.session).join(", "));
};

/* A held grant later than the relay was last told is posted at the next sync, the body the grant alone, and the answer's lapse is
   where the team then stands (the relay answering no session and no since meanwhile, so that word is the answer's alone); nothing is posted again while nothing is owed; a told lapse that ends earlier than the held grant is
   owed again; and a team made before the last grant was kept (no record of it) is posted once. */
LEGS.g2s3 = async () => {
  const L = await g2Lead("g2s3");
  await L.sync();
  const g1 = L.s.grant, k0 = L.kept();
  const ok = { createKept: !!k0 && !!k0.granted && k0.granted.until === g1.until && k0.granted.paid === true, noPostAtCreate: L.grantPosts().length === 0 };
  /* From here the relay answers no session and no since, so the only word Studio can take is the grant route's answer. */
  L.s.t.answer = async (method, url) => (/\/(session|since\/\d+)$/.test(String(url)) ? { status: 503, bytes: Buffer.from("{}"), header: () => null } : null);
  L.at(L.T0 + G2_DAY);
  const g2 = granted(L.s.keyAt, L.s.lead.public, L.T0 + G2_DAY);
  await L.sync();
  const posts = L.grantPosts(), k1 = L.kept(), told = L.world.core.lapseOf(L.row(), L.world.R.clock.now);
  ok.onePost = posts.length === 1;
  ok.bodyIsTheGrant = !!posts[0] && Object.keys(posts[0]).join() === "grant" && JSON.stringify(posts[0].grant) === JSON.stringify(g2);
  ok.relayHolds = L.row().until === g2.until;
  ok.lapseTaken = !!k1.lapse && k1.lapse.state === told.state && k1.lapse.until === told.until && k1.lapse.readOnly === told.readOnly
    && k1.lapse.swept === told.swept && k1.lapse.until === g2.until;
  ok.grantedKept = !!k1.granted && k1.granted.until === g2.until;
  await L.sync();
  ok.notAgain = L.grantPosts().length === 1;
  K.markRelay(L.s.teamsFile, L.s.teamId, { lapse: Object.assign({}, k1.lapse, { until: g2.until - G2_DAY }) });
  await L.sync();
  ok.toldEarlierOwed = L.grantPosts().length === 2 && L.kept().lapse.until === g2.until;
  K.markRelay(L.s.teamsFile, L.s.teamId, { granted: null, lapse: null });
  await L.sync();
  ok.unrecordedOwedOnce = L.grantPosts().length === 3 && !!L.kept().granted && L.kept().granted.until === g2.until;
  await L.sync();
  ok.thenQuiet = L.grantPosts().length === 3;
  await L.s.runner.stop();
  check(Object.values(ok).every((v) => v === true),
    "g2s3 a held grant later than the relay was last told is posted at the next sync and the told lapse taken: " + g2Line(ok));
};

/* A post the relay refuses changes nothing: with the relay's clock past the held grant's end (it answers bad-grant), the relay's row is
   byte for byte as it was, the runner keeps the grant it had and no lapse from that answer, the refusal is said as the relay's other
   refusals are (the runner's say, "team <id>: " and the relay's own sentence), and the next sync posts the grant again. */
LEGS.g2s4 = async () => {
  const L = await g2Lead("g2s4");
  await L.sync();
  const g1 = L.s.grant;
  L.s.setClock(L.T0 + 5 * G2_DAY);
  granted(L.s.keyAt, L.s.lead.public, L.T0 + 5 * G2_DAY);
  L.world.R.clock.now = L.T0 + 36 * G2_DAY;
  const rowBefore = JSON.stringify(L.row()), grantedBefore = JSON.stringify(L.kept().granted);
  L.said.length = 0;
  await L.sync();
  const k = L.kept(), badGrant = "The licence could not be confirmed, so this was not done.";
  const ok = { posted: L.grantPosts().length === 1, relayRowUnchanged: JSON.stringify(L.row()) === rowBefore,
    grantedUnchanged: JSON.stringify(k.granted) === grantedBefore && !!k.granted && k.granted.until === g1.until,
    noLapseFromIt: !k.lapse || k.lapse.until === g1.until,
    said: L.said.some((l) => l.indexOf("team " + L.s.teamId + ": ") === 0 && l.indexOf(badGrant) >= 0) };
  await L.sync();
  ok.postedAgain = L.grantPosts().length === 2 && JSON.stringify(L.row()) === rowBefore;
  await L.s.runner.stop();
  check(Object.values(ok).every((v) => v === true),
    "g2s4 a grant post the relay refuses changes nothing and is said: " + g2Line(ok) + "; said " + JSON.stringify(L.said.filter((l) => l.indexOf(badGrant) >= 0).slice(0, 1)));
};

/* A paid team whose Studio now holds a trial's grant (a refund, or a lead seat lost and a trial given): the relay refuses it trial-over-paid,
   its row byte for byte as it was; the runner keeps licenceHeld and says that the team keeps working on its paid licence for the paid time it holds, and posts it again at the next sync. A
   grant the relay takes clears it, and so does holding again a grant the relay already took. The Team page draws the line only while
   it is held, in English and in Polish. */
LEGS.g2sHeld = async () => {
  const L = await g2Lead("g2sHeld");
  const HELD = ["The team keeps working on its paid licence until the paid time it already holds runs out, within 45 days."];
  const ok = {};
  try {
    await L.sync();
    const rowBefore = JSON.stringify(L.row());
    L.at(L.T0 + G2_DAY);
    granted(L.s.keyAt, L.s.lead.public, L.T0 + G2_DAY, { fields: { paid: false } });
    L.said.length = 0;
    await L.sync();
    const k1 = L.kept();
    ok.posted = L.grantPosts().length === 1;
    ok.rowUnchanged = JSON.stringify(L.row()) === rowBefore;
    ok.held = !!k1 && k1.licenceHeld === true;
    ok.said = L.said.some((l) => l === "team " + L.s.teamId + ": " + HELD.join(" "));
    await L.sync();
    ok.postedAgain = L.grantPosts().length === 2 && L.kept().licenceHeld === true;
    L.at(L.T0 + 2 * G2_DAY);
    const paid = granted(L.s.keyAt, L.s.lead.public, L.T0 + 2 * G2_DAY);
    await L.sync();
    ok.takenClears = !!L.row() && L.row().until === paid.until && L.kept().licenceHeld === false;
    L.at(L.T0 + 3 * G2_DAY);
    granted(L.s.keyAt, L.s.lead.public, L.T0 + 3 * G2_DAY, { fields: { paid: false } });
    await L.sync();
    ok.heldAgain = L.kept().licenceHeld === true;
    fs.writeFileSync(path.join(path.dirname(L.s.keyAt), "relay-grant.json"), JSON.stringify(paid, null, 1) + "\n");
    const postsBefore = L.grantPosts().length;
    await L.sync();
    ok.noneOwedClears = L.grantPosts().length === postsBefore && L.kept().licenceHeld === false;
  } finally { await L.s.runner.stop(); }
  /* The shell's Team page reply carries the kept mark. */
  const world = await relayWorld(), R = await leadAtRest(labDir("relay-g2sHeld-shell"), "Lantern Quay");
  world.R.clock.now = Date.now();
  const thread = async (verb, ...a) => (verb === "listProjects" ? R.S.listProjects(...a) : R.thread(verb, ...a));
  const shell = await loadStudioShell(R.ud, { relay: world.transport("shell"), env: R.env, thread });
  try {
    await madeWithCatalog(shell, R.proj);
    const rec = () => K.relayTeams(R.teamsFile)[0] || null;
    await until(() => !!rec() && rec().created === true, 20000);
    const quiet = await shell.ask("studio:desks", R.proj);
    K.markRelay(R.teamsFile, rec().team, { licenceHeld: true });
    const heldReply = await shell.ask("studio:desks", R.proj);
    ok.shellReply = !!quiet && quiet.licenceHeld === false && !!heldReply && heldReply.licenceHeld === true;
  } finally { shell.done(); }
  const enc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { loadPage } = await import("./page-stand-in.mjs");
  const pageBad = [];
  for (const lang of ["en", "pl"]) {
    for (const held of [true, false]) {
      const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
      Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
        project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
        host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
        desks: { team: { id: L.s.teamId, epoch: 1, relay: true, roster: [], sealed: true }, folder: L.s.mirror, file: "ours", requests: [], licenceHeld: held } });
      P.paintMain();
      const html = home.node("#main").innerHTML;
      const words = HELD.map((w) => tableSaid(w)[lang]).join(" ");
      const shown = html.indexOf("data-licence-held") >= 0 && html.indexOf(enc(words)) >= 0;
      if (held ? !shown : html.indexOf("data-licence-held") >= 0) pageBad.push(lang + (held ? " held" : " not held"));
    }
  }
  ok.page = pageBad.length === 0;
  check(Object.values(ok).every((v) => v === true),
    "g2sHeld a trial's grant refused trial-over-paid over the team's running paid licence is kept as licenceHeld and said as the team working on its paid licence for the paid time it holds, the relay's row unchanged; a grant taken, or none owed, clears it; the Team page says it in English and in Polish only while held: "
    + g2Line(ok) + (pageBad.length ? " (PAGE: " + pageBad.join(", ") + ")" : "") + "; said " + JSON.stringify(L.said.slice(0, 2)));
};

/* The relay's word reaches the lead with no grant posted: a paid team past its read-only time (day 70) is told read-only on its session
   and on since's etiuda-lapse header, and the runner keeps that, the relay's own instants, and stands it read-only. */
LEGS.g2s8 = async () => {
  const L = await g2Lead("g2s8");
  await L.sync();
  L.at(L.T0 + 70 * G2_DAY);
  await L.sync();
  const k = L.kept(), told = L.world.core.lapseOf(L.row(), L.world.R.clock.now), step = Relay.lapseStep(k && k.lapse, L.world.R.clock.now);
  const ok = { noPost: L.grantPosts().length === 0, keptReadOnly: !!k && !!k.lapse && k.lapse.state === "read-only",
    relaysInstants: !!k && !!k.lapse && k.lapse.until === told.until && k.lapse.readOnly === told.readOnly && k.lapse.swept === told.swept,
    stood: !!step && step.step === "read-only" };
  await L.s.runner.stop();
  check(Object.values(ok).every((v) => v === true), "g2s8 the relay's word on a session and on since is kept with no grant posted: " + g2Line(ok));
};

/* Board 974, the lapsed-trial removal end to end (λ′'s leg gap of 2026-11-12, beside rs11's removeMember). A trial's team with two
   desks enrolled lapses (day 20 of a 14-day trial). The lead takes one desk off by Studio's own removeMember, the shell's marks after
   it, and Studio's sync carries the removal to the relay, which takes a list that only removes even in a lapsed trial: the desk's
   key is off and recorded gone while the other stays. Renewed, the next sync lands the moved team file, and a hello by the removed
   desk is answered removed while the one that stayed is answered a session. */
LEGS.rs974lt = async () => {
  const S = await import("../src/studio.mjs");
  const world = await relayWorld(), T0 = Date.now(), lab = labDir("relay-rs974lt"), said = [];
  world.R.clock.now = T0;
  const D1 = deskKeys(), D2 = deskKeys();
  const s = await studioLead(world, lab, { roster: [D1, D2], wraps: true, grantOpts: { fields: { paid: false, until: T0 + 14 * G2_DAY } },
    say: (l) => said.push(l) });
  s.setClock(T0);
  const at = (ms) => { world.R.clock.now = ms; s.setClock(ms); };
  const sync = async () => { const r = await s.runner.sync(); await s.runner.idle(); return r; };
  const rows = () => world.store(s.rt);
  const standing = () => world.core.lapseOf(rows().get("team"), world.R.clock.now).state;
  const hello = async (D) => {
    const t = world.transport("probe-" + hex(2)), base = Relay.RELAY_URL + "/t/" + s.rt, json = { "content-type": "application/json" };
    const h = await t.request("POST", base + "/hello", json, Buffer.from("{}"));
    let ch = "";
    try { ch = JSON.parse(Buffer.from(h.bytes).toString("utf8")).challenge; } catch { ch = ""; }
    const body = { challenge: ch, key: D.keyId, pub: D.pub, sig: crypto.sign(null, world.core.helloBytes(s.rt, ch, D.keyId), D.privateKey).toString("hex"),
      seat: deskCert(D.pub, world.R.clock.now) };
    const r = await t.request("POST", base + "/session", json, Buffer.from(JSON.stringify(body)));
    let j = null;
    try { j = JSON.parse(Buffer.from(r.bytes).toString("utf8")); } catch { j = null; }
    return r.status === 200 ? "session" : String(j && j.error || r.status);
  };
  const proj = (await S.newProject(path.join(lab, "projects"), "Harbour lamps", [{ code: "en", name: "English" }])).dir;
  setFolder(proj, s.mirror);
  const ok = {};
  let rm = null, res = null, sessions = {};
  try {
    await sync();
    ok.enrolled = !!rows() && !!rows().get("dev:" + D1.keyId) && !!rows().get("dev:" + D2.keyId);
    at(T0 + 20 * G2_DAY);
    await sync();
    ok.lapsedTrial = !!rows().get("team") && rows().get("team").paid === false && standing() === "lapsed";
    rm = await S.removeMember(proj, s.keyAt, s.teamId, D1.keyId, labSecret(s.keyAt), { confirm: true, teamKeys: K.teamKeysOf(s.teamsFile, s.vault),
      teamsFile: s.teamsFile });
    K.keepTeamKey(s.teamsFile, s.vault, s.teamId, rm.team.epoch, Buffer.from(rm.teamKey));
    ok.removedHere = rm.removed === D1.keyId && rm.team.epoch === 2;
    res = await sync();
    ok.offAtRelay = !rows().get("dev:" + D1.keyId) && !!rows().get("gone:" + D1.keyId) && !!rows().get("dev:" + D2.keyId);
    ok.stillLapsed = standing() === "lapsed";
    granted(s.keyAt, s.lead.public, T0 + 20 * G2_DAY);
    await sync();
    await sync();
    ok.renewed = standing() === "working";
    ok.movedFileLanded = world.entries(s.rt).some(([k, v]) => k.startsWith("blob:") && v && v.epoch === 2 && v.del !== true);
    sessions = { removed: await hello(D1), stayed: await hello(D2) };
    ok.removedTold = sessions.removed === "removed";
    ok.stayedAnswered = sessions.stayed === "session";
  } finally { await s.runner.stop(); }
  check(Object.keys(ok).length === 9 && Object.values(ok).every((v) => v === true), "rs974lt a lapsed trial's lead takes a desk off by Studio's"
    + " removeMember and the sync carries it to the relay: the key is off and recorded gone, the other stays; renewed, the moved team file"
    + " lands, the removed desk is told removed and the other answered: " + g2Line(ok) + "; the lapsed sync answered "
    + JSON.stringify((res || []).map((r) => r.reason || "ok")) + ", hellos " + JSON.stringify(sessions)
    + (said.length ? " (" + said.slice(-2).join(" | ").slice(0, 300) + ")" : ""));
};

/* Every file under each folder, by relative path. */
function g2Files(dirs) {
  const out = [];
  for (const d of dirs) Object.keys(treeOf(d)).forEach((k) => out.push(d + "|" + k));
  return out;
}
/* Each step of a team's lapse is given to the lead once, with its dates, through the shell's own handler: the team made through the
   shell (studio:team-relay), its held grant long ended so nothing is owed, and the relay's row moved as time moves it; the relay tells
   grace and read-only on its own answers, and the trial's lapse and the sweep are read from what it told while the team worked (a lapsed
   team is answered no session). studio:relay-lapse hands each step over once, with the names of the projects publishing through the team
   and the step's days; asked again, and after the next sync, it hands nothing; the Licence cover and the team's Desks screen still carry
   the step; the shell tells the page a step is due; and no file in the mirror or the project is removed by any step. */
LEGS.g2s5 = async () => {
  const world = await relayWorld(), lab = labDir("relay-g2s5"), R = await leadAtRest(lab, "Lantern Quay");
  world.R.clock.now = Date.now();
  const t = world.transport("shell");
  const thread = async (verb, ...a) => (verb === "listProjects" ? R.S.listProjects(...a) : R.thread(verb, ...a));
  const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  const nudged = [], steps = [], ok = {};
  const day = (ms) => new Date(ms).toISOString().slice(0, 10);
  try {
    shell.win.webContents.send = (ch) => { nudged.push(ch); };
    await madeWithCatalog(shell, R.proj);
    const rec = () => K.relayTeams(R.teamsFile)[0] || null;
    await until(() => !!rec() && !!world.store(rec().rt) && !!world.store(rec().rt).get("team") && !!rec().lapse, 20000);
    /* The team's own name, signed into its file in the mirror by its lead, is handed over with each step; the page titles the notice with it. */
    const cur = (await heldTeam(rec().folder, { key: R.keyAt })).team;
    await writeTeam(rec().folder, withName(cur, "North quay"), { key: R.keyAt, passphrase: labSecret(R.keyAt) });
    const store = world.store(rec().rt), team = rec().team, now0 = Date.now();
    granted(R.keyAt, R.made.public, now0 - 40 * G2_DAY);
    const before = g2Files([rec().folder, R.proj]);
    const moveRelay = (fields) => { const row = Object.assign({}, store.get("team"), fields); delete row.paidUntil; store.put("team", row); };
    const told = async (until0) => { await shell.fire("focus"); return until(() => !!rec().lapse && rec().lapse.until === until0, 20000); };
    /* Fetched twice it is still due (a fetch tells nothing, E1); once the lead dismissed it, it is due no more, nor after the next sync. */
    const twice = async (name, want) => {
      const first = await shell.ask("studio:relay-lapse"), second = await shell.ask("studio:relay-lapse");
      const d = first && first.due && first.due[0];
      if (d) await shell.ask("studio:relay-lapse-seen", [{ team: d.team, key: d.key }]);
      await shell.fire("focus"); await wait(300);
      const third = await shell.ask("studio:relay-lapse");
      steps.push({ name, first: first && first.due ? first.due.length : -1, second: second && second.due ? second.due.length : -1,
        third: third && third.due ? third.due.length : -1, got: d || null });
      return !!d && first.due.length === 1 && d.team === team && d.step === want.step && d.until === want.until && d.readOnly === want.readOnly
        && d.swept === want.swept && JSON.stringify(d.names) === JSON.stringify(["Lantern Quay"]) && d.name === "North quay"
        && second.due.length === 1 && third.due.length === 0 && third.teams.length === 1 && third.teams[0].step === want.step;
    };
    const g = now0 - 2 * G2_DAY;
    moveRelay({ until: g, paid: true });
    ok.graceTold = await told(g);
    ok.nudged = await until(() => nudged.indexOf("studio:relay-lapse-due") >= 0, 25000);
    ok.grace = await twice("grace", { step: "grace", until: day(g), readOnly: day(g + 30 * G2_DAY), swept: day(g + 90 * G2_DAY) });
    const r = now0 - 40 * G2_DAY;
    moveRelay({ until: r, paid: true });
    ok.readOnlyTold = await told(r);
    ok.readOnly = await twice("read-only", { step: "read-only", until: day(r), readOnly: day(r + 30 * G2_DAY), swept: day(r + 90 * G2_DAY) });
    const lic = await shell.ask("studio:licence"), desks = await shell.ask("studio:desks", R.proj);
    ok.cover = !!lic && Array.isArray(lic.relayTeams) && lic.relayTeams.length === 1 && lic.relayTeams[0].step === "read-only" && lic.relayTeams[0].swept === day(r + 90 * G2_DAY);
    ok.desks = !!desks && !!desks.lapse && desks.lapse.step === "read-only" && desks.lapse.team === team;
    /* A trial's team past its end: the relay answers it no session, so the word is what it told while the team worked. */
    moveRelay({ until: g, paid: false });
    K.markRelay(R.teamsFile, team, { lapse: { state: "working", until: g, readOnly: null, swept: g + 30 * G2_DAY, at: g - G2_DAY } });
    ok.lapsed = await twice("lapsed", { step: "lapsed", until: day(g), readOnly: null, swept: day(g + 30 * G2_DAY) });
    const w = now0 - 45 * G2_DAY;
    K.markRelay(R.teamsFile, team, { lapse: { state: "working", until: w, readOnly: null, swept: w + 30 * G2_DAY, at: w - G2_DAY } });
    ok.gone = await twice("gone", { step: "gone", until: day(w), readOnly: null, swept: day(w + 30 * G2_DAY) });
    const after = new Set(g2Files([rec().folder, R.proj]));
    ok.nothingRemoved = before.length > 0 && before.every((f) => after.has(f));
  } finally {
    shell.done();
  }
  check(Object.keys(ok).length === 10 && Object.values(ok).every((v) => v === true),
    "g2s5 each step of a team's lapse is handed to the lead once with its dates, and not again at the next sync, through the shell: " + g2Line(ok)
    + "; " + steps.map((x) => x.name + " " + x.first + "/" + x.second + "/" + x.third + " " + JSON.stringify(x.got)).join("; "));
};

/* The page's half: each step's sentence, in English and in Polish with the dates as the page writes a day, on the Licence cover (named
   by the team's project), on the team's Desks screen, and in the notice, which opens once for the steps the shell hands over and not when
   it hands none; a notice that arrives while another cover is open waits for that cover to close. */
LEGS.g2s6 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const rows = [
    { team: "t-0011223344556677", names: ["Lantern Quay"], step: "grace", until: "2026-11-02", readOnly: "2026-12-02", swept: "2027-01-31" },
    { team: "t-0011223344556677", names: ["Lantern Quay"], step: "read-only", until: "2026-11-02", readOnly: "2026-12-02", swept: "2027-01-31" },
    { team: "t-0011223344556677", names: ["Lantern Quay"], step: "lapsed", until: "2026-11-02", readOnly: null, swept: "2026-12-02" },
    { team: "t-0011223344556677", names: [], step: "gone", until: "2026-11-02", readOnly: null, swept: "2026-12-02" },
  ];
  const days = { en: { "2026-11-02": dayWords("2026-11-02", false), "2026-12-02": dayWords("2026-12-02", false), "2027-01-31": dayWords("2027-01-31", false) },
    pl: { "2026-11-02": dayWords("2026-11-02", true), "2026-12-02": dayWords("2026-12-02", true), "2027-01-31": dayWords("2027-01-31", true) } };
  /* The copywriter's text for each step, whole, as the lead reads it (2026-10-25; step 3 as she rewrote it for a licence's or a trial's end). */
  const WORDS = {
    en: { grace: "This team's licence ended on {UNTIL}. Its team members work as before until {READONLY}; after that they can only read what is on Etiuda's servers, and on {SWEPT} the team's copy is deleted from them. Nothing on the team's computers or in Studio is ever deleted. A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account.",
      "read-only": "This team's licence ended on {UNTIL}, and since {READONLY} the team can only read what is on Etiuda's servers: nothing new passes through them, from Studio or from a team member, so publishing waits for the renewal. On {SWEPT} the team's copy is deleted from Etiuda's servers. Nothing on the team's computers or in Studio is ever deleted. A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account.",
      lapsed: "This team's licence or trial ended on {UNTIL}, and Etiuda's servers no longer carry its revisions. On {SWEPT} the team's copy is deleted from Etiuda's servers. Nothing on the team's computers or in Studio is ever deleted. For the team to go on, this Studio needs a licence: signing in, from the Menu, under Settings, then Account, brings one.",
      gone: "This team's copy was deleted from Etiuda's servers on {SWEPT}, after its licence ended. Nothing on the team's computers or in Studio was deleted. Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves. To renew: Menu, then Settings, then Account." },
    pl: { grace: "Licencja tego zespołu wygasła dnia {UNTIL}. Do dnia {READONLY} zespół działa jak dotąd; potem może tylko odczytywać to, co jest na serwerach Etiudy, a dnia {SWEPT} jego kopia zostanie z nich usunięta. Z komputerów zespołu i ze Studia nic nie zostanie usunięte. Licencję kupuje lub przedłuża osoba, która składa zamówienia w organizacji: z menu, w Ustawieniach, w części Konto.",
      "read-only": "Licencja tego zespołu wygasła dnia {UNTIL}, a od dnia {READONLY} zespół może tylko odczytywać to, co jest na serwerach Etiudy: nic nowego przez nie nie przechodzi, ani ze Studia, ani od członków zespołu, więc publikacja czeka na odnowienie. Dnia {SWEPT} kopia zespołu zostanie usunięta z serwerów Etiudy. Z komputerów zespołu i ze Studia nic nie zostanie usunięte. Licencję kupuje lub przedłuża osoba, która składa zamówienia w organizacji: z menu, w Ustawieniach, w części Konto.",
      lapsed: "Licencja albo okres próbny tego zespołu skończyły się dnia {UNTIL} i serwery Etiudy nie przenoszą już jego wersji. Dnia {SWEPT} kopia zespołu zostanie usunięta z serwerów Etiudy. Z komputerów zespołu i ze Studia nic nie zostanie usunięte. Aby zespół mógł działać dalej, to Studio potrzebuje licencji: daje ją zalogowanie się z menu, w Ustawieniach, w części Konto.",
      gone: "Kopia zespołu została usunięta z serwerów Etiudy dnia {SWEPT}, po wygaśnięciu licencji. Z komputerów zespołu i ze Studia nic nie zostało usunięte. Po odnowieniu licencji zespół wróci sam: przy następnej synchronizacji Studio ponownie umieści go na serwerach Etiudy z najnowszą wersją, a członkowie z listy zespołu dołączą sami. Licencję można odnowić z menu, w Ustawieniach, w części Konto." },
  };
  /* Where the relay told no sweep date, the sentence that holds it alone is left out, and nothing else changes. */
  const SWEPT_ALONE = { en: ["On {SWEPT} the team's copy is deleted from Etiuda's servers. ", "This team's copy was deleted from Etiuda's servers on {SWEPT}, after its licence ended. "],
    pl: ["Dnia {SWEPT} kopia zespołu zostanie usunięta z serwerów Etiudy. ", "Kopia zespołu została usunięta z serwerów Etiudy dnia {SWEPT}, po wygaśnięciu licencji. "] };
  const bad = [], said = {};
  for (const lang of ["en", "pl"]) {
    for (const step of ["read-only", "lapsed", "gone"]) {
      const P0 = loadPage({ api: {}, uiLang: lang }).page, x = { team: "t-0011223344556677", names: [], step, until: "2026-11-02", readOnly: step === "read-only" ? "2026-12-02" : null, swept: null };
      const want = SWEPT_ALONE[lang].reduce((t, s) => t.replace(s, ""), WORDS[lang][step]).replace(/\{(UNTIL|READONLY)\}/g, (m, k) => days[lang][k === "UNTIL" ? x.until : x.readOnly]);
      const got = (P0.lapseSaid ? P0.lapseSaid(x) : "").replace(/\u00a0/g, " "); /* a day's spaces do not break */
      if (got !== want) bad.push(lang + " " + step + " with no sweep date: " + got);
    }
  }
  for (const lang of ["en", "pl"]) {
    for (const x of rows) {
      const answers = [{ due: [x], teams: [x] }, { due: [], teams: [x] }];
      const home = loadPage({ api: { relayLapse: async () => answers.shift() || { due: [], teams: [x] }, licence: async () => ({}) }, uiLang: lang }), P = home.page;
      const line = P.lapseSaid ? P.lapseSaid(x) : "";
      said[lang + " " + x.step] = line;
      const want = [x.until, x.readOnly, x.swept].filter((v) => v).map((v) => days[lang][v]);
      const name = x.names.length ? x.names[0] : (lang === "en" ? "Unnamed team" : "Zespół bez nazwy");
      const enc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      const wordsOk = line.replace(/\u00a0/g, " ") === (WORDS[lang][x.step] || "").replace(/\{(UNTIL|READONLY|SWEPT)\}/g, (m, k) => days[lang][x[{ UNTIL: "until", READONLY: "readOnly", SWEPT: "swept" }[k]]]);
      if (!wordsOk) bad.push(lang + " " + x.step + " words: " + line);
      Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [], project: { rev: 0 },
        counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } }, host: { tour: { offered: true } }, err: null, dkNote: null, q: "" });
      P.S.lic = { licence: { status: "active" }, grant: null, relayTeams: [x] };
      const cover = String(P.licenceCoverHtml());
      if (!(cover.indexOf(enc(line)) >= 0 && cover.indexOf(enc(name)) >= 0)) bad.push(lang + " " + x.step + " licence cover");
      Object.assign(P.S, { screen: "projects", home: "team", teamDir: "C:/quay", cover: null,
        desks: { team: { id: x.team, epoch: 1, relay: true, roster: [], sealed: true }, folder: "C:/ud/relay/0123456789abcdef0123456789abcdef", file: "ours", requests: [], lapse: x } });
      P.paintMain();
      if (home.node("#main").innerHTML.indexOf(enc(line)) < 0) bad.push(lang + " " + x.step + " desks");
      P.S.cover = null;
      await P.relayLapseAsk();
      /* The notice's own words are paragraphs, held by g2s50. */
      const opened = P.S.cover === "relay-lapse" && String(P.relayLapseCoverHtml()).indexOf('data-lapse="' + x.step + '"') >= 0;
      P.ACTS["cover-close"]();
      await P.relayLapseAsk();
      if (!(opened && P.S.cover === null)) bad.push(lang + " " + x.step + " notice opened " + opened + ", then " + P.S.cover);
    }
  }
  /* Behind another cover: the notice waits, and opens as that cover closes. */
  const home = loadPage({ api: { relayLapse: async () => ({ due: [rows[1]], teams: [rows[1]] }) }, uiLang: "en" }), P = home.page;
  P.S.cover = "settings";
  await P.relayLapseAsk();
  const waited = P.S.cover === "settings";
  P.ACTS["cover-close"]();
  const thenOpen = P.S.cover === "relay-lapse";
  P.ACTS["cover-close"]();
  if (!(waited && thenOpen && P.S.cover === null)) bad.push("behind a cover: waited " + waited + ", then opened " + thenOpen + ", then " + P.S.cover);
  const plDiffers = ["grace", "read-only", "lapsed", "gone"].every((st) => said["pl " + st] && said["pl " + st] !== said["en " + st]);
  if (!plDiffers) bad.push("a Polish sentence is the English one");
  check(bad.length === 0, "g2s6 each step is said with its dates in English and in Polish on the Licence cover, the Desks screen and a notice that opens once: "
    + (bad.length ? "failing " + JSON.stringify(bad) : "every part holds"));
};

/* A team working inside its grant shows nothing new: the shell lists it nowhere (studio:relay-lapse hands nothing and lists nothing, the
   Licence cover's list is empty, the Desks reply carries no step), and the page's Licence cover and Desks screen are byte for byte what
   they are with no word of the relay's lapse at all, and no notice opens. */
LEGS.g2s7 = async () => {
  const world = await relayWorld(), lab = labDir("relay-g2s7"), R = await leadAtRest(lab, "Lantern Quay");
  world.R.clock.now = Date.now();
  const t = world.transport("shell");
  const thread = async (verb, ...a) => (verb === "listProjects" ? R.S.listProjects(...a) : R.thread(verb, ...a));
  const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  const ok = {};
  try {
    await madeWithCatalog(shell, R.proj);
    const rec = () => K.relayTeams(R.teamsFile)[0] || null;
    ok.told = await until(() => !!rec() && !!rec().lapse && rec().lapse.state === "working", 20000);
    const r = await shell.ask("studio:relay-lapse"), lic = await shell.ask("studio:licence"), desks = await shell.ask("studio:desks", R.proj);
    ok.shellQuiet = !!r && r.due.length === 0 && r.teams.length === 0 && !!lic && Array.isArray(lic.relayTeams) && lic.relayTeams.length === 0
      && !!desks && desks.lapse === null;
  } finally {
    shell.done();
  }
  const { loadPage } = await import("./page-stand-in.mjs");
  const paintBoth = async (withWord) => {
    const home = loadPage({ api: { relayLapse: async () => ({ due: [], teams: [] }) }, uiLang: "en" }), P = home.page;
    Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [], project: { rev: 0 },
      counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } }, host: { tour: { offered: true } }, err: null, dkNote: null, q: "" });
    P.S.lic = Object.assign({ licence: { status: "active" }, grant: { until: "2026-12-01", paid: true } }, withWord ? { relayTeams: [] } : {});
    const cover = String(P.licenceCoverHtml());
    Object.assign(P.S, { screen: "projects", home: "team", teamDir: "C:/quay", cover: null,
      desks: Object.assign({ team: { id: "t-0011223344556677", epoch: 1, relay: true, roster: [], sealed: true }, folder: "C:/ud/relay/0123456789abcdef0123456789abcdef", file: "ours", requests: [] },
        withWord ? { lapse: null } : {}) });
    P.paintMain();
    const desksHtml = home.node("#main").innerHTML;
    await P.relayLapseAsk();
    return { cover, desksHtml, notice: P.S.cover };
  };
  const plain = await paintBoth(false), worded = await paintBoth(true);
  ok.pageSame = plain.cover === worded.cover && plain.desksHtml === worded.desksHtml && worded.notice === null && worded.cover.indexOf("data-lapse") < 0;
  check(Object.values(ok).every((v) => v === true), "g2s7 a team working inside its grant shows nothing new: " + g2Line(ok));
};


/* E1 of the test architect's verdict: a step counts as told only once the lead has dismissed its notice. A step fetched while another
   cover is open, the notice waiting behind it, and then Studio closed, is shown at the next launch; there, closing the notice tells
   it, so a third launch shows it no more. The page is the real page (the stand-in) over the shell's own handlers. */
LEGS.g2s9 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const world = await relayWorld(), lab = labDir("relay-g2s9"), R = await leadAtRest(lab, "Lantern Quay");
  world.R.clock.now = Date.now();
  const thread = async (verb, ...a) => (verb === "listProjects" ? R.S.listProjects(...a) : R.thread(verb, ...a));
  const launch = async () => loadStudioShell(R.ud, { relay: world.transport("shell-" + hex(2)), env: R.env, thread });
  const pageOver = (shell) => loadPage({ api: { relayLapse: () => shell.ask("studio:relay-lapse"),
    relayLapseSeen: (seen) => shell.ask("studio:relay-lapse-seen", seen), licence: async () => ({}) }, uiLang: "en" }).page;
  const rec = () => K.relayTeams(R.teamsFile)[0] || null;
  const ok = {};
  let shell = await launch();
  try {
    await madeWithCatalog(shell, R.proj);
    await until(() => !!rec() && !!world.store(rec().rt) && !!world.store(rec().rt).get("team") && !!rec().lapse, 20000);
    const store = world.store(rec().rt), r = Date.now() - 40 * G2_DAY;
    granted(R.keyAt, R.made.public, r - G2_DAY);
    store.put("team", Object.assign({}, store.get("team"), { until: r, paid: true }));
    await shell.fire("focus");
    ok.told = await until(() => !!rec().lapse && rec().lapse.until === r, 20000);
    const P = pageOver(shell);
    P.S.cover = "settings";
    await P.relayLapseAsk();
    ok.waitedBehind = P.S.cover === "settings" && (P.S.lapseDue || []).length === 1;
  } finally { shell.done(); }
  shell = await launch();
  try {
    const P = pageOver(shell);
    P.S.cover = null;
    await P.relayLapseAsk();
    ok.shownAtNextLaunch = P.S.cover === "relay-lapse" && String(P.relayLapseCoverHtml()).indexOf("since") >= 0;
    P.ACTS["cover-close"]();
    ok.toldOnClose = await until(async () => (await shell.ask("studio:relay-lapse")).due.length === 0, 25000);
  } finally { shell.done(); }
  shell = await launch();
  try {
    const P = pageOver(shell);
    P.S.cover = null;
    await P.relayLapseAsk();
    ok.notAgain = P.S.cover === null;
  } finally { shell.done(); }
  check(Object.keys(ok).length === 5 && Object.values(ok).every((v) => v === true),
    "g2s9 a step fetched behind an open cover and then Studio closed is shown at the next launch, and told once that notice is closed: " + g2Line(ok));
};

/* E2 (1): the relay renews a team only for the key it was made with. After the key is made again, the new key's grant is posted once,
   refused, said as what it is (the relay keeps the team with the key it was made with) and not posted again while the held grant names
   that key; the old key's backup copy restored, its grant is posted and taken. A refusal for any other reason is posted again (g2s4). */
LEGS.g2s10 = async () => {
  const L = await g2Lead("g2s10");
  await L.sync();
  const oldKey = fs.readFileSync(L.s.keyAt), lead0 = L.s.lead.public;
  const ok = { leadKept: !!L.kept() && L.kept().lead === lead0 };
  const remade = await labLeadKey();
  fs.writeFileSync(L.s.keyAt, JSON.stringify(remade, null, 1) + "\n");
  L.at(L.T0 + G2_DAY);
  granted(L.s.keyAt, remade.public, L.T0 + G2_DAY);
  const rowBefore = JSON.stringify(L.row());
  L.said.length = 0;
  await L.sync();
  ok.postedOnce = L.grantPosts().length === 1 && L.grantPosts()[0].grant.lead === remade.public;
  ok.relayUnchanged = JSON.stringify(L.row()) === rowBefore;
  ok.saidTruly = L.said.some((l) => l === "team " + L.s.teamId + ": " + Relay.OTHER_LEAD_SAID);
  ok.held = L.kept().refusedLead === remade.public;
  await L.sync();
  L.at(L.T0 + 2 * G2_DAY);
  granted(L.s.keyAt, remade.public, L.T0 + 2 * G2_DAY);
  await L.sync();
  ok.notPostedAgain = L.grantPosts().length === 1;
  fs.writeFileSync(L.s.keyAt, oldKey);
  L.at(L.T0 + 3 * G2_DAY);
  const back = granted(L.s.keyAt, lead0, L.T0 + 3 * G2_DAY);
  await L.sync();
  ok.restoredPosted = L.grantPosts().length === 2 && !!L.row() && L.row().until === back.until && L.kept().refusedLead === "";
  await L.s.runner.stop();
  check(Object.values(ok).every((v) => v === true),
    "g2s10 a grant the relay refuses as another lead's (the key made again) is posted once, said truly and held until the held grant names another key: " + g2Line(ok));
};

/* E2 (2): the Licence cover says what is so after a key made again, in English and in Polish: the licence was issued before the signing
   changed, and signing in again renews it. The sentence is read from the table; the old claim that the relay comes to the new key, and
   the key's backup copy, stay gone. */
LEGS.g2s11 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const bad = [];
  const KEY_CHANGED = "This Studio's licence was issued before its signing changed. Sign in again to renew it.";
  const escHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api: {}, uiLang: lang });
    const P = home.page, T = home.sandbox.STUDIO_T;
    if (T.table().plain.indexOf(KEY_CHANGED) < 0) bad.push("the table lacks the sentence");
    const said = T.T(KEY_CHANGED);
    if (lang === "pl" && said === KEY_CHANGED) bad.push("pl says the English");
    P.S.lic = { licence: { status: "active" }, grant: null, by: "email", keyChanged: true, hasKey: true, relayTeams: [] };
    const html = String(P.licenceCoverHtml());
    if (html.indexOf(escHtml(said)) < 0) bad.push(lang + " lacks " + said);
    if (/bring the licence and the relay|licencja i przekaźnik przejdą/.test(html)) bad.push(lang + " still says the relay comes to the new key");
    if (/backup copy|kopię zapasową/.test(html)) bad.push(lang + " still names the key's backup copy");
  }
  check(bad.length === 0, "g2s11 after a key made again the Licence cover says the licence was issued before the signing changed and to sign in again, in English and in Polish: "
    + (bad.length ? JSON.stringify(bad) : "every part holds"));
};

/* ---- the team after the sweep (the ruling, option (b)) ------------------------------------------------ */

const RR_ED1 = "{\"kind\":\"etiuda-sealed\",\"note\":\"Harbour lamps, edition one, a sealed text\"}\n";
const RR_ED2 = "{\"kind\":\"etiuda-sealed\",\"note\":\"Harbour lamps, edition two, after the renewal\"}\n";
const RR_NOTE = "{\"inUse\":\"harbour-lamps one\"}\n", RR_AFTER = "{\"inUse\":\"harbour-lamps two, after the renewal\"}\n";
const RR_CREATE = /^POST https:\/\/etiuda\.dev\/relay\/v1\/teams\n/, RR_GRANT = /^POST https:\/\/etiuda\.dev\/relay\/v1\/t\/[0-9a-f]{32}\/grant\n/;
/* A team on the lab's relay with two desks of its roster, each the pinned channel as a desk runs it, every clock moved together by
   `at`: it works, then is swept (a paid grant ends at day 30 and its copy goes at day 120; with `o.trial`, a trial's ends at day 14
   and goes at day 44); with `o.off` the lead takes the second desk off with a new key while the team is gone; with `o.ended` a later
   grant that has itself ended is kept beside the key; with `o.renew` a grant that covers the day is kept there, as the quiet check or
   a purchase keeps it, and the next syncs run. Nothing is done for either desk at any step. What the legs read is returned, every
   runner and channel stopped. */
async function rrScene(name, o) {
  const x = o || {};
  const world = await relayWorld(), T0 = Date.now(), lab = labDir("relay-" + name), said = [];
  world.R.clock.now = T0;
  const D = deskKeys(), E = deskKeys();
  const s = await studioLead(world, lab, { roster: [D, E], wraps: true, say: (l) => said.push(l),
    grantOpts: x.trial ? { fields: { paid: false, until: T0 + 14 * G2_DAY } } : undefined });
  s.setClock(T0);
  const at = (ms) => { world.R.clock.now = ms; s.setClock(ms); };
  const clock = () => world.R.clock.now;
  const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
  const kept = () => K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
  /* What the runner keeps of the relay's word on the team, apart from the head's own times. */
  const record = () => { const k = kept(); return JSON.stringify(k && [k.created, k.granted, k.lapse, k.lead, k.refusedLead, k.remade, k.enrolled]); };
  const keys = new Map([[1, s.teamKey]]);
  const dk = deskOf(world, lab, s, "kept", D, new Map([[1, s.teamKey]]), { clock });
  const de = deskOf(world, lab, s, "off", E, new Map([[1, s.teamKey]]), { clock });
  const out = { world, s, D, E, said, dk, de, kept, keys };
  /* The lead's files the relay holds, by path: each live blob of the lead's key opened under the team key of its epoch. */
  out.leadPaths = () => {
    const st = world.store(s.rt), paths = [];
    if (!st) return paths;
    for (const [k, v] of st.dump()) {
      if (!k.startsWith("blob:")) continue;
      const m = JSON.parse(v);
      if (m.writer !== s.lead.keyId || m.del) continue;
      const ct = world.R.bucket.objects.get(m.obj), key = keys.get(m.epoch);
      const r = ct && key ? world.B.openBlob({ blob: { id: m.id, epoch: m.epoch, supersedes: m.supersedes, writerKeyId: m.writer, counter: m.counter,
        nonce: m.nonce, signature: m.sig, ciphertext: ct }, relayTeamId: s.rt, epoch: m.epoch, teamKey: key,
        trust: { lead: { keyId: s.lead.keyId, public: s.lead.public }, desks: [] }, counters: {} }) : null;
      if (r && r.ok) paths.push(r.path);
    }
    return paths.sort();
  };
  out.creates = () => s.t.sent.filter((l) => RR_CREATE.test(l)).length;
  out.grantPosts = () => s.t.sent.filter((l) => RR_GRANT.test(l)).length;
  out.empty = () => !world.store(s.rt) || world.store(s.rt).dump().length === 0;
  /* A swept store keeps the lead's public key alone (engine 11bb4766, "a swept store is the mark alone"), and from the relay that dates its
     mark, the instant it dates from (sweptAt), read past here. */
  out.sweptStore = () => {
    const st = world.store(s.rt), rows = st ? st.dump().filter((r) => r[0] !== "sweptAt") : [];
    let sweptPub = null;
    try { sweptPub = rows.length === 1 ? JSON.parse(rows[0][1]) : null; } catch { sweptPub = null; }
    return rows.length === 1 && rows[0][0] === "swept" && sweptPub === s.lead.public;
  };
  out.dev = (k) => !!world.store(s.rt) && world.store(s.rt).get("dev:" + k.keyId) !== undefined;
  try {
    put(s.mirror, "harbour-lamps.ec", RR_ED1);
    await sync();
    dk.ch.start(); de.ch.start();
    await settle(dk.ch, de.ch);
    put(dk.mirror, "desks/" + D.keyId + "/in-use.ec", RR_NOTE);
    await settle(dk.ch);
    await sync();
    out.working = read(dk.mirror, "harbour-lamps.ec") === RR_ED1 && read(de.mirror, "harbour-lamps.ec") === RR_ED1
      && read(s.mirror, "desks/" + D.keyId + "/in-use.ec") === RR_NOTE && out.creates() === 1;
    out.before = g2Files([s.ud, dk.mirror, de.mirror]);
    const sweptAt = x.trial ? T0 + 45 * G2_DAY : T0 + 121 * G2_DAY;
    at(sweptAt);
    await sync(); await settle(dk.ch, de.ch); await sync();
    out.swept = out.sweptStore();
    out.goneAt = [dk.ch.lapse(), de.ch.lapse()].map((l) => (l ? l.step : "none")).join(",");
    if (x.off) {
      const h = await heldTeam(s.mirror, { key: s.keyAt });
      const next = await newEpoch(h.team, { key: s.keyAt, remove: E.keyId, secret: labSecret(s.keyAt) });
      K.keepTeamKey(s.teamsFile, s.vault, s.teamId, 2, next.teamKey);
      keys.set(2, next.teamKey);
      await writeTeam(s.mirror, next.team, { key: s.keyAt, passphrase: labSecret(s.keyAt) });
    }
    at(sweptAt + G2_DAY);
    if (x.ended) out.endedGrant = granted(s.keyAt, s.lead.public, sweptAt - 40 * G2_DAY);
    if (x.squat) {
      if (x.oldRelay) {
        /* The relay without the tombstone (as the live Worker still runs, before pin 9a817191): the sweep leaves the store empty. */
        const st = world.store(s.rt);
        if (st) { st.del("swept"); st.del("sweptAt"); }
      }
      /* Another key, with a grant of its own, makes the swept id first. */
      const Q = keyPair(true);
      out.squatter = Q;
      out.squatMade = await world.admin("POST", "/relay/v1/teams", grantKit.createBody(s.rt, { keyId: Q.keyId, pub: Q.pub }, clock(),
        (bytes) => crypto.sign(null, bytes, Q.privateKey).toString("hex"), { now: clock() }));
    }
    out.keptBefore = record();
    await sync(); await settle(dk.ch, de.ch); await sync();
    out.keptAfter = record();
    out.stillSwept = out.sweptStore() && out.creates() === 1;
    if (x.renew) {
      const renewAt = sweptAt + 2 * G2_DAY;
      at(renewAt);
      out.grant2 = granted(s.keyAt, s.lead.public, renewAt);
      if (x.unavailable) {
        /* The relay answers the create with its own outage (a prefix it does not serve), once, and makes nothing. */
        out.unavailable = 0;
        s.t.answer = async (method, url) => {
          if (method !== "POST" || !/\/relay\/v1\/teams$/.test(String(url)) || out.unavailable) return null;
          out.unavailable = 503;
          return { status: 503, bytes: Buffer.from(JSON.stringify({ error: "unavailable", said: "The relay is not answering here." })), header: () => null };
        };
      }
      if (x.dropCreate) {
        /* The create reaches the relay, which makes the space, and its answer is lost on the way back. */
        out.dropped = 0;
        s.t.answer = async (method, url, headers, body) => {
          if (method !== "POST" || !/\/relay\/v1\/teams$/.test(String(url)) || out.dropped) return null;
          out.dropped = (await world.relayFetch(url, { method, headers, body })).status;
          return { status: 0, bytes: Buffer.alloc(0), header: () => null };
        };
      }
      if (x.sweptOther) {
        /* The pin's lab relay has no swept-other-lead. The stand-in answers the create as the next deploy does, and keeps
           answering, so a later sync cannot make the space by a plain create. */
        s.t.answer = async (method, url) => {
          if (method !== "POST" || !/\/relay\/v1\/teams$/.test(String(url))) return null;
          return refusalStood(SWEPT_OTHER_JSON);
        };
      }
      await sync();
      out.firstPosts = { grants: out.grantPosts(), creates: out.creates() };
      await settle(dk.ch, de.ch); await sync(); await settle(dk.ch, de.ch);
      put(s.mirror, "harbour-lamps.ec", RR_ED2);
      await sync(); await settle(dk.ch, de.ch);
      put(dk.mirror, "desks/" + D.keyId + "/after.ec", RR_AFTER);
      await settle(dk.ch); await sync();
    }
    if (typeof x.then === "function") await x.then({ out, s, world, at, clock, sync: async (o2) => { await s.runner.sync(o2); await s.runner.idle(); },
      settle: () => settle(dk.ch, de.ch) });
    out.after = new Set(g2Files([s.ud, dk.mirror, de.mirror]));
    out.online = { kept: dk.ch.online(), off: de.ch.online() };
  } finally {
    await s.runner.stop(); await dk.ch.stop(); await de.ch.stop();
  }
  return out;
}
const rrEpoch = (dir) => { try { return JSON.parse(read(dir, "etiuda-team.json")).epoch; } catch { return null; } };
const rrStep = (ch) => { const l = ch.lapse(); return l ? l.step : "none"; };
/* The relay holds the team again under the same id and lead key, with the renewed grant's end; the lead's team file and edition are
   back there; the roster as it stands is enrolled. */
function rrBack(r) {
  const row = r.world.store(r.s.rt) ? r.world.store(r.s.rt).get("team") : null, paths = r.leadPaths(), k = r.kept();
  return { remade: !!row && row.rt === r.s.rt && row.lead.keyId === r.s.lead.keyId && row.until === r.grant2.until && r.creates() === 2,
    filesBack: paths.indexOf("etiuda-team.json") >= 0 && paths.indexOf("harbour-lamps.ec") >= 0, rosterPosted: r.dev(r.D),
    keptWorking: !!k && !!k.lapse && k.lapse.state === "working" && k.lapse.until === r.grant2.until && k.remade === false, paths: JSON.stringify(paths) };
}

/* A paid team swept, its lead holding no grant that covers the day (only a later one that has itself ended): no sync makes anything
   again. Nothing is posted (no create, no grant), the relay holds nothing, the runner's record of the team is as it was, the lapse
   it keeps still stands at gone, and both desks are still told gone. */
LEGS.g2s12 = async () => {
  const r = await rrScene("g2s12", { ended: true });
  const k = r.kept(), step = Relay.lapseStep(k && k.lapse, r.world.R.clock.now);
  const ok = { working: r.working === true, swept: r.swept === true, desksGone: r.goneAt === "gone,gone", nothingMade: r.stillSwept === true,
    nothingPosted: r.grantPosts() === 0, recordAsItWas: r.keptBefore === r.keptAfter, stillGone: !!step && step.step === "gone",
    desksStillGone: rrStep(r.dk.ch) === "gone" && rrStep(r.de.ch) === "gone" };
  check(Object.values(ok).every((v) => v === true), "g2s12 a swept team with no grant covering the day stays swept, and a sync makes nothing again: " + g2Line(ok)
    + "; creates " + r.creates() + ", grant posts " + r.grantPosts());
};

/* The grant renewed after the sweep: the next sync posts it, the relay answers that it holds no such team, and Studio makes the space
   again under the same relay team id and lead key, puts the mirror's root back (the team file and the latest edition among it) and
   enrols the roster as it stands. */
LEGS.g2s13 = async () => {
  const r = await rrScene("g2s13", { off: true, renew: true });
  const b = rrBack(r);
  const ok = { working: r.working === true, swept: r.swept === true, notBeforeRenewal: r.stillSwept === true, remade: b.remade,
    filesBack: b.filesBack, rosterPosted: b.rosterPosted, keptWorking: b.keptWorking };
  check(Object.values(ok).every((v) => v === true), "g2s13 a paid team renewed after its sweep is made again at the next sync under the same id, with its team file,"
    + " its latest edition and its roster: " + g2Line(ok) + "; the lead's files at the relay " + b.paths + ", said " + JSON.stringify(r.said.slice(-2)));
};

/* A desk on the roster, its key and team file kept through the sweep, reaches the team again by itself, nothing done for it: it reads
   the new key's team file and the edition published after the renewal, it is told the team works, and what it writes reaches Studio. */
LEGS.g2s14 = async () => {
  const r = await rrScene("g2s14", { off: true, renew: true });
  const ok = { desksGone: r.goneAt === "gone,gone", newEdition: read(r.dk.mirror, "harbour-lamps.ec") === RR_ED2, newKeysFile: rrEpoch(r.dk.mirror) === 2,
    toldWorking: r.dk.ch.lapse() === null, online: !!r.online && r.online.kept === true, itsFileReaches: read(r.s.mirror, "desks/" + r.D.keyId + "/after.ec") === RR_AFTER };
  check(Object.values(ok).every((v) => v === true), "g2s14 a desk still on the roster reaches the team again by itself after the renewal: " + g2Line(ok)
    + "; its place in the relay's sequence " + r.dk.prog.state().seq);
};

/* A desk the lead took off while the team was gone is not admitted after the renewal: the relay does not enrol it, it opens no session,
   and it reads nothing published since; it is still told the team's copy is gone. */
LEGS.g2s15 = async () => {
  const r = await rrScene("g2s15", { off: true, renew: true });
  const ok = { keptBack: r.dev(r.D), notEnrolled: !r.dev(r.E), noSession: !!r.online && r.online.off === false, oldEdition: read(r.de.mirror, "harbour-lamps.ec") === RR_ED1,
    oldTeamFile: rrEpoch(r.de.mirror) === 1, stillGone: rrStep(r.de.ch) === "gone" };
  check(Object.values(ok).every((v) => v === true), "g2s15 a desk taken off while the team was lapsed is not admitted after the renewal: " + g2Line(ok));
};

/* A trial's team swept 30 days after the trial ended, then bought: the same as a paid team renewed, at the next sync. */
LEGS.g2s16 = async () => {
  const r = await rrScene("g2s16", { trial: true, renew: true });
  const b = rrBack(r);
  const ok = { working: r.working === true, swept: r.swept === true, notBeforePurchase: r.stillSwept === true, remade: b.remade,
    filesBack: b.filesBack, rosterPosted: b.rosterPosted && r.dev(r.E), keptWorking: b.keptWorking,
    desksBack: read(r.dk.mirror, "harbour-lamps.ec") === RR_ED2 && read(r.de.mirror, "harbour-lamps.ec") === RR_ED2 && r.dk.ch.lapse() === null && r.de.ch.lapse() === null };
  check(Object.values(ok).every((v) => v === true), "g2s16 a trial's team swept and then bought is made again at the next sync, and both desks come back: "
    + g2Line(ok) + "; the lead's files at the relay " + b.paths);
};

/* Nothing is deleted on a desk or in Studio across the whole cycle, working, swept, a desk taken off, renewed: every file under
   Studio's user data folder (the mirror, its record, the teams file, the key and the grant among them) and under each desk's mirror
   is still there, and both team keys are kept. A copy short of one file reads as changed, so the comparison reads. */
LEGS.g2s17 = async () => {
  const r = await rrScene("g2s17", { off: true, renew: true });
  const missing = r.before.filter((f) => !r.after.has(f));
  const held = K.teamKeysOf(r.s.teamsFile, r.s.vault)[r.s.teamId] || {};
  const short = new Set(r.before.slice(1)), control = r.before.some((f) => !short.has(f));
  const ok = { files: r.before.length >= 6 && missing.length === 0, keys: !!held[1] && !!held[2], control };
  check(Object.values(ok).every((v) => v === true), "g2s17 nothing on the desks or in Studio is deleted at any step of a sweep and a renewal: " + g2Line(ok)
    + "; files " + r.before.length + (missing.length ? ", missing " + JSON.stringify(missing.slice(0, 4)) : ""));
};

/* The page says what a renewal does after the deletion, in the copywriter's words, in English and in Polish; and the steps before it
   say where a licence is renewed as she corrected it. */
LEGS.g2s18 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const want = {
    en: { gone: "Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves. To renew: Menu, then Settings, then Account.",
      renew: "A licence is bought or renewed by the person who orders for the organisation: from the Menu, under Settings, then Account." },
    pl: { gone: "Po odnowieniu licencji zespół wróci sam: przy następnej synchronizacji Studio ponownie umieści go na serwerach Etiudy z najnowszą wersją, a członkowie z listy zespołu dołączą sami. Licencję można odnowić z menu, w Ustawieniach, w części Konto.",
      renew: "Licencję kupuje lub przedłuża osoba, która składa zamówienia w organizacji: z menu, w Ustawieniach, w części Konto." } };
  const bad = [];
  for (const lang of ["en", "pl"]) {
    const P = loadPage({ api: {}, uiLang: lang }).page;
    const row = (step) => ({ team: "t-0011223344556677", names: [], step, until: "2026-11-02", readOnly: step === "lapsed" || step === "gone" ? null : "2026-12-02", swept: "2027-01-31" });
    const gone = P.lapseSaid ? P.lapseSaid(row("gone")) : "";
    if (!gone.endsWith(" " + want[lang].gone)) bad.push(lang + " gone: " + gone);
    for (const step of ["grace", "read-only"]) {
      const line = P.lapseSaid ? P.lapseSaid(row(step)) : "";
      if (!line.endsWith(" " + want[lang].renew)) bad.push(lang + " " + step + ": " + line);
    }
  }
  check(bad.length === 0, "g2s18 the page says after the deletion that a renewal brings the team back, and where a licence is renewed, in English and in Polish: "
    + (bad.length ? JSON.stringify(bad) : "every part holds"));
};

/* The test architect's H1 on the build: the create that makes the space again reaches the relay, and its answer is lost. The next sync
   finishes what the create began: the roster is enrolled and the kept desk reads the team again (was also: an invitation made while
   the team was gone is registered; no invitation is made now). */
LEGS.g2s19 = async () => {
  const r = await rrScene("g2s19", { renew: true, dropCreate: true });
  const row = r.world.store(r.s.rt) ? r.world.store(r.s.rt).get("team") : null;
  const ok = { answerLost: r.dropped === 200, remade: !!row && row.lead.keyId === r.s.lead.keyId, rosterPosted: r.dev(r.D) && r.dev(r.E),
    deskBack: read(r.dk.mirror, "harbour-lamps.ec") === RR_ED2 && r.dk.ch.lapse() === null };
  check(Object.values(ok).every((v) => v === true), "g2s19 a create whose answer is lost after the relay made the space is finished at the next sync: " + g2Line(ok));
};

/* Another key's create on a swept id is refused swept-other-lead (the id kept for its own lead); the lead's own team is
   not marked taken, and comes back at its next sync under the same id with its latest edition, its team file and its roster. */
LEGS.g2s20 = async () => {
  const r = await rrScene("g2s20", { renew: true, squat: true });
  const b = rrBack(r), k = r.kept();
  const ok = { refusedOther: !!r.squatMade && r.squatMade.status === 403 && !!r.squatMade.json && r.squatMade.json.error === "swept-other-lead",
    notTaken: !!k && k.taken === false && !r.said.some((l) => l.indexOf(Relay.TAKEN_SAID) >= 0),
    remade: b.remade === true, filesBack: b.filesBack === true, rosterPosted: b.rosterPosted === true, keptWorking: b.keptWorking === true,
    deskBack: read(r.dk.mirror, "harbour-lamps.ec") === RR_ED2 && r.dk.ch.lapse() === null };
  check(Object.values(ok).every((v) => v === true), "g2s20 another key's create on a swept id is refused swept-other-lead, the lead is not taken, and the team comes back: " + g2Line(ok)
    + "; squat status " + (r.squatMade && r.squatMade.status) + " " + (r.squatMade && r.squatMade.json && r.squatMade.json.error));
};

/* The test architect's H4: the relay's own outage answering the remake (503 unavailable) is no taken place. The team is not marked
   taken, nothing is said of a place taken, and the next sync makes the space again and brings the kept desk back. */
LEGS.g2s23 = async () => {
  const r = await rrScene("g2s23", { renew: true, unavailable: true });
  const row = r.world.store(r.s.rt) ? r.world.store(r.s.rt).get("team") : null, k = r.kept();
  const ok = { outage: r.unavailable === 503, notTaken: !!k && k.taken === false, notSaid: !r.said.some((l) => l.indexOf(Relay.TAKEN_SAID) >= 0),
    remade: !!row && row.lead.keyId === r.s.lead.keyId, deskBack: read(r.dk.mirror, "harbour-lamps.ec") === RR_ED2 && r.dk.ch.lapse() === null };
  check(Object.values(ok).every((v) => v === true), "g2s23 a remake answered 503 unavailable is not taken, and the team comes back at the next sync: " + g2Line(ok));
};

/* A team marked taken is asked again: not at a plain sync, but at one Check now asks for (still taken: one create
   more, nothing else), and once the place is free again (the other key's copy gone), asked again, the space is made
   and the team is no longer taken. */
LEGS.g2s24 = async () => {
  const world = await relayWorld(), lab = labDir("relay-g2s24"), said = [];
  world.R.clock.now = Date.now();
  const D = deskKeys();
  const s = await studioLead(world, lab, { roster: [D], wraps: true, say: (l) => said.push(l) });
  const Q = keyPair(true), now = world.R.clock.now;
  const squat = await world.admin("POST", "/relay/v1/teams", grantKit.createBody(s.rt, { keyId: Q.keyId, pub: Q.pub }, now,
    (bytes) => crypto.sign(null, bytes, Q.privateKey).toString("hex"), { now }));
  const creates = () => s.t.sent.filter((l) => RR_CREATE.test(l)).length;
  put(s.mirror, "harbour-lamps.ec", RR_ED1);
  const dk = deskOf(world, lab, s, "kept", D, new Map([[1, s.teamKey]]), { clock: () => world.R.clock.now });

  const seen = {};
  try {
    await s.runner.sync(); await s.runner.idle();
    const k0 = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
    seen.marked = squat.status === 200 && !!k0 && k0.taken === true;
    const c0 = creates();
    await s.runner.sync(); await s.runner.idle();
    const c1 = creates();
    seen.plainQuiet = c1 === c0;
    await s.runner.sync({ askTaken: true }); await s.runner.idle();
    const c2 = creates();
    const k2 = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
    seen.askedAgain = c2 === c1 + 1 && !!k2 && k2.taken === true;
    /* The other key's copy gone from the relay, as its own sweep leaves it. */
    const st = world.store(s.rt);
    for (const [k] of st.dump()) st.del(k);
    await s.runner.sync({ askTaken: true }); await s.runner.idle();
    dk.ch.start();
    await settle(dk.ch);
    await s.runner.sync(); await s.runner.idle();
    await settle(dk.ch);
    const k3 = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
    const row = world.store(s.rt) ? world.store(s.rt).get("team") : null;
    seen.back = !!k3 && k3.taken === false && !!row && row.lead.keyId === s.lead.keyId;
  } finally {
    await s.runner.stop(); await dk.ch.stop();
  }
  const ok = { marked: seen.marked === true, plainQuiet: seen.plainQuiet === true, askedAgain: seen.askedAgain === true, back: seen.back === true,
    deskBack: read(dk.mirror, "harbour-lamps.ec") === RR_ED1 && dk.ch.lapse() === null };
  check(Object.values(ok).every((v) => v === true), "g2s24 a team marked taken is asked again at Check now, and comes back once its place is free: " + g2Line(ok));
};

/* The next deploy's two refusals, as relay/team.cjs answers them (status 403, JSON {error, said}). The pin's lab relay has neither. */
const { en: REVOKED_EN, pl: REVOKED_PL } = tableSaid("The team's licence is being renewed. This normally takes minutes, at most an hour. Until then nothing new reaches the team, and Studio cannot publish.");
const { en: REVOKED_FETCH_EN, pl: REVOKED_FETCH_PL } = tableSaid("The team's licence is being renewed. This normally takes minutes, at most an hour. Until then nothing new reaches the team, and Studio cannot publish.");
const { en: REVOKED_NONE_EN, pl: REVOKED_NONE_PL } = tableSaid("The team's licence could not be renewed yet. Studio retries each time it opens. Until then nothing new reaches the team, and Studio cannot publish.");
const revokedEnc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
async function revokedCover(step, en, pl) {
  const { loadPage } = await import("./page-stand-in.mjs");
  const bad = [];
  const want = { en: en, pl: pl };
  for (const lang of ["en", "pl"]) {
    const P = loadPage({ api: {}, uiLang: lang }).page;
    const x = { team: "t-0011223344556677", names: ["Lantern Quay"], step: step, until: null, readOnly: null, swept: null };
    const text = P.lapseSaid ? P.lapseSaid(x) : "";
    if (text !== want[lang]) bad.push(lang + " lapse");
    P.S.lic = { licence: { status: "active" }, grant: null, by: "email", hasKey: true, relayTeams: [x] };
    if (String(P.licenceCoverHtml()).indexOf(revokedEnc(want[lang])) < 0) bad.push(lang + " cover");
  }
  return bad;
}
const REVOKED_JSON = "{\"error\":\"revoked\",\"said\":\"That grant was signed by a revoked key, so the relay did not take it.\"}";
const SWEPT_OTHER_JSON = "{\"error\":\"swept-other-lead\",\"said\":\"This team id is kept for its own team leader, so a create under another key is not taken.\"}";
function refusalStood(json) {
  return { status: 403, bytes: Buffer.from(json), header: (n) => {
    const h = String(n || "").toLowerCase();
    if (h === "content-type") return "application/json";
    if (h === "cache-control") return "no-store";
    return null;
  } };
}
/* A second service key, signed by the lab's root, so a grant of the same end can name another signer than the kit's one delegate. */
function secondGrantSigner(now) {
  const pair = crypto.generateKeyPairSync("ed25519");
  const pub = pair.publicKey.export({ type: "spki", format: "der" }).subarray(ED_SPKI.length).toString("hex");
  const pinCore = nodeRequire(path.join(ROOT, "engine", "pinned", "relay", "core.cjs"));
  const via = { kind: "etiuda-delegation", format: 1, key: { id: "test-delegate-2", pub: pub }, may: ["relay-grant"],
    from: now - 10 * grantKit.DAY, until: now + 100 * grantKit.DAY,
    sig: { alg: "ed25519", keyId: grantKit.ROOT.id, value: "" } };
  via.sig.value = crypto.sign(null, pinCore.delegationBytes(via), grantKit.ROOT.privateKey).toString("hex");
  return { id: "test-delegate-2", pub: pub, privateKey: pair.privateKey, via: via };
}
/* The lab relay told that `keys` are revoked, as the live relay is: a list signed by the lab's root, set as the Worker's REVOKED.
   Since the pin's relay core of 4cd12b27 a renewal that does not move the team on is taken under another
   key only where the key in force is on that list, so a leg whose replacement grant must be taken tells the lab relay first. */
function revokeOnLab(world, keys) {
  const pinCore = nodeRequire(path.join(ROOT, "engine", "pinned", "relay", "core.cjs"));
  const doc = { kind: "etiuda-revocations", format: 1, serial: 1, keys: keys.slice().sort(), sig: { alg: "ed25519", keyId: grantKit.ROOT.id, value: "" } };
  doc.sig.value = crypto.sign(null, pinCore.revocationBytes(doc), grantKit.ROOT.privateKey).toString("hex");
  world.R.env.REVOKED = JSON.stringify(doc);
}
function grantPubsOf(t) {
  const out = [];
  for (const line of t.sent) {
    if (!RR_GRANT.test(line)) continue;
    const at = line.lastIndexOf("\n{");
    if (at < 0) continue;
    try {
      const body = JSON.parse(line.slice(at + 1));
      const pub = body && body.grant && body.grant.via && body.grant.via.key ? body.grant.via.key.pub : "";
      out.push(String(pub || ""));
    } catch { out.push(""); }
  }
  return out;
}

/* A remake the relay refuses as swept-other-lead: another key's swept id, said once in the taken-place words, and not posted again. */
LEGS.g2s25 = async () => {
  const r = await rrScene("g2s25", { renew: true, sweptOther: true });
  const k = r.kept();
  const line = "team " + r.s.teamId + ": " + Relay.TAKEN_SAID;
  const ok = { kept: !!k && k.taken === true, saidOnce: r.said.filter((l) => l === line).length === 1,
    notEngine: !r.said.some((l) => l.indexOf("kept for its own team leader") >= 0),
    notReposted: !!r.firstPosts && r.grantPosts() === r.firstPosts.grants && r.creates() === r.firstPosts.creates };
  check(Object.values(ok).every((v) => v === true), "g2s25 a remake answered swept-other-lead is said once as taken, and not posted again: " + g2Line(ok)
    + "; said " + JSON.stringify(r.said.filter((l) => l.indexOf(r.s.teamId) >= 0).slice(-4)));
};

/* A hello the relay refuses as revoked. The grant held is the revoked key's, so Studio fetches at once; the grant that comes back
   ends no later, which owesGrant does not post, and the revoked path posts it anyway. The sentence is said while that stands and
   gone once the relay has accepted the new grant. The stand-in answers revoked until that grant is posted, and the lab relay is told
   the kit's delegate is revoked, as the live one is, so it takes the grant from another key (relay core 4cd12b27). */
LEGS.g2s26 = async () => {
  const Client = await import("../src/licence-client.mjs");
  const Lic = await import("../src/licence.mjs");
  const world = await relayWorld(), lab = labDir("relay-g2s26"), said = [], during = { calls: 0, postedEarly: -1, owed: null, kept: "", flag: false, sentence: false };
  const signer = secondGrantSigner(Date.now());
  const licRoot = crypto.generateKeyPairSync("ed25519");
  const trusted = licRoot.publicKey.export({ type: "spki", format: "der" }).subarray(ED_SPKI.length).toString("hex");
  const box = { t: null, ud: "", teamId: "", keyAt: "" };
  const fetchGrant = async () => {
    during.calls += 1;
    const row = K.relayTeams(K.teamsFile(box.ud)).find((w) => w.team === box.teamId);
    during.flag = !!(row && row.revoked);
    during.sentence = said.some((l) => l === "team " + box.teamId + ": " + REVOKED_EN);
    during.postedEarly = grantPubsOf(box.t).filter((p) => p === signer.pub).length;
    const held = JSON.parse(fs.readFileSync(path.join(box.ud, "relay-grant.json"), "utf8"));
    const lead = readKeyFile(box.keyAt).public;
    const fresh = grantKit.grantFor(lead, Date.now(), { via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
      fields: { until: held.until, issued: held.issued, paid: true } });
    during.owed = Relay.owesGrant(row, fresh);
    const open = unlockKey(readKeyFile(box.keyAt), labSecret(box.keyAt));
    const list = Lic.createTestRevocations({ keys: [grantKit.DELEGATE.pub], serial: 1 }, licRoot.privateKey, "test-licence-root");
    const answer = await Client.quietCheck(async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, grant: fresh, revoked: list })) }), open, Date.now());
    const got = await Client.take(answer, { lead: lead, dir: box.ud,
      grantFile: path.join(box.ud, "relay-grant.json"), trustedKey: trusted, roots: GRANT_ROOTS, now: Date.now() });
    during.kept = got.grant;
  };
  const s = await studioLead(world, lab, { say: (l) => said.push(l),
    grantOpts: { via: grantKit.delegationFor(Date.now()), signer: grantKit.DELEGATE, keyId: grantKit.DELEGATE.id },
    runner: { fetchGrant: fetchGrant, revokedKeys: () => {
      const kept = Lic.readRevocations(Lic.revokedFileFor(path.join(box.ud, "etiuda-studio-licence.json")), trusted);
      return kept ? kept.keys : [];
    } } });
  box.t = s.t; box.ud = s.ud; box.teamId = s.teamId; box.keyAt = s.keyAt;
  const at = Date.now();
  world.R.clock.now = at; s.setClock(at);
  const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
  let shell = null;
  const ok = { made: false, saidOnce: false, notEngine: false, owed: false, kept: false, notEarly: false, postedOnce: false,
    cleared: false, labTook: false, page: false, shell: false, shellGone: false, words: Relay.REVOKED_SAID === REVOKED_EN };
  const bad = [];
  try {
    await sync();
    ok.made = !!world.store(s.rt) && !!world.store(s.rt).get("team");
    revokeOnLab(world, [grantKit.DELEGATE.pub]);
    let passed = false, labTook = 0;
    s.t.answer = async (method, url, headers, body) => {
      if (String(url).indexOf("/relay/v1/") < 0) return null;
      if (passed) return null;
      let posted = "";
      try {
        const json = JSON.parse(Buffer.from(body || []).toString("utf8"));
        posted = json && json.grant && json.grant.via && json.grant.via.key ? String(json.grant.via.key.pub) : "";
      } catch { posted = ""; }
      if (method === "POST" && /\/grant$/.test(String(url)) && posted && posted !== grantKit.DELEGATE.pub) {
        const res = await world.relayFetch(url, { method: method, headers: headers, body: body });
        const bytes = Buffer.from(await res.arrayBuffer());
        labTook = res.status;
        if (res.status === 200) passed = true;
        return { status: res.status, bytes: bytes, header: (n) => res.headers.get(n) };
      }
      return refusalStood(REVOKED_JSON);
    };
    await sync();
    await sync();
    const line = "team " + s.teamId + ": " + REVOKED_EN;
    ok.saidOnce = said.filter((l) => l === line).length === 1;
    ok.notEngine = !said.some((l) => l.indexOf("signed by a revoked key") >= 0 || l.indexOf("The relay answered 403") >= 0);
    ok.owed = during.owed === false;
    ok.kept = during.kept === "kept";
    ok.notEarly = during.postedEarly === 0;
    ok.postedOnce = grantPubsOf(s.t).filter((p) => p === signer.pub).length === 1 && during.calls === 1;
    const row = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId);
    ok.cleared = !!row && row.revoked === false && row.grantKey === signer.pub;
    ok.labTook = labTook === 200;
    const { loadPage } = await import("./page-stand-in.mjs");
    const enc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    const want = { en: REVOKED_EN, pl: REVOKED_PL };
    for (const lang of ["en", "pl"]) {
      const P = loadPage({ api: {}, uiLang: lang }).page;
      const x = { team: s.teamId, names: ["Lantern Quay"], step: "revoked", until: null, readOnly: null, swept: null };
      const text = P.lapseSaid ? P.lapseSaid(x) : "";
      const away = P.lapseSaid ? P.lapseSaid(x, true) : "";
      if (text !== want[lang] || away !== want[lang]) bad.push(lang + " lapse");
      P.S.lic = { licence: { status: "active" }, grant: null, by: "email", hasKey: true, relayTeams: [x] };
      if (String(P.licenceCoverHtml()).indexOf(enc(want[lang])) < 0) bad.push(lang + " cover");
      const quiet = { team: s.teamId, names: [], step: "grace", until: "2026-11-02", readOnly: "2026-12-02", swept: "2027-01-31" };
      if (String(P.lapseSaid ? P.lapseSaid(quiet) : "").indexOf(want[lang]) >= 0) bad.push(lang + " still");
    }
    ok.page = bad.length === 0;
    await s.runner.stop();
    K.markRelay(s.teamsFile, s.teamId, { revoked: true });
    /* A hello the shell's own sync accepted would clear the mark (E2) before the cover is read. The relay does not answer. */
    s.t.down = true;
    shell = await loadStudioShell(s.ud, { relay: s.t, env: { STUDIO_SIGNING_KEY: s.keyAt, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB },
      thread: async (verb) => (verb === "listProjects" ? { projects: [] } : {}) });
    const lic = await shell.ask("studio:licence");
    ok.shell = !!lic && Array.isArray(lic.relayTeams) && lic.relayTeams.some((t) => t.team === s.teamId && t.step === "revoked");
    K.markRelay(s.teamsFile, s.teamId, { revoked: false });
    const gone = await shell.ask("studio:licence");
    ok.shellGone = !!gone && !(Array.isArray(gone.relayTeams) && gone.relayTeams.some((t) => t.step === "revoked"));
  } finally {
    try { await s.runner.stop(); } catch { /* already stopped */ }
    if (shell) { try { await shell.done(); } catch { /* the shell is already down */ } }
  }
  check(Object.values(ok).every((v) => v === true), "g2s26 a revoked answer fetches a same-end grant from another key, the relay accepts it, and the sentence is said and then gone: "
    + g2Line(ok) + (bad.length ? "; page " + JSON.stringify(bad) : "") + "; said " + JSON.stringify(said.slice(-4)));
};

/* One lead, one team, the kit's delegate signing the grant the create posts. `runner` is handed to the runner as a leg adds it
   (a fetch). The clock starts at one instant, and jump moves the lab and the runner together, past the channel's 25 minutes. */
async function revokedLead(name, runner) {
  const world = await relayWorld(), lab = labDir("relay-" + name), said = [];
  const s = await studioLead(world, lab, { say: (l) => said.push(l),
    grantOpts: { via: grantKit.delegationFor(Date.now()), signer: grantKit.DELEGATE, keyId: grantKit.DELEGATE.id },
    runner: runner || {} });
  let at = Date.now();
  world.R.clock.now = at; s.setClock(at);
  const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
  const jump = (ms) => { at += ms; world.R.clock.now = at; s.setClock(at); return at; };
  return { world, lab, said, s, sync, jump };
}
/* The grant on disk replaced by one of the same end from `signer`, and the row's grantKey cleared, as a team saved before that
   field was kept. The relay still holds the grant the create posted. */
function putSameEnd(s, signer, now) {
  const held = JSON.parse(fs.readFileSync(path.join(s.ud, "relay-grant.json"), "utf8"));
  const fresh = grantKit.grantFor(readKeyFile(s.keyAt).public, now, { via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
    fields: { until: held.until, issued: held.issued, paid: true } });
  fs.writeFileSync(path.join(s.ud, "relay-grant.json"), JSON.stringify(fresh, null, 1) + "\n");
  K.markRelay(s.teamsFile, s.teamId, { grantKey: "" });
  return fresh;
}
const helloRevoked = (method, url) => (method === "POST" && /\/hello$/.test(String(url)) ? refusalStood(REVOKED_JSON) : null);
const SHELL_ENV = (s) => ({ STUDIO_SIGNING_KEY: s.keyAt, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB });
const SHELL_THREAD = async (verb) => (verb === "listProjects" ? { projects: [] } : {});

/* E1. grantKey empty, the replacement already on disk, a revoked hello: that grant is posted and the row clears. The row's grantKey
   is Studio's record; the lab relay still holds the delegate's key in force, and is told it is revoked, as the live relay is. */
LEGS.g2s27 = async () => {
  const box = await revokedLead("g2s27");
  const signer = secondGrantSigner(Date.now());
  const ok = { posted: false, cleared: false };
  try {
    await box.sync();
    putSameEnd(box.s, signer, Date.now());
    revokeOnLab(box.world, [grantKit.DELEGATE.pub]);
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.posted = grantPubsOf(box.s.t).indexOf(signer.pub) >= 0;
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.cleared = !!row && row.revoked === false && row.grantKey === signer.pub;
  } finally { try { await box.s.runner.stop(); } catch { /* already stopped */ } }
  check(Object.values(ok).every((v) => v === true), "g2s27 an empty grantKey, the replacement already on disk, and a revoked hello: that grant is posted: "
    + g2Line(ok));
};

/* E2. A revoked mark clears when the next hello is accepted, though this Studio posted nothing. */
LEGS.g2s28 = async () => {
  const box = await revokedLead("g2s28");
  const ok = { hello: false, cleared: false };
  try {
    await box.sync();
    K.markRelay(box.s.teamsFile, box.s.teamId, { revoked: true });
    const from = box.s.t.log.length;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.hello = box.s.t.log.slice(from).some((l) => l === "POST hello" || (l.indexOf("POST ") === 0 && /\/hello$/.test(l)));
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.cleared = !!row && row.revoked === false;
  } finally { try { await box.s.runner.stop(); } catch { /* already stopped */ } }
  check(Object.values(ok).every((v) => v === true), "g2s28 a revoked mark clears when the next hello is accepted: " + g2Line(ok)
    + "; log " + JSON.stringify(box.s.t.log.slice(-6)));
};

/* E3. A revoked hello, then the grant post answered 403 for another reason: that second refusal is said, and the revoked body's
   own sentence is not. The replacement is already on disk, so the post is the one the revoked hello makes. */
LEGS.g2s29 = async () => {
  const box = await revokedLead("g2s29");
  const signer = secondGrantSigner(Date.now());
  const ok = { posted: false, said: false, notBody: false };
  try {
    await box.sync();
    putSameEnd(box.s, signer, Date.now());
    box.s.t.answer = (method, url) => {
      const u = String(url);
      if (method === "POST" && /\/hello$/.test(u)) return refusalStood(REVOKED_JSON);
      if (method === "POST" && /\/grant$/.test(u)) return refusalStood("{\"error\":\"quota\"}");
      return null;
    };
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.posted = grantPubsOf(box.s.t).indexOf(signer.pub) >= 0;
    ok.said = box.said.some((l) => l.indexOf("The server answered 403.") >= 0);
    ok.notBody = !box.said.some((l) => l.indexOf("signed by a revoked key") >= 0);
  } finally { try { await box.s.runner.stop(); } catch { /* already stopped */ } }
  check(Object.values(ok).every((v) => v === true), "g2s29 a revoked hello, then a grant post answered 403 for another reason, and the second is said: "
    + g2Line(ok) + "; said " + JSON.stringify(box.said.filter((l) => l.indexOf(box.s.teamId) >= 0).slice(-4)));
};

/* E4, state 1. While the fetch is in flight the refusal line and the cover say Studio is fetching, and the row is not yet the
   nothing-found state. */
LEGS.g2s30 = async () => {
  let release = () => {};
  const gate = new Promise((r) => { release = r; });
  let entered = false;
  const box = await revokedLead("g2s30", { fetchGrant: async () => { entered = true; await gate; } });
  const ok = { saw: false, fetching: false, notNone: false, row: false, cover: false, words: false };
  const cover = [];
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    const job = box.sync();
    ok.saw = await until(() => entered, 25000);
    const line = "team " + box.s.teamId + ": " + REVOKED_FETCH_EN;
    ok.fetching = box.said.indexOf(line) >= 0;
    ok.notNone = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) < 0;
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.row = !!row && row.revoked === true && row.revokedNone !== true;
    ok.words = Relay.REVOKED_SAID === REVOKED_FETCH_EN;
    release();
    await job;
    cover.push.apply(cover, await revokedCover("revoked", REVOKED_FETCH_EN, REVOKED_FETCH_PL));
    ok.cover = cover.length === 0;
  } finally {
    release();
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
  }
  check(Object.values(ok).every((v) => v === true), "g2s30 while the fetch is in flight the cover says Studio is fetching: "
    + g2Line(ok) + (cover.length ? "; cover " + JSON.stringify(cover) : "") + "; said " + JSON.stringify(box.said.slice(-3)));
};

/* E4, state 2. An hour of empty fetches says the licence was not found, on the refusal line and the cover,
   and the shell hands that step. */
LEGS.g2s31 = async () => {
  const box = await revokedLead("g2s31", { fetchGrant: async () => {} });
  const ok = { said: false, row: false, cover: false, shell: false, words: false };
  const cover = [];
  let shell = null;
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    box.jump(61 * 60 * 1000);
    await box.sync();
    ok.said = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) >= 0;
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.row = !!row && row.revoked === true && row.revokedNone === true;
    cover.push.apply(cover, await revokedCover("revoked-none", REVOKED_NONE_EN, REVOKED_NONE_PL));
    ok.cover = cover.length === 0;
    ok.words = Relay.REVOKED_NONE === REVOKED_NONE_EN;
    await box.s.runner.stop();
    box.s.t.down = true;
    shell = await loadStudioShell(box.s.ud, { relay: box.s.t, env: SHELL_ENV(box.s), thread: SHELL_THREAD });
    const lic = await shell.ask("studio:licence");
    ok.shell = !!lic && Array.isArray(lic.relayTeams) && lic.relayTeams.some((t) => t.team === box.s.teamId && t.step === "revoked-none");
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
    if (shell) { try { await shell.done(); } catch { /* the shell is already down */ } }
  }
  check(Object.values(ok).every((v) => v === true), "g2s31 an hour of empty fetches says the licence was not found, on the cover: "
    + g2Line(ok) + (cover.length ? "; cover " + JSON.stringify(cover) : "") + "; said " + JSON.stringify(box.said.slice(-3)));
};

/* E4. Check now moves the nothing-found sentence back to fetching while the check runs, and a check that finds nothing returns it. */
LEGS.g2s32 = async () => {
  const box = await revokedLead("g2s32");
  const seen = { during: null };
  const ok = { before: false, during: false, after: false };
  let shell = null;
  const fake = {
    request: async (method, url) => {
      const u = String(url);
      if (u.indexOf("/licence/") >= 0) {
        const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
        seen.during = !!(row && row.revokedNone === true);
        return { status: 503, bytes: Buffer.from("{}"), header: () => null };
      }
      throw new Error("the lab's relay does not answer");
    },
    connect: () => null,
  };
  try {
    await box.s.runner.stop();
    const lead = readKeyFile(box.s.keyAt).public;
    fs.writeFileSync(path.join(box.s.ud, "licence-service.json"), JSON.stringify({ by: "email", lead: lead, checked: 1, tried: 1 }, null, 1) + "\n");
    K.markRelay(box.s.teamsFile, box.s.teamId, { revoked: true, revokedNone: true });
    shell = await loadStudioShell(box.s.ud, { relay: fake, env: SHELL_ENV(box.s), thread: SHELL_THREAD });
    const before = await shell.ask("studio:licence");
    const beforeRow = before && Array.isArray(before.relayTeams) ? before.relayTeams.find((t) => t.team === box.s.teamId) : null;
    ok.before = !!beforeRow && beforeRow.step === "revoked-none";
    await shell.ask("studio:licence-check");
    ok.during = seen.during === false;
    const after = await shell.ask("studio:licence");
    const afterRow = after && Array.isArray(after.relayTeams) ? after.relayTeams.find((t) => t.team === box.s.teamId) : null;
    ok.after = !!afterRow && afterRow.step === "revoked-none";
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
    if (shell) { try { await shell.done(); } catch { /* the shell is already down */ } }
  }
  check(Object.values(ok).every((v) => v === true), "g2s32 Check now moves the nothing-found sentence back to fetching, and a check that finds nothing returns it: "
    + g2Line(ok) + "; during " + JSON.stringify(seen.during));
};

/* The test architect's hold 6 (moment 10 of the relay team's life): another key made the team's id before the lead's first create. That
   create's refusal takes the same path as a remake's: the team is marked taken, said once in the copywriter's first-create words, nothing
   is posted for it at the next sync, and the page says them, in English and in Polish. */
LEGS.g2s33 = async () => {
  const world = await relayWorld(), lab = labDir("relay-g2s33"), said = [];
  world.R.clock.now = Date.now();
  const s = await studioLead(world, lab, { say: (l) => said.push(l) });
  const Q = keyPair(true), now = world.R.clock.now;
  const squat = await world.admin("POST", "/relay/v1/teams", grantKit.createBody(s.rt, { keyId: Q.keyId, pub: Q.pub }, now,
    (bytes) => crypto.sign(null, bytes, Q.privateKey).toString("hex"), { now }));
  const creates = () => s.t.sent.filter((l) => RR_CREATE.test(l)).length;
  await s.runner.sync(); await s.runner.idle();
  const k = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null, first = creates();
  await s.runner.sync(); await s.runner.idle();
  await s.runner.stop();
  const row = world.store(s.rt) ? world.store(s.rt).get("team") : null;
  const { loadPage } = await import("./page-stand-in.mjs");
  const page = {};
  for (const lang of ["en", "pl"]) {
    const P = loadPage({ api: {}, uiLang: lang }).page;
    page[lang] = P.lapseSaid ? P.lapseSaid({ team: s.teamId, names: [], step: "taken", first: true, until: null, readOnly: null, swept: null }) : "";
  }
  const ok = { squatted: squat.status === 200, stillTheirs: !!row && row.lead.keyId === Q.keyId, kept: !!k && k.taken === true && k.takenFirst === true,
    said: said.some((l) => l === "team " + s.teamId + ": " + Relay.TAKEN_SAID_FIRST), notReposted: first === 1 && creates() === 1,
    pageWords: page.en === tableSaid("This team could not be set up.").en && page.pl === tableSaid("This team could not be set up.").pl };
  check(Object.values(ok).every((v) => v === true), "g2s33 a first create refused because another key holds the team's id is taken, said and left: " + g2Line(ok)
    + "; creates " + first + " then " + creates());
};

/* Stands for the relay without the tombstone (as the live Worker still runs, before pin 9a817191):
   after the sweep another key's create on the swept id succeeds, and the lead's renewal and probe meet it.
   The lead's renewal is refused; Studio says the place is taken in the copywriter's words, keeps that,
   and posts nothing for the team at the next sync. Goes when the live Worker moves. */
LEGS.g2s34 = async () => {
  const r = await rrScene("g2s34", { renew: true, squat: true, oldRelay: true });
  const row = r.world.store(r.s.rt) ? r.world.store(r.s.rt).get("team") : null, k = r.kept();
  const ok = { squatted: !!r.squatMade && r.squatMade.status === 200, stillTheirs: !!row && row.lead.keyId === r.squatter.keyId,
    kept: !!k && k.taken === true, said: r.said.some((l) => l === "team " + r.s.teamId + ": " + Relay.TAKEN_SAID),
    notReposted: !!r.firstPosts && r.grantPosts() === r.firstPosts.grants && r.creates() === r.firstPosts.creates };
  check(Object.values(ok).every((v) => v === true), "g2s34 a team whose swept id another key took is refused, said as taken, and not posted again: " + g2Line(ok)
    + "; grant posts " + (r.firstPosts && r.firstPosts.grants) + " then " + r.grantPosts() + ", creates " + (r.firstPosts && r.firstPosts.creates) + " then " + r.creates());
};

/* An empty first fetch says the fetching sentence and not REVOKED_NONE, and the row is not yet none-found. */
LEGS.g2s36 = async () => {
  const box = await revokedLead("g2s36", { fetchGrant: async () => {} });
  const ok = { saidFetching: false, notNone: false, row: false, cover: false };
  const cover = [];
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.saidFetching = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_FETCH_EN) >= 0;
    ok.notNone = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) < 0;
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.row = !!row && row.revoked === true && row.revokedNone !== true;
    cover.push.apply(cover, await revokedCover("revoked", REVOKED_FETCH_EN, REVOKED_FETCH_PL));
    ok.cover = cover.length === 0;
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
  }
  check(Object.values(ok).every((v) => v === true), "g2s36 an empty first fetch says the fetching sentence and not REVOKED_NONE: "
    + g2Line(ok) + (cover.length ? "; cover " + JSON.stringify(cover) : "") + "; said " + JSON.stringify(box.said.slice(-3)));
};

/* A second fetch comes within the hour and, when it finds a grant, posts it, clearing the revoked mark. */
LEGS.g2s37 = async () => {
  let calls = 0;
  const signer = secondGrantSigner(Date.now());
  let sRef = null;
  const fetchGrant = async () => {
    calls++;
    if (calls === 2 && sRef) {
      const held = JSON.parse(fs.readFileSync(path.join(sRef.ud, "relay-grant.json"), "utf8"));
      const fresh = grantKit.grantFor(readKeyFile(sRef.keyAt).public, Date.now(), {
        via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
        fields: { until: held.until, issued: held.issued, paid: true }
      });
      fs.writeFileSync(path.join(sRef.ud, "relay-grant.json"), JSON.stringify(fresh, null, 1) + "\n");
    }
  };
  const box = await revokedLead("g2s37", { fetchGrant });
  sRef = box.s;
  const ok = { firstFetch: false, secondFetch: false, posted: false, cleared: false, notNone: false };
  try {
    await box.sync();
    revokeOnLab(box.world, [grantKit.DELEGATE.pub]);
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.firstFetch = calls === 1;
    const rowDuring = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    const duringOk = !!rowDuring && rowDuring.revoked === true && rowDuring.revokedNone !== true;
    box.jump(10 * 60 * 1000);
    await box.sync();
    ok.secondFetch = calls === 2;
    ok.posted = grantPubsOf(box.s.t).indexOf(signer.pub) >= 0;
    const rowAfter = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.cleared = duringOk && !!rowAfter && rowAfter.revoked === false && rowAfter.grantKey === signer.pub;
    ok.notNone = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) < 0;
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
  }
  check(Object.values(ok).every((v) => v === true), "g2s37 a second fetch comes within the hour and, when it finds a grant, posts it: "
    + g2Line(ok) + "; calls " + calls + "; pubs " + JSON.stringify(grantPubsOf(box.s.t)));
};

/* An hour of empty fetches ends on REVOKED_NONE and marks the team revoked-none. */
LEGS.g2s38 = async () => {
  let calls = 0;
  const box = await revokedLead("g2s38", { fetchGrant: async () => { calls++; } });
  const ok = { firstFetch: false, firstNotNone: false, hourSaid: false, row: false, cover: false, retried: false };
  const cover = [];
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.firstFetch = calls === 1;
    const rowFirst = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.firstNotNone = !!rowFirst && rowFirst.revoked === true && rowFirst.revokedNone !== true
      && box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) < 0;
    box.jump(61 * 60 * 1000);
    await box.sync();
    ok.retried = calls >= 2;
    ok.hourSaid = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) >= 0;
    const rowHour = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.row = !!rowHour && rowHour.revoked === true && rowHour.revokedNone === true;
    cover.push.apply(cover, await revokedCover("revoked-none", REVOKED_NONE_EN, REVOKED_NONE_PL));
    ok.cover = cover.length === 0;
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
  }
  check(Object.values(ok).every((v) => v === true), "g2s38 an hour of empty fetches ends on REVOKED_NONE: "
    + g2Line(ok) + (cover.length ? "; cover " + JSON.stringify(cover) : "") + "; calls " + calls);
};

/* Check now on a revoked team, within the hour: its fetch finds nothing, so the lead is told so at once, not "nothing needs doing
   here" again (the test architect's E1 on revoked-retry; 8.2). */
LEGS.g2s39 = async () => {
  let calls = 0;
  const box = await revokedLead("g2s39", { fetchGrant: async () => { calls++; } });
  const ok = { fetching: false, checked: false, none: false, row: false };
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.fetching = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) < 0;
    const before = calls;
    box.jump(60 * 1000);
    await box.s.runner.sync({ askTaken: true }); await box.s.runner.idle();
    ok.checked = calls === before + 1;
    ok.none = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) >= 0;
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.row = !!row && row.revoked === true && row.revokedNone === true;
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
  }
  check(Object.values(ok).every((v) => v === true), "g2s39 Check now on a revoked team whose fetch finds nothing ends on REVOKED_NONE: "
    + g2Line(ok) + "; calls " + calls + "; said " + JSON.stringify(box.said.slice(-2)));
};

/* g2s40: after the hour, the automatic fetch slows to hourly, not every five minutes for good; Check now still fetches at once. */
LEGS.g2s40 = async () => {
  let calls = 0;
  const box = await revokedLead("g2s40", { fetchGrant: async () => { calls++; } });
  const ok = { firstFetch: false, hourFetch: false, slowed: false, checkNow: false };
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    ok.firstFetch = calls === 1;
    box.jump(61 * 60 * 1000);
    await box.sync();
    ok.hourFetch = calls === 2;
    box.jump(5 * 60 * 1000);
    await box.sync();
    ok.slowed = calls === 2;
    box.jump(60 * 1000);
    await box.s.runner.sync({ askTaken: true }); await box.s.runner.idle();
    ok.checkNow = calls === 3;
  } finally {
    try { await box.s.runner.stop(); } catch { /* already stopped */ }
  }
  check(Object.values(ok).every((v) => v === true), "g2s40 after the hour automatic fetch slows to hourly and Check now fetches at once: "
    + g2Line(ok) + "; calls " + calls);
};

/* g2s41: a Studio restarted after REVOKED_NONE shows REVOKED_NONE at once, not "fetching" for another hour. */
LEGS.g2s41 = async () => {
  let calls = 0;
  const box = await revokedLead("g2s41", { fetchGrant: async () => { calls++; } });
  const ok = { noneFirst: false, restartedNone: false, rowNone: false, notFetching: false };
  let runner2 = null;
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    box.jump(61 * 60 * 1000);
    await box.sync();
    ok.noneFirst = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) >= 0;
    await box.s.runner.stop();
    const said2 = [];
    runner2 = trackRunner({ roots: GRANT_ROOTS, teamsFile: box.s.teamsFile, vault: box.s.vault, keyFile: box.s.keyAt,
      secret: () => labSecret(box.s.keyAt), request: box.s.t.request, connect: box.s.t.connect, watch: false, pollMs: 1e9,
      clock: () => box.now, say: (l) => said2.push(l), fetchGrant: async () => { calls++; } });
    await runner2.sync(); await runner2.idle();
    ok.restartedNone = said2.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) >= 0;
    ok.notFetching = said2.indexOf("team " + box.s.teamId + ": " + REVOKED_FETCH_EN) < 0;
    const row = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.rowNone = !!row && row.revoked === true && row.revokedNone === true;
  } finally {
    try { await box.s.runner.stop(); } catch { }
    if (runner2) try { await runner2.stop(); } catch { }
  }
  check(Object.values(ok).every((v) => v === true), "g2s41 a Studio restarted after REVOKED_NONE shows REVOKED_NONE at once: "
    + g2Line(ok) + "; calls " + calls);
};

/* g2s42: a second revocation (a new avoided key) starts its own hour, not the first one's; remake clears tracking. */
LEGS.g2s42 = async () => {
  let calls = 0;
  const box = await revokedLead("g2s42", { fetchGrant: async () => { calls++; } });
  const ok = { firstHourEnd: false, recovered: false, secondRevokedFetching: false, secondRevokedNotNone: false, rowFetching: false };
  try {
    await box.sync();
    box.s.t.answer = helloRevoked;
    box.jump(26 * 60 * 1000);
    await box.sync();
    box.jump(61 * 60 * 1000);
    await box.sync();
    ok.firstHourEnd = box.said.indexOf("team " + box.s.teamId + ": " + REVOKED_NONE_EN) >= 0;
    /* Recovery: hello returns 200, acceptRevoked calls clearRevokedTracking */
    box.s.t.answer = null;
    box.jump(10 * 60 * 1000);
    await box.sync();
    const rowRecovered = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.recovered = !!rowRecovered && rowRecovered.revoked === false && rowRecovered.revokedNone === false;
    /* Second revocation starts its own hour */
    box.s.t.answer = (m, u) => {
      if (/\/hello$/.test(String(u)) || /\/since\//.test(String(u)))
        return { status: 403, bytes: Buffer.from(JSON.stringify({ error: "revoked" })) };
      return null;
    };
    box.jump(10 * 60 * 1000);
    box.s.chan().kick();
    await box.sync();
    const saidAfter = box.said.slice();
    ok.secondRevokedFetching = saidAfter.filter((l) => l.indexOf(REVOKED_FETCH_EN) >= 0).length >= 2;
    ok.secondRevokedNotNone = saidAfter.filter((l) => l.indexOf(REVOKED_NONE_EN) >= 0).length === 1;
    const rowSecond = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.rowFetching = !!rowSecond && rowSecond.revoked === true && rowSecond.revokedNone !== true;
  } finally {
    try { await box.s.runner.stop(); } catch { }
  }
  check(Object.values(ok).every((v) => v === true), "g2s42 a second revocation starts its own hour: "
    + g2Line(ok) + "; calls " + calls);
};

/* g2s43: after meetRevoked posts a replacement grant, the call that met revoked is made once more in the same sync. The lab relay is
   told the kit's delegate is revoked, as the live relay is, so it takes the replacement from another key (relay core 4cd12b27). */
LEGS.g2s43 = async () => {
  const signer = secondGrantSigner(Date.now());
  const box = await revokedLead("g2s43", {
    fetchGrant: async () => {
      const held = JSON.parse(fs.readFileSync(path.join(box.s.ud, "relay-grant.json"), "utf8"));
      const fresh = grantKit.grantFor(readKeyFile(box.s.keyAt).public, Date.now(), {
        via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
        fields: { until: held.until, issued: held.issued, paid: true }
      });
      fs.writeFileSync(path.join(box.s.ud, "relay-grant.json"), JSON.stringify(fresh, null, 1) + "\n");
    }
  });
  const ok = { retried: false, statusOk: false, grantPosted: false };
  try {
    await box.sync();
    revokeOnLab(box.world, [grantKit.DELEGATE.pub]);
    let firstCall = true;
    box.s.t.answer = (method, url) => {
      if (firstCall && method === "POST" && String(url).endsWith("/hello")) {
        firstCall = false;
        return { status: 403, bytes: Buffer.from(JSON.stringify({ error: "revoked" })), header: () => null };
      }
      return null;
    };
    const res = await box.s.runner.request("POST", Relay.RELAY_URL + "/t/" + box.s.rt + "/hello", { "content-type": "application/json" }, Buffer.from("{}"));
    ok.retried = firstCall === false;
    ok.grantPosted = grantPubsOf(box.s.t).indexOf(signer.pub) >= 0;
    ok.statusOk = res && res.status === 200;
  } finally {
    try { await box.s.runner.stop(); } catch { }
  }
  check(Object.values(ok).every((v) => v === true), "g2s43 call meeting revoked is retried once more in the same sync after grant replacement: "
    + g2Line(ok));
};

/* g2s44: a team is never made under a grant whose signer is on the kept revoked list; leads to fetch. */
LEGS.g2s44 = async () => {
  const world = await relayWorld(), lab = labDir("relay-g2s44");
  const ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const keyAt = path.join(ud, "signing-key.json");
  const lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  const signer = secondGrantSigner(Date.now());
  const revokedGrant = grantKit.grantFor(lead.public, Date.now(), {
    via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
    fields: { until: Date.now() + 30 * 86400000, paid: true }
  });
  fs.writeFileSync(path.join(ud, "relay-grant.json"), JSON.stringify(revokedGrant, null, 1) + "\n");
  const teamsFile = K.teamsFile(ud), vault = makeVault(), rt = Relay.relayId(), teamId = "t-" + hex(8);
  K.keepTeamKey(teamsFile, vault, teamId, 1, crypto.randomBytes(32));
  const mirror = K.keepRelay(teamsFile, teamId, rt, Relay.RELAY_URL);
  let fetchCalls = 0;
  const t = world.transport("lead");
  const said = [];
  const runner = trackRunner({ roots: GRANT_ROOTS, teamsFile, vault, keyFile: keyAt, secret: () => labSecret(keyAt),
    request: t.request, connect: t.connect, watch: false, pollMs: 1e9, clock: () => Date.now(),
    revokedKeys: () => [signer.pub], fetchGrant: async () => { fetchCalls++; },
    say: (l) => said.push(l) });
  const ok = { refused: false, noCreateSent: false, fetched: false, saidRevoked: false };
  try {
    await runner.sync(); await runner.idle();
    const posts = t.log.filter((l) => l.indexOf("POST /teams") >= 0 || l.indexOf("POST teams") >= 0);
    ok.noCreateSent = posts.length === 0;
    const row = K.relayTeams(teamsFile).find((w) => w.team === teamId);
    ok.refused = !!row && row.created !== true && row.revoked === true;
    ok.fetched = fetchCalls >= 1;
    ok.saidRevoked = said.some((l) => l.indexOf(REVOKED_FETCH_EN) >= 0);
  } finally {
    try { await runner.stop(); } catch { }
  }
  check(Object.values(ok).every((v) => v === true), "g2s44 team never made under revoked signer, leads to fetch: "
    + g2Line(ok) + "; posts " + t.log.join(", "));
};

/* A grant of the same end under another key is not taken by a repeat create: the relay answers the renewal bad-grant and the
   probe 200, and keeps the key it held. The record keeps that key. A told lapse set earlier than the grant is what makes
   this one owed, so the probe runs; it is put back before the revocation, and the same-end grant is not owed again. Once
   the key in force is revoked, the recovery posts the grant and a hello is accepted. */
LEGS.g2s46 = async () => {
  const box = await revokedLead("g2s46");
  const signer = secondGrantSigner(Date.now());
  const k1 = grantKit.DELEGATE.pub;
  const relayKey = () => { const s = box.world.store(box.s.rt); return s ? s.get("grantKey") : ""; };
  const creates = () => box.s.t.sent.filter((l) => RR_CREATE.test(l)).length;
  const ok = { made: false, probed: false, relayHeld: false, kept: false, owedQuiet: false, posted: false, hello: false, took: false };
  let tail = [];
  try {
    await box.sync();
    const row0 = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.made = !!row0 && row0.grantKey === k1 && relayKey() === k1;
    const held = JSON.parse(fs.readFileSync(path.join(box.s.ud, "relay-grant.json"), "utf8"));
    const fresh = grantKit.grantFor(readKeyFile(box.s.keyAt).public, Date.now(), {
      via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
      fields: { until: held.until, issued: held.issued, paid: held.paid === true }
    });
    fs.writeFileSync(path.join(box.s.ud, "relay-grant.json"), JSON.stringify(fresh, null, 1) + "\n");
    const savedLapse = row0 && row0.lapse ? Object.assign({}, row0.lapse) : null;
    const behindUntil = held.until - 24 * 60 * 60 * 1000;
    const behind = savedLapse ? Object.assign({}, savedLapse, { until: behindUntil })
      : { state: "working", until: behindUntil, readOnly: null, swept: held.until, at: Date.now() };
    K.markRelay(box.s.teamsFile, box.s.teamId, { lapse: behind });
    const beforeCreates = creates();
    await box.sync();
    const row1 = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.probed = creates() === beforeCreates + 1;
    ok.relayHeld = relayKey() === k1;
    ok.kept = !!row1 && row1.grantKey === k1 && !!row1.granted && row1.granted.until === held.until && row1.granted.paid === (held.paid === true);
    K.markRelay(box.s.teamsFile, box.s.teamId, { lapse: savedLapse });
    const quiet = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.owedQuiet = Relay.owesGrant(quiet, fresh) === false;
    revokeOnLab(box.world, [k1]);
    const from = box.s.t.log.length;
    box.jump(26 * 60 * 1000);
    await box.sync();
    const slice = box.s.t.log.slice(from);
    const helloAt = slice.findIndex((l) => l === "POST hello");
    const grantAt = slice.findIndex((l) => l === "POST grant");
    ok.posted = grantPubsOf(box.s.t).indexOf(signer.pub) >= 0 && helloAt >= 0 && grantAt > helloAt;
    const res = await box.s.runner.request("POST", Relay.RELAY_URL + "/t/" + box.s.rt + "/hello", { "content-type": "application/json" }, Buffer.from("{}"));
    ok.hello = !!res && res.status === 200;
    const row2 = K.relayTeams(box.s.teamsFile).find((w) => w.team === box.s.teamId);
    ok.took = relayKey() === signer.pub && !!row2 && row2.grantKey === signer.pub && row2.revoked === false;
    tail = slice;
  } finally { try { await box.s.runner.stop(); } catch { /* already stopped */ } }
  check(Object.values(ok).every((v) => v === true), "g2s46 a same-end grant is refused, the probe answers 200, and the record keeps the key in force; once that key is revoked the recovery posts the new grant and a hello is accepted: "
    + g2Line(ok) + "; log " + JSON.stringify(tail));
};

/* A NEWER GRANT OF THE SAME END, A DESK FREED WHILE THE END STANDS STILL: on a trial, a monthly plan or a delegation's last
   days every grant the service signs ends on the same instant, so a desk freed between two checks reaches Studio only as a grant
   issued later with the same until. Studio keeps it (take), owes it to the relay once (owesGrant), and the relay, taking it,
   refuses the freed desk's earlier certificate; a later grant that says nothing new is not posted; a record kept before the
   record held the issue is owed once and then quiet. The second pass is a team whose seats follow Entra, where only seats.live
   moves. */
/* HOURLY CHECKS DO NOT POST HOURLY: the quiet check runs each hour and each brings a grant whose end has moved an hour on; one is posted
   only once its end has moved twelve hours past what the relay was last told, or where what the relay holds ends within those twelve. */
LEGS.g2s48 = async () => {
  const HOUR = 60 * 60 * 1000, L = await g2Lead("g2s48");
  await L.sync();
  const first = L.grantPosts().length, byHour = [];
  for (let h = 1; h <= 13; h++) {
    L.at(L.T0 + h * HOUR);
    granted(L.s.keyAt, L.s.lead.public, L.T0 + h * HOUR);
    await L.sync();
    byHour.push(L.grantPosts().length - first);
  }
  await L.s.runner.stop();
  /* A held grant that ends within the twelve hours: the next one is posted whatever it adds. */
  const E = await g2Lead("g2s48e", { fields: { until: Date.now() + 6 * HOUR } });
  await E.sync();
  const e0 = E.grantPosts().length;
  E.at(E.T0 + HOUR);
  granted(E.s.keyAt, E.s.lead.public, E.T0 + HOUR, { fields: { until: E.T0 + 7 * HOUR } });
  await E.sync();
  const endingPosted = E.grantPosts().length === e0 + 1;
  await E.s.runner.stop();
  /* The first grant was made a moment after T0, so the hour-twelve grant may fall a moment short of the step: one post by hour thirteen. */
  const ok = { quietEleven: byHour.slice(0, 11).every((n) => n === 0), oneByThirteen: byHour[12] === 1, endingPosted };
  check(Object.values(ok).every((v) => v === true), "g2s48 hourly checks post a grant to the relay only once its end has moved twelve hours, or where the relay's"
    + " ends within them: " + g2Line(ok) + "; posts by hour " + JSON.stringify(byHour));
};

LEGS.g2s47 = async () => {
  const Client = await import("../src/licence-client.mjs");
  const HOUR = 60 * 60 * 1000, ok = {}, bad = [];
  const ctxOf = (s, now) => ({ lead: s.lead.public, dir: s.ud, grantFile: path.join(s.ud, "relay-grant.json"),
    trustedKey: GRANT_ROOT_PUB, roots: GRANT_ROOTS, now });
  const heldGrant = (s) => { try { return JSON.parse(fs.readFileSync(path.join(s.ud, "relay-grant.json"), "utf8")); } catch { return null; } };
  const posts = (s) => s.t.sent.filter((l) => /^POST https:\/\/etiuda\.dev\/relay\/v1\/t\/[0-9a-f]{32}\/grant\n/.test(l))
    .map((l) => { try { return JSON.parse(l.slice(l.lastIndexOf("\n") + 1)).grant; } catch { return null; } });
  /* The ordinary trial: one desk enrolled, its certificate issued before the freeing. */
  {
    const world = await relayWorld(), lab = labDir("relay-g2s47"), T0 = Date.now(), D = deskKeys();
    world.R.clock.now = T0;
    /* The grants name the team's licence, as the service's do; the relay then asks the lead's own certificate of it on its signed routes. */
    let leadSeat = () => null;
    const s = await studioLead(world, lab, { roster: [D], wraps: true, runner: { seat: () => leadSeat() }, grantOpts: { fields: { paid: false, until: T0 + 14 * G2_DAY, issued: T0 - HOUR, licence: LAB_LICENCE } } });
    leadSeat = deskSeat(s.lead.public, { clock: () => world.R.clock.now, cert: { lead: true } });
    const at = (ms) => { world.R.clock.now = ms; s.setClock(ms); };
    at(T0);
    const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
    const certD = deskCert(D.pub, T0);
    const hello = async (cert) => {
      const t = world.transport("probe-" + hex(2)), base = Relay.RELAY_URL + "/t/" + s.rt, json = { "content-type": "application/json" };
      const h = await t.request("POST", base + "/hello", json, Buffer.from("{}"));
      let ch = "";
      try { ch = JSON.parse(Buffer.from(h.bytes).toString("utf8")).challenge; } catch { ch = ""; }
      const body = { challenge: ch, key: D.keyId, pub: D.pub, sig: crypto.sign(null, world.core.helloBytes(s.rt, ch, D.keyId), D.privateKey).toString("hex"), seat: cert };
      const r = await t.request("POST", base + "/session", json, Buffer.from(JSON.stringify(body)));
      let j = null;
      try { j = JSON.parse(Buffer.from(r.bytes).toString("utf8")); } catch { j = null; }
      return r.status === 200 ? "session" : String(j && j.error || r.status);
    };
    try {
      const g1 = s.grant;
      await sync();
      ok.enrolled = !!world.store(s.rt) && !!world.store(s.rt).get("dev:" + D.keyId);
      ok.before = (await hello(certD)) === "session";
      const freedAt = T0 + 30 * 60 * 1000, n0 = posts(s).length;
      at(T0 + 2 * HOUR);
      const g2 = grantKit.grantFor(s.lead.public, T0 + HOUR, { fields: { paid: false, until: g1.until, issued: T0 + HOUR, freed: [{ key: D.pub, at: freedAt }] } });
      ok.sameEndLater = g2.until === g1.until && g2.issued > g1.issued;
      const took = await Client.take({ ok: true, grant: g2 }, ctxOf(s, T0 + 2 * HOUR));
      const held = heldGrant(s);
      ok.kept = took.grant === "kept" && !!held && held.issued === g2.issued && Array.isArray(held.freed) && held.freed[0].key === D.pub;
      await sync();
      ok.postedOnce = posts(s).length === n0 + 1 && JSON.stringify(posts(s)[n0]) === JSON.stringify(g2);
      ok.refused = (await hello(certD)) === "seat-lapsed";
      ok.backAfter = (await hello(deskCert(D.pub, T0 + 2 * HOUR))) === "session";
      /* A later grant with nothing new: kept beside the key, never posted. */
      at(T0 + 4 * HOUR);
      const g3 = grantKit.grantFor(s.lead.public, T0 + 3 * HOUR, { fields: { paid: false, until: g1.until, issued: T0 + 3 * HOUR, freed: [{ key: D.pub, at: freedAt }] } });
      const took3 = await Client.take({ ok: true, grant: g3 }, ctxOf(s, T0 + 4 * HOUR));
      await sync();
      await sync();
      ok.quiet = took3.grant === "kept" && posts(s).length === n0 + 1;
      /* An earlier grant of the same end is still older, and an equal issue is not newer. */
      const g0 = grantKit.grantFor(s.lead.public, T0, { fields: { paid: false, until: g1.until, issued: T0 } });
      const took0 = await Client.take({ ok: true, grant: g0 }, ctxOf(s, T0 + 4 * HOUR));
      const tookEq = await Client.take({ ok: true, grant: g3 }, ctxOf(s, T0 + 4 * HOUR));
      ok.olderStays = took0.grant === "older" && tookEq.grant === "older" && heldGrant(s).issued === g3.issued;
      /* A record written before the record kept the issue: the held grant is owed once, then nothing. */
      K.markRelay(s.teamsFile, s.teamId, { granted: { until: g1.until, paid: false } });
      const pre = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId);
      await sync();
      await sync();
      ok.preOnce = !!pre && !!pre.granted && pre.granted.issued == null && posts(s).length === n0 + 2;
    } catch (e) { bad.push(String(e && e.stack || e).split("\n").slice(0, 3).join(" / ")); }
    finally { try { await s.runner.stop(); } catch { /* already stopped */ } }
  }
  /* A team saved before the record kept the signer (grantKey ""), its grants signed by a service key: the same-end grant from that key,
     issued later with a desk freed, is owed by the held grant's own signer and taken by the relay. */
  {
    const world = await relayWorld(), lab = labDir("relay-g2s47k"), T0 = Date.now(), D = deskKeys();
    world.R.clock.now = T0;
    const via = grantKit.delegationFor(T0), signer = { via, signer: grantKit.DELEGATE, keyId: grantKit.DELEGATE.id };
    const s = await studioLead(world, lab, { grantOpts: Object.assign({ fields: { paid: false, until: T0 + 14 * G2_DAY, issued: T0 - HOUR } }, signer) });
    const at = (ms) => { world.R.clock.now = ms; s.setClock(ms); };
    at(T0);
    const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
    try {
      const g1 = s.grant;
      await sync();
      K.markRelay(s.teamsFile, s.teamId, { granted: { until: g1.until, paid: false }, grantKey: "" });
      const pre = K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId), n0 = posts(s).length;
      at(T0 + 2 * HOUR);
      const g2 = grantKit.grantFor(s.lead.public, T0 + HOUR, Object.assign({ fields: { paid: false, until: g1.until, issued: T0 + HOUR,
        freed: [{ key: D.pub, at: T0 + 30 * 60 * 1000 }] } }, signer));
      const took = await Client.take({ ok: true, grant: g2 }, ctxOf(s, T0 + 2 * HOUR));
      await sync();
      await sync();
      const freedAll = world.store(s.rt).get("freedAll");
      ok.preField = !!pre && pre.grantKey === "" && took.grant === "kept" && posts(s).length === n0 + 1
        && !!freedAll && Array.isArray(freedAll.freed) && freedAll.freed.some((f) => f.key === D.pub);
    } catch (e) { bad.push(String(e && e.stack || e).split("\n").slice(0, 3).join(" / ")); }
    finally { try { await s.runner.stop(); } catch { /* already stopped */ } }
  }
  /* Entra's seats: only live moves. */
  {
    const world = await relayWorld(), lab = labDir("relay-g2s47e"), T0 = Date.now();
    world.R.clock.now = T0;
    const lic = sha(Buffer.from("g2s47 entra licence")).slice(0, 32);
    const s = await studioLead(world, lab, { grantOpts: { fields: { paid: true, until: T0 + 20 * G2_DAY, issued: T0 - HOUR, seats: { licence: lic, live: T0 - 2 * HOUR } } } });
    const at = (ms) => { world.R.clock.now = ms; s.setClock(ms); };
    at(T0);
    const sync = async () => { await s.runner.sync(); await s.runner.idle(); };
    try {
      const g1 = s.grant;
      await sync();
      const live0 = world.store(s.rt) && world.store(s.rt).get("seats") ? world.store(s.rt).get("seats").live : null, n0 = posts(s).length;
      at(T0 + 2 * HOUR);
      const g2 = grantKit.grantFor(s.lead.public, T0 + HOUR, { fields: { paid: true, until: g1.until, issued: T0 + HOUR, seats: { licence: lic, live: T0 + 30 * 60 * 1000 } } });
      const took = await Client.take({ ok: true, grant: g2 }, ctxOf(s, T0 + 2 * HOUR));
      await sync();
      const seats = world.store(s.rt).get("seats");
      ok.entraKept = took.grant === "kept" && live0 === T0 - 2 * HOUR;
      ok.entraPosted = posts(s).length === n0 + 1 && !!seats && seats.live === T0 + 30 * 60 * 1000;
      at(T0 + 4 * HOUR);
      const g3 = grantKit.grantFor(s.lead.public, T0 + 3 * HOUR, { fields: { paid: true, until: g1.until, issued: T0 + 3 * HOUR, seats: { licence: lic, live: T0 + 30 * 60 * 1000 } } });
      await Client.take({ ok: true, grant: g3 }, ctxOf(s, T0 + 4 * HOUR));
      await sync();
      ok.entraQuiet = posts(s).length === n0 + 1;
      /* Two freed seats, then the same two in the other order: the first is posted, the reordering alone is not. */
      const A = deskKeys(), B = deskKeys(), freed2 = [{ key: A.pub, at: T0 + 3 * HOUR }, { key: B.pub, at: T0 + 3 * HOUR }];
      at(T0 + 6 * HOUR);
      const g4 = grantKit.grantFor(s.lead.public, T0 + 5 * HOUR, { fields: { paid: true, until: g1.until, issued: T0 + 5 * HOUR,
        seats: { licence: lic, live: T0 + 30 * 60 * 1000, freed: freed2 } } });
      await Client.take({ ok: true, grant: g4 }, ctxOf(s, T0 + 6 * HOUR));
      await sync();
      const n4 = posts(s).length;
      at(T0 + 8 * HOUR);
      const g5 = grantKit.grantFor(s.lead.public, T0 + 7 * HOUR, { fields: { paid: true, until: g1.until, issued: T0 + 7 * HOUR,
        seats: { licence: lic, live: T0 + 30 * 60 * 1000, freed: freed2.slice().reverse() } } });
      await Client.take({ ok: true, grant: g5 }, ctxOf(s, T0 + 8 * HOUR));
      await sync();
      ok.entraOrder = n4 === n0 + 2 && posts(s).length === n4;
    } catch (e) { bad.push(String(e && e.stack || e).split("\n").slice(0, 3).join(" / ")); }
    finally { try { await s.runner.stop(); } catch { /* already stopped */ } }
  }
  check(!bad.length && Object.keys(ok).length === 15 && Object.values(ok).every((v) => v === true),
    "g2s47 a grant of the same end issued later is kept, posted to the relay once, and the relay refuses the freed desk's earlier certificate;"
    + " nothing new is not posted, an earlier or equal issue stays older, a record from before the issue was kept is owed once, and on Entra"
    + " a moved live alone is kept and posted once, a freed list reordered alone is not; a team saved before the signer was kept is owed it by the grant's own signer: " + g2Line(ok) + (bad.length ? "; threw " + bad.join(" | ") : ""));
};

/* Board 974, maturity 10 part 2. A swept team, the grant on disk signed by a key the relay has revoked: the pass that
   fetches a postable grant makes the space again then, and does not leave it for the next sync. */
LEGS["974m10"] = async () => {
  const DAY = 24 * 60 * 60 * 1000;
  let fetched = 0;
  let signer = null;
  const box = await revokedLead("974m10", {
    fetchGrant: async () => {
      fetched++;
      const now = box.world.R.clock.now;
      const fresh = grantKit.grantFor(readKeyFile(box.s.keyAt).public, now, {
        via: signer.via, signer: { id: signer.id, privateKey: signer.privateKey }, keyId: signer.id,
        fields: { until: now + 30 * grantKit.DAY, issued: now - grantKit.HOUR, paid: true }
      });
      fs.writeFileSync(path.join(box.s.ud, "relay-grant.json"), JSON.stringify(fresh, null, 1) + "\n");
    }
  });
  const store = () => box.world.store(box.s.rt);
  const teamRow = () => { const st = store(); return st ? st.get("team") : null; };
  const sweptMark = () => { const st = store(); return st ? st.get("swept") : null; };
  const ok = { made: false, swept: false, fetched: false, back: false };
  try {
    await box.sync();
    ok.made = !!teamRow();
    const jumped = box.jump(121 * DAY);
    await box.sync();
    await box.sync();
    ok.swept = !teamRow() && sweptMark() === box.s.lead.public;
    signer = secondGrantSigner(jumped);
    const bad = grantKit.grantFor(readKeyFile(box.s.keyAt).public, jumped, {
      via: grantKit.delegationFor(jumped), signer: grantKit.DELEGATE, keyId: grantKit.DELEGATE.id,
      fields: { until: jumped + 30 * grantKit.DAY, issued: jumped - grantKit.HOUR, paid: true }
    });
    fs.writeFileSync(path.join(box.s.ud, "relay-grant.json"), JSON.stringify(bad, null, 1) + "\n");
    revokeOnLab(box.world, [grantKit.DELEGATE.pub]);
    await box.sync();
    ok.fetched = fetched >= 1;
    const row = teamRow();
    ok.back = !!row && row.lead && row.lead.keyId === box.s.lead.keyId;
  } finally { try { await box.s.runner.stop(); } catch { /* already stopped */ } }
  check(ok.made && ok.swept && ok.fetched && ok.back,
    "974m10 a swept team whose grant was signed by a revoked key is made again in the pass that first holds a postable grant: "
    + JSON.stringify(ok));
};

/* The page says a team gone from the relay in the copywriter's words, in English and in Polish: the same sentence on the Licence cover, in the
   notice and on the team's screen, by why it went where that is known. */
LEGS.g2s21 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const WHY = { "": "This team is no longer on Etiuda's service.", ended: "This team was ended on another computer.", swept: "This team was removed from Etiuda's service:" };
  const enc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const bad = [];
  for (const why of Object.keys(WHY)) for (const lang of ["en", "pl"]) {
    const want = tableSaid(WHY[why])[lang], x = { team: "t-0011223344556677", names: ["Lantern Quay"], step: "taken", until: null, readOnly: null, swept: null, why };
    const answers = [{ due: [x], teams: [x] }];
    const home = loadPage({ api: { relayLapse: async () => answers.shift() || { due: [], teams: [x] }, licence: async () => ({}) }, uiLang: lang }), P = home.page;
    Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [], project: { rev: 0 },
      counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } }, host: { tour: { offered: true } }, err: null, dkNote: null, q: "" });
    P.S.lic = { licence: { status: "active" }, grant: null, relayTeams: [x] };
    if (String(P.licenceCoverHtml()).indexOf(enc(want)) < 0) bad.push(lang + " licence cover " + why);
    P.S.cover = null;
    await P.relayLapseAsk();
    const noticeText = Array.from(String(P.relayLapseCoverHtml()).matchAll(/<p>(.*?)<\/p>/g), (m) => m[1]).join(" ").replace(/&#39;/g, "'");
    if (!(P.S.cover === "relay-lapse" && noticeText === want)) bad.push(lang + " notice " + why);
    P.ACTS["cover-close"]();
    Object.assign(P.S, { screen: "projects", home: "team", teamDir: "C:/quay", cover: null,
      desks: { team: { id: x.team, epoch: 1, relay: true, roster: [], sealed: true }, folder: "C:/ud/relay/0123456789abcdef0123456789abcdef", file: "ours", requests: [], lapse: x } });
    P.paintMain();
    const html = home.node("#main").innerHTML;
    if (html.indexOf(enc(want)) < 0) bad.push(lang + " desks " + why);
  }
  check(bad.length === 0, "g2s21 a team gone from the relay is said in the copywriter's words on the Licence cover, in the notice and on the team's screen, by why it went where that is known, in English and in Polish: "
    + (bad.length ? JSON.stringify(bad) : "every part holds"));
};

/* The relay bubble (the designer's section 12): the team is named in the title by the name the shell hands over (the lead's own, signed
   into the team file), and the catalogs it publishes are never listed; the text is paragraphs, the way through the Menu left out; with
   several teams due the title stays plain and each team's paragraphs stand under its name. English and Polish. */
LEGS.g2s50 = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const days = { en: { "2026-11-02": dayWords("2026-11-02", false), "2026-12-02": dayWords("2026-12-02", false), "2027-01-31": dayWords("2027-01-31", false) },
    pl: { "2026-11-02": dayWords("2026-11-02", true), "2026-12-02": dayWords("2026-12-02", true), "2027-01-31": dayWords("2027-01-31", true) } };
  const NOTHING = { en: "Nothing on the team's computers or in Studio is ever deleted.", pl: "Z komputerów zespołu i ze Studia nic nie zostanie usunięte." };
  const KEEPS = { en: "Renewing the licence lets the team go on.", pl: "Odnowienie licencji pozwala zespołowi działać dalej." };
  const SWEPT = { en: "On {SWEPT} the team's copy is deleted from Etiuda's servers.", pl: "Dnia {SWEPT} kopia zespołu zostanie usunięta z serwerów Etiudy." };
  const WORDS = {
    en: {
      grace: ["This team's licence ended on {UNTIL}.",
        "Its team members work as before until {READONLY}; after that they can only read what is on Etiuda's servers, and on {SWEPT} the team's copy is deleted from them. " + NOTHING.en, KEEPS.en],
      "read-only": ["This team's licence ended on {UNTIL}, and since {READONLY} the team can only read what is on Etiuda's servers: nothing new passes through them, from Studio or from a team member, so publishing waits for the renewal.",
        SWEPT.en + " " + NOTHING.en, KEEPS.en],
      lapsed: ["The licence or trial ended on {UNTIL}, and Etiuda's servers no longer carry this team's revisions.", SWEPT.en + " " + NOTHING.en,
        "For the team to go on, this Studio needs a licence."],
      gone: ["This team's copy was deleted from Etiuda's servers on {SWEPT}, after its licence ended.", "Nothing on the team's computers or in Studio was deleted.",
        "Renewing the licence brings the team back: at the next sync Studio puts it on Etiuda's servers again with its latest revision, and the team members on the team's list rejoin by themselves."] },
    pl: {
      grace: ["Licencja tego zespołu wygasła dnia {UNTIL}.",
        "Do dnia {READONLY} zespół działa jak dotąd; potem może tylko odczytywać to, co jest na serwerach Etiudy, a dnia {SWEPT} jego kopia zostanie z nich usunięta. " + NOTHING.pl, KEEPS.pl],
      "read-only": ["Licencja tego zespołu wygasła dnia {UNTIL}, a od dnia {READONLY} zespół może tylko odczytywać to, co jest na serwerach Etiudy: nic nowego przez nie nie przechodzi, ani ze Studia, ani od członków zespołu, więc publikacja czeka na odnowienie.",
        SWEPT.pl + " " + NOTHING.pl, KEEPS.pl],
      lapsed: ["Licencja albo okres próbny skończyły się dnia {UNTIL} i serwery Etiudy nie przenoszą już wersji tego zespołu.", SWEPT.pl + " " + NOTHING.pl,
        "Aby zespół mógł działać dalej, to Studio potrzebuje licencji."],
      gone: ["Kopia zespołu została usunięta z serwerów Etiudy dnia {SWEPT}, po wygaśnięciu licencji.", "Z komputerów zespołu i ze Studia nic nie zostało usunięte.",
        "Po odnowieniu licencji zespół wróci sam: przy następnej synchronizacji Studio ponownie umieści go na serwerach Etiudy z najnowszą wersją, a członkowie z listy zespołu dołączą sami."] },
  };
  const TITLE = { en: { one: "Team licence: {TEAM}", none: "The team's licence", many: "Team licences" },
    pl: { one: "Licencja zespołu: {TEAM}", none: "Licencja zespołu", many: "Licencje zespołów" } };
  const dec = (s) => String(s).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&").replace(/ /g, " ");
  const paras = (html) => Array.from(String(html).matchAll(/<p>(.*?)<\/p>/g), (m) => dec(m[1]));
  const title = (html) => dec((/<h2>(.*?)<\/h2>/.exec(String(html)) || [])[1] || "");
  const row = (step, over) => Object.assign({ team: "t-0011223344556677", names: ["Lantern Quay"], step, until: "2026-11-02",
    readOnly: step === "grace" || step === "read-only" ? "2026-12-02" : null, swept: "2027-01-31" }, over || {});
  const said = (lang, line, x) => line.replace(/\{(UNTIL|READONLY|SWEPT)\}/g, (m, k) => days[lang][x[{ UNTIL: "until", READONLY: "readOnly", SWEPT: "swept" }[k]]]);
  const bad = [];
  for (const lang of ["en", "pl"]) {
    const bubble = async (due) => {
      const home = loadPage({ api: { relayLapse: async () => ({ due, teams: due }), licence: async () => ({}) }, uiLang: lang }), P = home.page;
      P.S.cover = null;
      await P.relayLapseAsk();
      return String(P.relayLapseCoverHtml());
    };
    for (const step of ["grace", "read-only", "lapsed", "gone"]) {
      const x = row(step, { name: "North quay" }), html = await bubble([x]);
      if (title(html) !== TITLE[lang].one.replace("{TEAM}", "North quay")) bad.push(lang + " " + step + " title: " + title(html));
      const got = paras(html), want = WORDS[lang][step].map((p) => said(lang, p, x));
      if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(lang + " " + step + " paragraphs: " + JSON.stringify(got));
      if (html.indexOf("Lantern Quay") >= 0) bad.push(lang + " " + step + " lists a catalog");
      if (/Menu|menu/.test(html)) bad.push(lang + " " + step + " gives the way through the Menu");
      /* no sweep date told: the sentence that holds it alone is left out, and the others stand */
      if (step !== "grace") {
        const none = paras(await bubble([row(step, { name: "North quay", swept: null })]));
        if (none.length !== (step === "gone" ? 2 : 3) || (step !== "gone" && none[1] !== NOTHING[lang])) bad.push(lang + " " + step + " with no sweep date: " + JSON.stringify(none));
      }
    }
    /* a day never breaks: its spaces are no-break ones */
    if ((await bubble([row("lapsed", { name: "North quay" })])).indexOf(dayWords("2026-11-02", lang !== "en", true)) < 0) bad.push(lang + " a day breaks");
    /* the steps cut at their own full stops: the two states of a refused grant; a taken place stays whole */
    const UNTIL = { en: "Until then nothing new reaches the team, and Studio cannot publish.", pl: "Do tego czasu nic nowego nie dociera do zespołu, a Studio nie może publikować." };
    const CUT = { revoked: { en: ["The team's licence is being renewed. This normally takes minutes, at most an hour.", UNTIL.en], pl: ["Trwa odnawianie licencji zespołu. Zwykle zajmuje to kilka minut, najwyżej godzinę.", UNTIL.pl] },
      "revoked-none": { en: ["The team's licence could not be renewed yet. Studio retries each time it opens.", UNTIL.en], pl: ["Nie udało się jeszcze odnowić licencji zespołu. Studio ponawia próbę przy każdym uruchomieniu.", UNTIL.pl] } };
    for (const step of Object.keys(CUT)) {
      const got = paras(await bubble([row(step, { name: "North quay", until: null, readOnly: null, swept: null })]));
      if (JSON.stringify(got) !== JSON.stringify(CUT[step][lang])) bad.push(lang + " " + step + " cut: " + JSON.stringify(got));
    }
    for (const first of [true, false]) {
      const whole = paras(await bubble([row("taken", { name: "North quay", first, until: null, readOnly: null, swept: null })]));
      if (whole.length !== 1) bad.push(lang + " a taken place is " + whole.length + " paragraphs");
    }
    const unnamed = await bubble([row("lapsed")]);
    if (title(unnamed) !== TITLE[lang].none || unnamed.indexOf("Lantern Quay") >= 0) bad.push(lang + " unnamed team title: " + title(unnamed));
    if (lang === "en") {
      const home = loadPage({ api: { relayLapse: async () => ({ due: [row("lapsed")], teams: [row("lapsed")] }), licence: async () => ({}) }, uiLang: "en" }), P = home.page;
      P.S.lic = { licence: { status: "active" }, accountName: "Anna Nowak" };
      P.S.teams = [{ id: "t-0011223344556677", led: true, projects: [] }];
      P.S.cover = null;
      await P.relayLapseAsk();
      const t = title(String(P.relayLapseCoverHtml()));
      if (t !== "Team licence: Anna Nowak's team") bad.push("default name title: " + t);
    }
    const two = await bubble([row("lapsed", { name: "North quay" }), row("grace", { team: "t-8899aabbccddeeff", name: "South quay", names: ["Harbour lamps"] })]);
    if (title(two) !== TITLE[lang].many || (two.match(/class="lp"/g) || []).length !== 2 || !/<b[^>]*>North quay<\/b>/.test(two) || !/<b[^>]*>South quay<\/b>/.test(two)
      || two.indexOf("Harbour lamps") >= 0 || paras(two).length !== 6) bad.push(lang + " several teams: " + title(two) + " " + paras(two).length);
  }
  check(bad.length === 0, "g2s50 the relay bubble names the team in its title, lists no catalog, says each step in short paragraphs without the way through the Menu, and keeps several teams apart, in English and in Polish: "
    + (bad.length ? "failing " + JSON.stringify(bad) : "every part holds"));
};

/* The shell hands a taken place over as a step of its own: due once as a notice, on the Licence cover's list and on the team's Desks reply. */
LEGS.g2s22 = async () => {
  const world = await relayWorld(), lab = labDir("relay-g2s22"), R = await leadAtRest(lab, "Lantern Quay");
  world.R.clock.now = Date.now();
  const t = world.transport("shell");
  const thread = async (verb, ...a) => (verb === "listProjects" ? R.S.listProjects(...a) : R.thread(verb, ...a));
  const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  const ok = {};
  try {
    await madeWithCatalog(shell, R.proj);
    const rec = () => K.relayTeams(R.teamsFile)[0] || null;
    ok.made = await until(() => !!rec() && !!rec().lapse, 20000);
    K.markRelay(R.teamsFile, rec().team, { taken: true });
    const r = await shell.ask("studio:relay-lapse"), lic = await shell.ask("studio:licence"), desks = await shell.ask("studio:desks", R.proj);
    ok.due = !!r && r.due.length === 1 && r.due[0].step === "taken" && JSON.stringify(r.due[0].names) === JSON.stringify(["Lantern Quay"]);
    ok.cover = !!lic && Array.isArray(lic.relayTeams) && lic.relayTeams.length === 1 && lic.relayTeams[0].step === "taken";
    ok.desks = !!desks && !!desks.lapse && desks.lapse.step === "taken";
  } finally {
    shell.done();
  }
  check(Object.keys(ok).length === 4 && Object.values(ok).every((v) => v === true), "g2s22 the shell hands a taken place over as its own step, to the notice, the Licence cover and the Desks screen: " + g2Line(ok));
};

/* THE PERSON'S STORE (src/lead-store.cjs) AS A LEG HERE REACHES IT (B1b): the place another of the person's Studios wrote, its copy made
   by that shell's own rows().make() (src/studio.mjs storeCopy) or by storeCopy itself, and taken by the shell's own adopt (leadStoreAdopt,
   which reads it with storeOpen) under the plan the store chooses for it (planOf over leadStoreHere), as the store's tend takes a place.
   The account's folder, the relay places and the store's session are tests/lead-store.mjs's; here the place is handed over by the leg. */
const LS = nodeRequire("../src/lead-store.cjs");
const storePlace = (pub, copy) => ({ by: "k-" + hex(8), t: Date.now(), gen: 1, pub, copy });
async function storePlaceOf(shell) {
  const hands = shell.store(), rows = hands ? await hands.rows() : null, made = rows ? await rows.make() : null;
  return made && made.copy ? storePlace(rows.pub, made.copy) : null;
}
async function storeTake(shell, place) {
  const hands = shell.store();
  if (!hands || !place) return { plan: "", took: false, unspent: false };
  const here = await hands.here(), plan = LS.planOf(Object.assign({ gen: 1 }, here), place);
  const took = plan === "adopt" || plan === "rows" ? (await hands.adopt(place, plan)) === true : false;
  return { plan, took, unspent: here.unspent === true };
}
/* What the store's adoption copied aside beside the key: {file, read} for each `.replaced-` file. */
const replacedBeside = (keyAt) => (fs.existsSync(path.dirname(keyAt)) ? fs.readdirSync(path.dirname(keyAt)) : [])
  .filter((f) => /\.replaced-/.test(f)).map((f) => { const file = path.join(path.dirname(keyAt), f); let read = null; try { read = readKeyFile(file); } catch { read = null; } return { file, read }; });

/* ITEM 10 OF THE TEST ARCHITECT'S TRIAGE (STRANDS), on the lab relay. The old computer: a lead whose key makes the team on the relay
   through the shell's own handler, and whose Studio writes its place in the person's store, the key and its rows in it. MOVED (B1b):
   was "Its key file is a passphrase copy, which is what a backup copy is, so a copy of it is the team key's backup." The new computer:
   no key, the licence service a stand-in that answers a check for whatever lead the request names with a grant the lab's root signs
   for that lead, as the service's answer is judged (src/licence-client.mjs take, under STUDIO_RELAY_ROOT), and the relay the lab's,
   through the same transport. */
LEGS.rsk10 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsk10"), R = await leadAtRest(lab, "Lantern Quay");
  const LICENCE = "https://etiuda.dev/licence/v1/";
  let rt = "", why = "", place = null;
  const oldVerbs = ["teamFacts", "startRelayTeam", "undoRelayTeam", "chooseTeam", "storeCopy"];
  const t1 = world.transport("old-computer"), old = await loadStudioShell(R.ud, { relay: t1, env: R.env, store: true,
    thread: (verb, ...a) => (oldVerbs.includes(verb) ? Promise.resolve().then(() => R.S[verb](...a)) : Promise.resolve({})) });
  try {
    const made = await madeWithCatalog(old, R.proj);
    const rec = K.relayTeams(R.teamsFile)[0] || null;
    rt = rec ? rec.rt : "";
    if (!made || made.error || !rt || !(await until(() => !!world.store(rt) && !!world.store(rt).get("team"), 20000)))
      why = "the old computer did not make its team on the relay: " + JSON.stringify(made && (made.error || made.relay));
    /* The old computer's place in the person's store, its copy made as the shell makes it when the place is written. */
    if (!why) place = await storePlaceOf(old);
    if (!why && !(place && place.pub === R.made.public)) why = "the old computer's place carried no copy of its key";
  } finally { old.done(); }

  const ud = path.join(lab, "ud-new"), keyAt = path.join(ud, "signing-key.json"), teamsFile = K.teamsFile(ud);
  fs.mkdirSync(ud, { recursive: true });
  const t2 = world.transport("new-computer"), licenceCalls = [];
  t2.answer = async (method, url, headers, body) => {
    if (String(url).indexOf(LICENCE) !== 0) return null;
    let asked = null;
    try { asked = JSON.parse(Buffer.from(body || []).toString("utf8")); } catch { asked = null; }
    licenceCalls.push(String(url).slice(LICENCE.length));
    const lead = asked && /^[0-9a-f]{64}$/.test(String(asked.lead || "")) ? asked.lead : "";
    const answer = lead ? { ok: true, grant: grantKit.grantFor(lead, Date.now()) } : { ok: false, reason: "refused" };
    return { status: lead ? 200 : 400, header: () => null, bytes: Buffer.from(JSON.stringify(answer)) };
  };
  const verbs = ["teamFacts", "teamKeyBack", "openProject", "storeOpen", "chooseTeam"];
  const thread = (verb, ...a) => (verbs.includes(verb) ? Promise.resolve().then(() => R.S[verb](...a)) : Promise.resolve({}));
  const env = { STUDIO_PROJECTS: path.join(lab, "projects"), STUDIO_SIGNING_KEY: keyAt, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  const shell = await loadStudioShell(ud, { relay: t2, env, thread, store: true });
  const creates = () => t2.sent.filter((l) => /^POST https:\/\/etiuda\.dev\/relay\/v1\/teams\n/.test(l))
    .map((l) => { try { return JSON.parse(l.slice(l.lastIndexOf("\n") + 1)); } catch { return null; } }).filter(Boolean);
  const pubOf = () => { try { const k = readKeyFile(keyAt); return k ? k.public : ""; } catch { return ""; } };
  const grantNow = () => { try { return JSON.parse(fs.readFileSync(path.join(ud, "relay-grant.json"), "utf8")); } catch { return null; } };
  const relayRec = () => K.relayTeams(teamsFile).find((x) => x.rt === rt) || null;
  try {
    /* Signed in first, as the shell's sign-in leaves licence-service.json, under a key made here, and Check now: the project opened
       keeps its relay team, whose create under that key the relay refuses, its space being the team key's. */
    const signInWith = async (pub) => {
      seatState(path.join(ud, "licence-service.json"), { by: "signin", provider: "microsoft", lead: pub, checked: 0, tried: 0 });
      return shell.ask("studio:licence-check");
    };
    const made0 = !why ? await shell.mod.makeKey() : null;
    const madeKey = pubOf();
    const act = !why && madeKey ? await signInWith(madeKey) : null;
    if (!why && (!made0 || made0.error || !act || act.error || !madeKey || madeKey === R.made.public)) why = "the key made here did not sign in: " + JSON.stringify((made0 && made0.error) || (act && act.error));
    if (!why) await shell.ask("studio:open", R.proj);
    const posted = !why && await until(() => creates().some((c) => c.lead && c.lead.pub === madeKey) && !!relayRec(), 20000);
    const said = posted && await until(() => shell.said.some((l) => /team t-[0-9a-f]+:|server could not/.test(l)), 25000);
    const refusedFirst = posted && said;
    const before = { refused: !!refusedFirst && !!relayRec() && relayRec().created === false,
      posted: !!posted, said: !!said,
      byActivation: creates().filter((c) => c.lead && c.lead.pub === madeKey).length };
    check(!why && before.refused && before.byActivation >= 1 && world.store(rt).get("team").lead.pub === R.made.public,
      "rsk10a CONTROL: on the new computer, signed in first and the project opened, the create Studio posts under the key made here"
      + " and its grant is refused by the relay, whose space for the team is the team key's: " + JSON.stringify(before) + (why ? ": " + why : ""));

    /* MOVED (B1b): the team key comes from the old computer's place in the person's store, taken by the shell's own adoption, where it
       came from its backup copy restored (studio:key-restore-pick, studio:key-restore). Then the lead signs in under it, the grant
       follows and the relay's create is accepted.
       RETIRED (B1b, the key screens go: the store's adoption renews the sign-in under the key it takes, tests/lead-store.mjs le2): rsk10b's
       half "nothing is sent for it until the lead signs in again". */
    const took = !why ? await storeTake(shell, place) : null;
    const inPlace = !!took && took.plan === "adopt" && took.took && took.unspent && pubOf() === R.made.public;
    const aside = replacedBeside(keyAt);
    const asideKept = aside.length === 1 && !!aside[0].read && aside[0].read.public === madeKey && aside[0].read.kept === OS_WRAP;
    if (inPlace) await signInWith(R.made.public);
    const granted = inPlace && await until(() => { const g = grantNow(); return !!g && g.lead === R.made.public; }, 10000);
    const accepted = granted && await until(() => !!relayRec() && relayRec().created === true, 20000);
    const last = creates().filter((c) => c.lead && c.lead.pub === R.made.public).pop() || null;
    check(inPlace && asideKept && granted && accepted && !!last && JSON.stringify(last.grant) === JSON.stringify(grantNow())
      && world.store(rt).get("team").lead.pub === R.made.public && licenceCalls.length >= 2,
      "rsk10b the team key, carried by the old computer's place in the person's store, is taken over the key made here, which had signed"
      + " nothing, " + inPlace + " (the store's plan " + JSON.stringify(took && took.plan) + "), that key copied aside, still sealed, " + asideKept
      + "; signed in under it, the licence's grant follows it " + !!granted + ", and the relay accepts the team's grant post under it " + !!accepted
      + ", the create carrying that grant " + (!!last && JSON.stringify(last.grant) === JSON.stringify(grantNow()))
      + " (MOVED (B1b): was \"the team key's backup copy restored over the key made here is in place, nothing is sent for it until the lead"
      + " signs in again, the licence's grant then follows it, and the relay accepts the team's grant post under it, the create carrying that"
      + " grant\"; licence calls " + JSON.stringify(licenceCalls) + ")");
  } catch (e) {
    check(false, "rsk10 threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally { shell.done(); }
};

/* Hold 2, the lead on a second computer. (a) The shared project.json keeps the folder the first computer wrote, and each
   computer's Desks screen names that computer's own mirror. */
LEGS.h2a = async () => {
  const world = await relayWorld(), lab = labDir("relay-h2a");
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay");
  const verbs = ["teamFacts", "teamKeyBack", "openProject", "startRelayTeam", "chooseTeam", "undoRelayTeam", "listProjects"];
  const threadA = (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("h2a-a"), env: R.env, thread: threadA });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { shellA.done(); }
  if (!recA) { check(false, "h2a profile A did not create the relay team"); return; }
  const folderBefore = R.projectJson().folder, mirrorA = recA.folder;
  const udB = path.join(lab, "b", "ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  fs.writeFileSync(keyAtB, JSON.stringify(R.made, null, 1) + "\n");
  granted(keyAtB, R.made.public);
  const teamsFileB = K.teamsFile(udB);
  const threadB = (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {});
  const envB = { STUDIO_PROJECTS: path.dirname(R.proj), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  const shellB = await loadStudioShell(udB, { relay: world.transport("h2a-b"), env: envB, thread: threadB });
  let desksB = null;
  try { desksB = await shellB.ask("studio:desks", R.proj); await shellSettled(shellB); }
  finally { shellB.done(); }
  const recB = K.relayTeams(teamsFileB)[0] || null;
  const mirrorB = recB ? K.relayMirror(teamsFileB, recB.rt) : "";
  const projectAfter = R.projectJson();
  const readB = recB && mirrorB && fs.existsSync(mirrorB) ? await heldTeam(mirrorB, { key: keyAtB }) : { team: null };
  const shellA2 = await loadStudioShell(R.ud, { relay: world.transport("h2a-a2"), env: R.env, thread: threadA });
  let desksA = null;
  try { desksA = await shellA2.ask("studio:desks", R.proj); }
  finally { shellA2.done(); }
  const same = (a, b) => !!a && !!b && path.resolve(String(a)).toLowerCase() === path.resolve(String(b)).toLowerCase();
  const ok = {
    unchanged: projectAfter.folder === folderBefore && same(folderBefore, mirrorA) && !same(projectAfter.folder, mirrorB),
    own: !!recB && same(recB.folder, mirrorB) && !same(mirrorA, mirrorB),
    desksB: !!desksB && !desksB.error && same(desksB.folder, mirrorB),
    desksA: !!desksA && !desksA.error && same(desksA.folder, mirrorA),
    teamFile: !!readB.team && readB.team.id === recA.team,
  };
  check(Object.keys(ok).every((k) => ok[k] === true),
    "h2a two computers on one relay project: the shared project.json keeps the first computer's folder, and each Desks screen names that computer's mirror: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* (b) The second computer holds no licence. The Desks screen says this computer needs the licence, and not that there is
   nothing else to keep. A relay team whose grant holds says the key's backup brings the team's place on the relay back,
   and not the team's files. A team on a folder keeps the old sentence. */
LEGS.h2b = async () => {
  const { loadPage } = await import("./page-stand-in.mjs");
  const world = await relayWorld(), lab = labDir("relay-h2b");
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay");
  const verbs = ["teamFacts", "teamKeyBack", "openProject", "startRelayTeam", "chooseTeam", "undoRelayTeam"];
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("h2b-a"), env: R.env, thread: (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {}) });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { shellA.done(); }
  if (!recA) { check(false, "h2b profile A did not create the relay team"); return; }
  const udB = path.join(lab, "b", "ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  fs.writeFileSync(keyAtB, JSON.stringify(R.made, null, 1) + "\n");
  const envB = { STUDIO_PROJECTS: path.dirname(R.proj), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  const shellB = await loadStudioShell(udB, { relay: world.transport("h2b-b"), env: envB, thread: (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {}) });
  let desksB = null;
  try { desksB = await shellB.ask("studio:desks", R.proj); await shellSettled(shellB); }
  finally { shellB.done(); }
  const NEW = "This Studio holds no licence yet, so it cannot work with the team. Once it is signed in with an account that holds the licence, from the Menu, under Settings, then Account, this computer works with the team as the first one does.";
  const OLD = "The team comes back with the signing key's backup copy. There is nothing else to keep.";
  const RELAY = "The key's backup copy brings back the signing key and the team's place on the relay, but not the team's files kept there.";
  const paint = (lang, desks) => {
    const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
    Object.assign(P.S, { open: { dir: R.proj, draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
      project: { rev: 0, folder: desks.folder }, fileName: "lanterns.ec", counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
      host: { tour: { offered: true }, signing: { keyId: "studio-0123456789abcdef", print: "87ad0879ac3e9ff6", kept: "os", backup: null, problem: null } },
      screen: "projects", home: "team", teamDir: R.proj, cover: null, err: null, dkNote: null, q: "", desks });
    P.paintMain();
    const html = home.node("#main").innerHTML.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    return { html, T: P.T };
  };
  const shown = (desks) => {
    const en = paint("en", desks), pl = paint("pl", desks);
    return { enNew: en.html.indexOf(en.T(NEW)) >= 0, enOld: en.html.indexOf(en.T(OLD)) >= 0, enRelay: en.html.indexOf(en.T(RELAY)) >= 0,
      plNew: pl.html.indexOf(pl.T(NEW)) >= 0, plOld: pl.html.indexOf(pl.T(OLD)) >= 0, plRelay: pl.html.indexOf(pl.T(RELAY)) >= 0 };
  };
  const bare = desksB && !desksB.error ? shown(desksB) : null;
  const held = desksB ? shown(Object.assign({}, desksB, { relayLicence: "holds" })) : null;
  const ok = {
    licence: !!desksB && desksB.error == null && desksB.relayLicence === "none",
    said: !!bare && bare.enNew && bare.plNew && !bare.enOld && !bare.plOld && !bare.enRelay && !bare.plRelay,
    /* MOVED (B1b): was "holds: the line RELAY ("The key's backup copy brings back the signing key and the team's place on the relay, but not
       the team's files kept there.") in English and in Polish, and neither other"; the row If this computer is lost went with the key's
       backup copy, so a team whose licence is held is shown none of the three. */
    holds: !!held && !held.enRelay && !held.plRelay && !held.enOld && !held.plOld && !held.enNew && !held.plNew,
  };
  check(Object.keys(ok).every((k) => ok[k] === true),
    "h2b a second computer with no licence is told on the Desks screen that it needs the licence, in place of there being nothing else to keep: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ")
    + (desksB && desksB.error ? "; error " + JSON.stringify(desksB.error) : "")
    + "; relayLicence " + JSON.stringify(desksB && desksB.relayLicence));
};

/* (d) Make a signing key, then the team key comes from the person's store. The made key has signed nothing and made no relay space, so
   the store's key takes its place and the made key is copied aside. A key that has since been handed out to sign stays, and the store's
   key stands apart. MOVED (B1b): was "then restore the team key's backup ... so it is set aside and the copy is restored ... A key that has
   since been handed out to sign stays, and the copy is refused." */
LEGS.h2d = async () => {
  const Sign = await import("../src/sign.mjs");
  const St = await import("../src/studio.mjs");
  const lab = labDir("relay-h2d");
  fs.mkdirSync(lab, { recursive: true });
  /* The team key, kept by another of the person's Studios, and its place's copy as src/studio.mjs storeCopy makes it. */
  const teamKeyAt = path.join(lab, "team-key.json");
  fs.writeFileSync(teamKeyAt, JSON.stringify(await labLeadKey(), null, 1) + "\n");
  const carried = St.storeCopy(teamKeyAt, labSecret(teamKeyAt), {});
  const place = storePlace(carried.public, carried.copy);
  const thread = (verb, ...a) => (verb === "storeOpen" ? Promise.resolve().then(() => St[verb](...a)) : Promise.resolve({}));
  const open = (name) => {
    const ud = path.join(lab, name), keyAt = path.join(ud, "signing-key.json");
    fs.mkdirSync(ud, { recursive: true });
    return loadStudioShell(ud, { env: { STUDIO_SIGNING_KEY: keyAt }, thread, store: true });
  };
  const shell = await open("fresh");
  const keyAt = path.join(lab, "fresh", "signing-key.json");
  let made = null, took = null;
  try {
    made = await shell.mod.makeKey();
    took = await storeTake(shell, place);
  } finally { shell.done(); }
  const now = fs.existsSync(keyAt) ? Sign.readKeyFile(keyAt) : null;
  const aside = replacedBeside(keyAt);
  const restored = {
    back: !!took && took.plan === "adopt" && took.took && !!now && now.public === carried.public,
    aside: aside.length === 1 && !!aside[0].read && !!made && aside[0].read.public === made.public && aside[0].read.kept === Sign.OS_WRAP,
    kept: aside.length === 1,
  };
  const spent = await open("spent");
  const spentAt = path.join(lab, "spent", "signing-key.json");
  let spentMade = null, over = null;
  try {
    spentMade = await spent.mod.makeKey();
    await spent.ask("studio:team-exports", path.join(lab, "spent", "Etiuda Studio", "nowhere"), true);
    over = await storeTake(spent, place);
  } finally { spent.done(); }
  const spentNow = fs.existsSync(spentAt) ? Sign.readKeyFile(spentAt) : null;
  const stayed = {
    /* MOVED (B1b): was refused, the restore's "This Studio keeps another signing key, so the copy was not restored." */
    refused: !!over && over.plan === "apart" && !over.took && !over.unspent,
    key: !!spentMade && !!spentNow && spentNow.public === spentMade.public,
    noAside: replacedBeside(spentAt).length === 0,
  };
  check(Object.keys(restored).every((k) => restored[k] === true) && Object.keys(stayed).every((k) => stayed[k] === true),
    "h2d a key made with Make a signing key, which has signed nothing and made no relay space, is copied aside and the team key the person's"
    + " store carries takes its place; a key handed out to sign stays and the store's key stands apart (MOVED (B1b): was \"... is set aside"
    + " and the team key's backup is restored; a key handed out to sign stays\"): "
    + JSON.stringify({ restored, stayed, took: took && took.plan, over: over && over.plan }));
};

/* Profile B, with its own user data, publishes a relay project. The edition is written into B's mirror and goes up the relay.
   A then publishes again, into A's own mirror. The shared project.json keeps the folder A wrote. */
/* REMOVALS ON A LEAD'S TWO COMPUTERS (the ruling), driven through two shells on one signing key, kept by
   the operating system, and one relay. A: a relay team made by the shell, desks D1 and D2 on its roster with wraps of key 1 and the
   recovery copy. B: a second computer with that key and the project folder. Neither reads the other's mirror: each is moved aside
   while the other runs, as two computers' own folders are. */
/* The removals a Studio keeps waiting, or none where it keeps none (the red base). */
const removalsOfAny = (file, team) => (typeof K.removalsOf === "function" ? K.removalsOf(file, team) : []);
async function rsroWorld(tag, o) {
  const third = !(o && o.third === false), bare = !!(o && o.bare);
  const world = await relayWorld(), lab = labDir("relay-" + tag);
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay");
  signedIn(R.ud);
  /* MOVED (B1b): "backupKey", "readBackup" and "openBackup" left the list with the key's backup copy. */
  const verbs = ["teamFacts", "teamKeyBack", "teamKeyFromFile", "openProject", "startRelayTeam", "chooseTeam", "undoRelayTeam", "publishProject", "desksFor", "removeMember", "listProjects",
    "resealAside", "resealBehind", "signTeamAgain", "addCard", "setTeamName", "setTeamExports", "setTeamSharing", "endLedTeam", "readAllTeams"];
  const failing = new Set((o && Array.isArray(o.failOnce)) ? o.failOnce : []), failed = [];
  const threadOf = (verb, ...a) => {
    if (failing.has(verb)) { failing.delete(verb); failed.push(verb); throw new Error("refused by the leg (" + verb + ", its first call)"); }
    return verbs.includes(verb) && typeof R.S[verb] === "function" ? R.S[verb](...a) : {};
  };
  const tA = world.transport(tag + "-a"), tB = world.transport(tag + "-b");
  const passB = !!(o && o.passB);
  let shellA = await loadStudioShell(R.ud, { relay: tA, env: R.env, thread: threadOf });
  let rec = null;
  try {
    await (bare ? shellA.ask("studio:team-new") : madeWithCatalog(shellA, R.proj));
    rec = K.relayTeams(R.teamsFile)[0] || null;
    if (rec) await until(() => !!world.store(rec.rt) && !!world.store(rec.rt).get("team"), 20000);
    await shellSettled(shellA);
  } finally { shellA.done(); }
  if (!rec) throw new Error("profile A did not make the relay team");
  const place = bare ? rec.team : R.proj; /* a team with no catalog is named by its own id */
  const mirrorA = rec.folder, k1 = Buffer.from(K.teamKeysOf(R.teamsFile, R.vault)[rec.team][1]);
  const D1 = deskKeys(), D2 = deskKeys(), D3 = deskKeys();
  /* The roster: D1, D2 and D3, each with a wrap of key 1, the recovery copy kept, signed by the lead as a team write is. */
  const h = await heldTeam(mirrorA, { key: R.keyAt });
  let team = h.team;
  for (const d of third ? [D1, D2, D3] : [D1, D2]) {
    team = withDesk(team, { id: d.keyId, key: d.pub, box: d.box.pub });
    team.roster.find((e) => e.desk.id === d.keyId).wrap = Engine.hpkeRules().wrapTeamKey(k1, d.box.pub, rec.team, team.epoch, d.keyId);
  }
  team = withRecovery(team, k1, recoveryOf(R.keyAt, labSecret(R.keyAt)));
  await writeTeam(mirrorA, team, { key: R.keyAt, passphrase: labSecret(R.keyAt) });
  shellA = await loadStudioShell(R.ud, { relay: tA, env: R.env, thread: threadOf });
  try { await shellA.ask("studio:desks", place); await shellSettled(shellA); } finally { shellA.done(); }
  const udB = path.join(lab, "b", "ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  /* `passB`: the first computer's key, its lead box included, wrapped under a passphrase and put in the key's place on the second, a key
     file this Studio cannot open. MOVED (B1b): was "the first computer's backup copy, made now under a passphrase (studio:key-backup), put in
     the key's place on the second and not restored"; the copy is the same file, made here as backupKey made it (src/sign.mjs passphraseFile
     over the opened key). Otherwise the lead's key file as the first computer holds it now, its lead box included. */
  if (passB) {
    fs.writeFileSync(keyAtB, JSON.stringify(passphraseFile(R.S.storeCopy(R.keyAt, labSecret(R.keyAt), {}).copy, PASS), null, 1) + "\n");
    /* The passphrase file is made so on purpose (rsos). */
    namePassphraseFile(keyAtB);
  } else fs.copyFileSync(R.keyAt, keyAtB);
  granted(keyAtB, R.made.public);
  signedIn(udB);
  const teamsFileB = K.teamsFile(udB);
  const envB = { STUDIO_PROJECTS: path.dirname(R.proj), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  /* B's first look, while it shares A's disk: it learns the team, its key 1 and its own mirror (rs2comp). */
  let shellB = await loadStudioShell(udB, { relay: tB, env: envB, thread: threadOf });
  try { await shellB.ask("studio:desks", R.proj); await shellSettled(shellB); } finally { shellB.done(); }
  const recB = K.relayTeams(teamsFileB)[0] || null;
  const mirrorB = recB ? recB.folder : "";
  const mirrorBNow = () => { const r = K.relayTeams(teamsFileB)[0]; return r ? r.folder : ""; };
  const away = (dir) => { if (fs.existsSync(dir)) fs.renameSync(dir, dir + "-away"); };
  const back = (dir) => { if (fs.existsSync(dir + "-away")) fs.renameSync(dir + "-away", dir); };
  const s = { teamId: rec.team, rt: rec.rt, lead: { keyId: R.made.keyId, public: R.made.public } };
  const epochIn = async (dir, key) => { try { const t = (await heldTeam(dir, { key })).team; return t ? { epoch: t.epoch, ids: t.roster.map((e) => e.desk.id) } : null; } catch { return null; } };
  const keysB = () => Object.keys((K.teamKeysOf(teamsFileB, shellVault()) || {})[rec.team] || {}).map(Number).sort();
  const keysA = () => Object.keys((K.teamKeysOf(R.teamsFile, R.vault) || {})[rec.team] || {}).map(Number).sort();
  const relayEpoch = () => { const t = world.store(rec.rt) && world.store(rec.rt).get("team"); return t ? t.epoch : null; };
  const seqNow = () => (world.store(rec.rt).get("seq") || 0);
  const uploadsAfter = (seq) => world.store(rec.rt).dump().map(([k, v]) => [k, JSON.parse(v)])
    .filter(([k, v]) => k.startsWith("blob:") && v.seq > seq && !v.place).map(([, v]) => v.epoch);
  /* A shell of A or B for one step, the other's mirror moved aside. */
  const onA = async (fn) => { const mb = mirrorBNow(); if (mb) away(mb); const sh = await loadStudioShell(R.ud, { relay: tA, env: R.env, thread: threadOf });
    try { return await fn(sh); } finally { sh.done(); if (mb) back(mb); } };
  /* A's shell over another transport (a leg's wrap of tA). */
  const onAWith = async (t, fn) => { const mb = mirrorBNow(); if (mb) away(mb); const sh = await loadStudioShell(R.ud, { relay: t, env: R.env, thread: threadOf });
    try { return await fn(sh); } finally { sh.done(); if (mb) back(mb); } };
  const onB = async (fn) => { away(mirrorA); const sh = await loadStudioShell(udB, { relay: tB, env: envB, thread: threadOf });
    try { return await fn(sh); } finally { sh.done(); back(mirrorA); } };
  return { failed, world, lab, R, rec, place, s, D1, D2, D3, k1, mirrorA, mirrorB, mirrorBNow, onAWith, teamsFileB, keyAtB, udB, tA, tB, epochIn, keysA, keysB, relayEpoch, seqNow, uploadsAfter, onA, onB };
}
/* The ordinary online removal: A removes D2; B, online, holding only key 1, reaches the epoch-2 file by its own line, takes key 2 from its
   recovery copy by itself, and publishes at epoch 2. */
LEGS.rsro1 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro1"); } catch (e) { check(false, "rsro1 the lab did not stand: " + (e && e.stack || e)); return; }
  const before = { b: await w.epochIn(w.mirrorB, w.keyAtB), keysB: w.keysB() };
  const removed = await w.onA(async (sh) => { const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true); await shellSettled(sh); return r; });
  const atA = { a: await w.epochIn(w.mirrorA, w.R.keyAt), relay: w.relayEpoch(), keysA: w.keysA() };
  const seq0 = w.seqNow();
  const atB = await w.onB(async (sh) => {
    await sh.ask("studio:desks", w.R.proj); await shellSettled(sh);
    const out = { b: await w.epochIn(w.mirrorB, w.keyAtB), keysB: w.keysB() };
    out.pub = await sh.ask("studio:publish", w.R.proj, { notes: "From the second computer after the removal." });
    await shellSettled(sh);
    out.said = sh.said.filter((l) => /waits|refused|epoch/i.test(l)).slice(-3);
    return out;
  });
  const ups = w.uploadsAfter(seq0);
  const ok = {
    start: !!before.b && before.b.epoch === 1 && JSON.stringify(before.keysB) === "[1]",
    moved: !!removed && !removed.error && removed.removed === w.D2.keyId && !!atA.a && atA.a.epoch === 2 && atA.relay === 2,
    reached: !!atB.b && atB.b.epoch === 2 && atB.b.ids.indexOf(w.D2.keyId) < 0 && atB.keysB.indexOf(2) >= 0,
    published: !!atB.pub && !atB.pub.error && !atB.pub.refused && ups.length >= 1 && ups.every((e) => e === 2),
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsro1 a lead removes a desk on one computer; the lead's other computer, online and holding only key 1, reaches the epoch-2 team file by its own line, takes key 2 from its recovery copy by itself, and publishes at epoch 2: "
    + JSON.stringify({ ok, before, removed: removed && { removed: removed.removed, error: removed.error || null }, atA, atB: { b: atB.b, keysB: atB.keysB, pub: atB.pub && { error: atB.pub.error || null, refused: atB.pub.refused || null }, said: atB.said }, uploads: ups }));
};
/* A Remove pressed on a computer that is behind, or offline, waits: no key is made, the Desks screen names it, and once that computer is
   in step it is applied on top of the newest file by itself, so both removals stand and nothing is undone. */
/* rsro2 with D3 on the roster; rsro3 without it, so B's removal takes off the last desk: A reaches epoch 3 through the lead's own line,
   the one line left. */
LEGS.rsro2 = async () => rsroBehind("rsro2", true);
LEGS.rsro3 = async () => rsroBehind("rsro3", false);
async function rsroBehind(tag, third) {
  let w = null;
  try { w = await rsroWorld(tag, { third }); } catch (e) { check(false, tag + " the lab did not stand: " + (e && e.stack || e)); return; }
  const left = third ? [w.D3.keyId] : [];
  /* A removes D2 (epoch 2). */
  await w.onA(async (sh) => { await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true); await shellSettled(sh); });
  /* B, offline, removes D1: it waits. */
  w.tB.down = true;
  const offline = await w.onB(async (sh) => {
    const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D1.keyId, true);
    return { r: r && { pending: r.pending || null, removed: r.removed, error: r.error || null, waiting: r.removalsWaiting || null },
      keysB: w.keysB(), b: await w.epochIn(w.mirrorB, w.keyAtB) };
  });
  w.tB.down = false;
  /* B back: it catches up and applies the waiting removal by itself. */
  const later = await w.onB(async (sh) => {
    await sh.ask("studio:desks", w.R.proj); await shellSettled(sh);
    await sh.ask("studio:desks", w.R.proj); await shellSettled(sh);
    return { b: await w.epochIn(w.mirrorB, w.keyAtB), waiting: removalsOfAny(w.teamsFileB, w.rec.team).map((x) => x.desk),
      keyPending: (typeof K.pendingEpochsOf === "function" ? K.pendingEpochsOf(w.teamsFileB)[w.rec.team] : null) || [] };
  });
  const relayFile = await w.onA(async (sh) => { await sh.ask("studio:desks", w.R.proj); await shellSettled(sh); return w.epochIn(w.mirrorA, w.R.keyAt); });
  const ok = {
    waited: !!offline.r && offline.r.pending === w.D1.keyId && !offline.r.error && Array.isArray(offline.r.waiting) && offline.r.waiting.some((x) => x.desk === w.D1.keyId)
      && offline.keysB.every((e) => e <= 1),
    applied: !!later.b && later.b.epoch === 3 && JSON.stringify(later.b.ids) === JSON.stringify(left) && later.waiting.length === 0 && later.keyPending.length === 0,
    stands: !!relayFile && relayFile.epoch === 3 && JSON.stringify(relayFile.ids) === JSON.stringify(left) && w.relayEpoch() === 3,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    tag + " a Remove pressed while the computer is behind and offline waits, with no key made and the removal named on the Desks screen, and once in step it is applied on top of the other computer's removal as epoch 3, so the relay's file, read back on the first computer, names "
    + (third ? "D3 alone" : "no desk, the first reaching it through the lead's own line") + ": "
    + JSON.stringify({ ok, offline, later, relayFile, relay: w.relayEpoch() }));
}

/* A second computer whose signing key in place is a passphrase-wrapped copy of the lead's key, which it cannot open (the restore route,
   the ruling and the lead engineer's): it holds no seat, so it is stopped, it follows nothing, and its door says the key does not open.
   MOVED (B1b): was "A second computer whose signing key is its backup copy put in place and not restored ...: it follows nothing, and its
   Desks screen says the key must be restored here".
   RETIRED (B1b, the key screens go: the restore and its passphrase went, and the person's store takes no key over one of the same public
   half, src/lead-store.cjs planOf "rows"): rsro4's halves "restored through studio:key-restore, which asks the backup's passphrase that
   one time, it catches up by itself, through the lead's own copy, and publishes at the new epoch, never at the old one". A computer that
   catches up by itself through the lead's own copy and publishes at the new epoch is rsro1's. */
LEGS.rsro4 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro4", { passB: true }); } catch (e) { check(false, "rsro4 the lab did not stand: " + (e && e.stack || e)); return; }
  await w.onA(async (sh) => { await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true); await shellSettled(sh); });
  const before = await w.onB(async (sh) => {
    const d = await sh.ask("studio:desks", w.R.proj); await shellSettled(sh);
    const door = await sh.ask("studio:licence");
    return { said: (d && d.error) || "", why: (door && door.licence && door.licence.unseated) || "", keysB: w.keysB(), mirror: !!w.mirrorBNow() };
  });
  const ok = {
    stopped: before.said === STOPPED_SAID && before.why === "key" && before.keysB.indexOf(2) < 0,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsro4 a second computer whose signing key in place is a passphrase copy it cannot open is stopped, follows nothing, and its door says the key does not open"
    + " (MOVED (B1b): was \"a second computer whose signing key is its backup copy, not restored, follows nothing and says the key must be"
    + " restored here; restored once, it catches up to epoch 2 by itself and publishes at epoch 2, never at 1\"): "
    + JSON.stringify({ ok, before }));
};

/* THE RACE (the ruling on the test architect's pZeta run 7). B removes D1 and its file goes up; A, its catch-up not yet
   showing B's file, removes D2 in step, and its move is refused as a fork. Until A's removal stands at the relay, D2 stays in the member
   list A shows, marked waiting, in the reply (removed null, pending D2) and on a look (the word, relayed by
   The lead engineer). Then A's next start, left alone with no ask of any kind, re-applies the removal on top of B's file by itself
   (the relay's file names D3 alone), and only then does D2 leave the list. Moved (the test architect's read): the syncs were up to
   eight Desks asks, each bringing the removal back, so "no press" was not proved; the reply's removed and the list shown were not read. */
LEGS.rsro5 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro5"); } catch (e) { check(false, "rsro5 the lab did not stand: " + (e && e.stack || e)); return; }
  const cut = w.seqNow();
  await w.onB(async (sh) => { await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D1.keyId, true); await shellSettled(sh); });
  /* A's listing hides what the relay took after `cut` while `hide` holds: B's file arrives just after A's catch-up. */
  let hide = true;
  const tHide = Object.assign({}, w.tA, { request: async (method, url, headers, body) => {
    const r = await w.tA.request(method, url, headers, body);
    if (!hide || method !== "GET" || !/\/since\/\d+/.test(String(url)) || !r || r.status !== 200) return r;
    let list = null;
    try { list = JSON.parse(Buffer.from(r.bytes).toString("utf8")); } catch { return r; }
    if (!Array.isArray(list)) return r;
    return Object.assign({}, r, { bytes: Buffer.from(JSON.stringify(list.filter((e) => !(e && e.seq > cut))), "utf8") });
  } });
  const D2 = w.D2.keyId;
  const shown = (t) => (t && Array.isArray(t.roster) ? t.roster.filter((m) => m && m.id === D2).map((m) => (m.waiting === true ? "waiting" : "plain")) : []);
  const raced = await w.onAWith(tHide, async (sh) => {
    const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, D2, true);
    const d = await sh.ask("studio:desks", w.R.proj);
    return { reply: r && { removed: r.removed === undefined ? "absent" : r.removed, pending: r.pending || null, error: r.error || null,
      waiting: (r.removalsWaiting || []).map((x) => x.desk), d2: shown(r.team) },
      look: d && { waiting: (d.removalsWaiting || []).map((x) => x.desk), d2: shown(d.team) } };
  });
  hide = false;
  /* A's next start: Studio's own sync, no ask, waited on until the relay's file moves and nothing waits; then one look. */
  const after = await w.onA(async (sh) => {
    const stood = await until(() => w.relayEpoch() === 3 && removalsOfAny(w.R.teamsFile, w.rec.team).length === 0, 30000).catch(() => false);
    await shellSettled(sh).catch(() => {});
    const a = await w.epochIn(w.mirrorA, w.R.keyAt);
    const d = await sh.ask("studio:desks", w.R.proj);
    return { stood: !!stood, a, waiting: removalsOfAny(w.R.teamsFile, w.rec.team).map((x) => x.desk),
      look: d && { waiting: (d.removalsWaiting || []).map((x) => x.desk), d2: shown(d.team) } };
  });
  const ok = {
    replyWaiting: !!raced.reply && raced.reply.removed === null && raced.reply.pending === D2 && !raced.reply.error
      && raced.reply.waiting.indexOf(D2) >= 0 && JSON.stringify(raced.reply.d2) === "[\"waiting\"]",
    lookWaiting: !!raced.look && raced.look.waiting.indexOf(D2) >= 0 && JSON.stringify(raced.look.d2) === "[\"waiting\"]",
    reapplied: after.stood && !!after.a && after.a.epoch === 3 && JSON.stringify(after.a.ids) === JSON.stringify([w.D3.keyId])
      && w.relayEpoch() === 3 && after.waiting.length === 0,
    leftList: !!after.look && after.look.waiting.length === 0 && after.look.d2.length === 0,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    "rsro5 the race: A's removal refused as a fork keeps D2 in the member list, marked waiting, in the reply (removed null) and on a look; A's next start, with no ask, applies it again on top of B's file, the relay's file naming D3 alone, and only then D2 leaves the list: "
    + JSON.stringify({ ok, raced, after, relay: w.relayEpoch() }));
};
/* WHAT THE LICENCE SERVICE IS TOLD, in a world of rsroWorld's: `told`, each person/withdraw that names the team, as the person it names, in order,
   answered ok (unless `down`), over A's transport; everything else goes on as before. `seats` writes A's seat book, `unseat` empties it, as a look
   made after the desks have left the file does. */
function serviceTold(w) {
  const told = [], s = { down: false };
  const t = Object.assign({}, w.tA, { request: async (method, url, headers, body) => {
    if (!/\/v1\/person\/withdraw$/.test(String(url))) return w.tA.request(method, url, headers, body);
    if (s.down) throw new Error("the lab's licence service is not reached");
    const b = JSON.parse(Buffer.from(body).toString("utf8"));
    if (b.team === w.rec.team) told.push(b.person);
    return { status: 200, bytes: Buffer.from('{"ok":true}'), header: () => null };
  } });
  const book = path.join(w.R.ud, "desk-seats.json"), write = (desks) => fs.writeFileSync(book, JSON.stringify({ [w.rec.team]: { desks } }, null, 1) + "\n");
  return Object.assign(s, { told, on: (fn) => w.onAWith(t, fn), seats: (by) => write(Object.fromEntries(Object.entries(by).map(([d, seat]) => [d, { seat }]))), unseat: () => write({}),
    entry: (p) => { try { return (JSON.parse(fs.readFileSync(path.join(w.R.ud, "team-people.json"), "utf8"))[w.rec.team] || {})[p] || null; } catch { return null; } } });
}
/** The shell's passes to the service, waited out. */
const serviceSettled = async (sh) => { for (let i = 0; i < 200; i++) { const p = sh.mod.withdrawNow(); if (!p) return; await p; } };
/* A PERSON ON TWO COMPUTERS, REMOVED WHILE THIS ONE IS OFFLINE (the test architect's rstau3; Remove takes the person off on all
   their computers, decision 27, and a removal waits until this computer is in step, the ruling). The seat book names
   D1 and D2 for one person; Remove of D1 offline keeps both waiting, both shown marked waiting, no key made; A's next start online,
   with no ask, takes both off, and the relay's file names D3 alone. rsro8c, its control: the same press online takes both off at once. */
LEGS.rsro8 = async () => rsroPerson("rsro8", true);
LEGS.rsro8c = async () => rsroPerson("rsro8c", false);
async function rsroPerson(tag, offline) {
  let w = null;
  try { w = await rsroWorld(tag); } catch (e) { check(false, tag + " the lab did not stand: " + (e && e.stack || e)); return; }
  const seat = crypto.randomBytes(32).toString("hex"), D1 = w.D1.keyId, D2 = w.D2.keyId;
  const L = serviceTold(w);
  L.seats({ [D1]: seat, [D2]: seat });
  const both = JSON.stringify([D1, D2].sort());
  const marked = (t) => (t && Array.isArray(t.roster) ? t.roster.filter((m) => m && m.waiting === true).map((m) => m.id).sort() : []);
  if (offline) w.tA.down = L.down = true;
  const pressed = await L.on(async (sh) => {
    const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, D1, true);
    await shellSettled(sh).catch(() => {});
    await serviceSettled(sh);
    return { reply: r && { removed: r.removed === undefined ? "absent" : r.removed, pending: r.pending || null, error: r.error || null,
      waiting: (r.removalsWaiting || []).map((x) => x.desk).sort(), marked: marked(r.team) },
      intents: removalsOfAny(w.R.teamsFile, w.rec.team).map((x) => x.desk).sort(), keysA: w.keysA(), relay: w.relayEpoch() };
  });
  const early = L.told.length;
  w.tA.down = L.down = false;
  if (offline) L.unseat();
  const later = offline ? await L.on(async (sh) => {
    const stood = await until(() => w.relayEpoch() >= 2 && removalsOfAny(w.R.teamsFile, w.rec.team).length === 0, 30000).catch(() => false);
    await shellSettled(sh).catch(() => {});
    await serviceSettled(sh);
    return { stood: !!stood, relay: w.relayEpoch(), intents: removalsOfAny(w.R.teamsFile, w.rec.team).map((x) => x.desk) };
  }) : null;
  const file = await w.epochIn(w.mirrorA, w.R.keyAt);
  const onlyD3 = !!file && JSON.stringify(file.ids) === JSON.stringify([w.D3.keyId]);
  const ok = offline ? {
    waits: !!pressed.reply && pressed.reply.removed === null && pressed.reply.pending === D1 && !pressed.reply.error
      && JSON.stringify(pressed.reply.waiting) === both && JSON.stringify(pressed.intents) === both && pressed.relay === 1
      && pressed.keysA.every((e) => e <= 1),
    bothShown: !!pressed.reply && JSON.stringify(pressed.reply.marked) === both,
    bothOff: !!later && later.stood && later.intents.length === 0 && onlyD3 && w.relayEpoch() >= 2,
    told: early === 0 && L.told.length > 0 && L.told.every((p) => p === seat) && Number.isFinite((L.entry(seat) || {}).ackAt),
  } : {
    told: L.told.length > 0 && L.told.every((p) => p === seat) && Number.isFinite((L.entry(seat) || {}).ackAt),
    bothOff: !!pressed.reply && !pressed.reply.error && !pressed.reply.pending && !!pressed.reply.removed && pressed.intents.length === 0
      && onlyD3 && w.relayEpoch() === 3,
  };
  check(Object.keys(ok).every((k) => ok[k]),
    tag + (offline
      ? " a person on two computers removed while this computer is offline: both removals wait, both shown marked waiting, no key made; once online, with no ask, both come off, the relay's file names D3 alone and the licence service is told of the person, whom the seat book no longer names: "
      : " (the control) the same press online takes both of the person's computers off at once, the relay's file names D3 alone and the licence service is told: ")
    + JSON.stringify({ ok, pressed, later, file, relay: w.relayEpoch(), told: L.told.length, entry: L.entry(seat) }));
}
/* A REMOVAL FROM A TEAM WITH NO CATALOG IS ANY OTHER TEAM'S. Ada is on D1 and D2, Cy on D3. Pressed online, then offline and made at the next
   start with nobody pressing, on a team with a catalog and on one with none: the relay's file, the leader's record of each computer and its person,
   what the licence service is told, and what is kept of each person come out the same. A computer of Ada's never seen before is held by the record.
   End is refused while someone is left and goes through once nobody is. */
LEGS.rsro15 = async () => {
  const Ada = "a1".repeat(32), Cy = "c3".repeat(32), next = "k-" + "9e".repeat(8), out = {}, more = {};
  for (const bare of [false, true]) {
    const tag = bare ? "rsro15b" : "rsro15";
    let w = null;
    try { w = await rsroWorld(tag, { bare }); } catch (e) { check(false, tag + " the lab did not stand: " + (e && e.stack || e)); return; }
    const team = w.rec.team, name = new Map([[w.D1.keyId, "D1"], [w.D2.keyId, "D2"], [w.D3.keyId, "D3"]]), L = serviceTold(w);
    L.seats({ [w.D1.keyId]: Ada, [w.D2.keyId]: Ada, [w.D3.keyId]: Cy });
    fs.writeFileSync(path.join(w.R.ud, "team-people.json"), JSON.stringify({ [team]: { [Ada]: { via: "admit", at: 1 }, [Cy]: { via: "admit", at: 1 } } }) + "\n");
    const kept = (p) => { const e = L.entry(p) || {}; return { via: e.via || "", removed: Number.isFinite(e.removed), told: Number.isFinite(e.ackAt) || Object.keys(e).sort().join() }; };
    const record = () => Object.entries(K.removedOf(w.R.teamsFile, team)).map(([d, r]) => [name.get(d), r.person || "", Number.isFinite(r.epoch), Number.isFinite(r.service), r.key === d.slice(2) || !!r.key]).sort();
    const file = async () => { const f = await w.epochIn(w.mirrorA, w.R.keyAt); return f && { epoch: f.epoch, ids: f.ids.map((d) => name.get(d)) }; };
    const s = {}, ends = [];
    w.tA.answer = async (method, url) => (/\/team\/end$/.test(url) ? (ends.push(1), { status: 200, bytes: Buffer.from('{"ok":true}'), header: () => null }) : null);
    s.online = await L.on(async (sh) => {
      if (bare) more.held = String((await sh.ask("studio:team-end", team) || {}).error || "");
      const r = await sh.ask("studio:member-remove", w.place, team, w.D1.keyId, true); await shellSettled(sh); await serviceSettled(sh);
      return { error: (r && r.error) || null, removed: name.get(r && r.removed) || null, gone: ((r && r.gone) || []).map((d) => name.get(d)), roster: ((r && r.team && r.team.roster) || []).map((m) => name.get(m.id)) }; });
    s.file = await file(); s.relay = w.relayEpoch(); s.told = L.told.slice(); s.ada = kept(Ada); s.record = record();
    s.next = K.removalsOn(K.removedOf(w.R.teamsFile, team), next, Ada).length;
    L.told.length = 0; w.tA.down = L.down = true;
    s.offline = await L.on(async (sh) => { const r = await sh.ask("studio:member-remove", w.place, team, [w.D3.keyId], true); await shellSettled(sh).catch(() => {});
      return { error: (r && r.error) || null, removed: r && r.removed, waits: removalsOfAny(w.R.teamsFile, team).map((x) => name.get(x.desk)), timed: removalsOfAny(w.R.teamsFile, team).every((x) => Number.isFinite(x.service)), marked: ((r && r.team && r.team.roster) || []).filter((m) => m.waiting).map((m) => name.get(m.id)) }; });
    w.tA.down = L.down = false;
    s.later = await L.on(async (sh) => { const stood = await until(() => w.relayEpoch() > s.relay && !removalsOfAny(w.R.teamsFile, team).length, 30000).catch(() => false);
      await shellSettled(sh).catch(() => {}); await serviceSettled(sh);
      const r = { stood: !!stood, file: await file(), told: L.told.slice(), cy: kept(Cy), record: record() };
      if (bare) more.end = await sh.ask("studio:team-end", team).then((x) => (x && x.ended === team ? "ended" : x && x.error));
      if (bare) await until(() => ends.length > 0, 5000).catch(() => false);
      return r; });
    out[bare ? "bare" : "catalog"] = s;
  }
  const b = out.bare, ok = { same: JSON.stringify(out.bare) === JSON.stringify(out.catalog),
    online: !b.online.error && b.online.gone.sort().join() === "D1,D2" && b.file.ids.join() === "D3" && b.relay === b.file.epoch && b.told.length > 0 && b.told.every((p) => p === Ada) && b.ada.removed && b.record.map((r) => r[0] + r[1]).join() === "D1,D2" + Ada, /* the first of her two went while she was still on by the other */
    held: b.next > 0, waits: b.offline.removed === null && b.offline.waits.join() === "D3" && b.offline.marked.join() === "D3",
    later: b.later.stood && b.later.file.ids.length === 0 && b.later.told.length > 0 && b.later.told.every((p) => p === Cy) && b.later.cy.removed && b.later.record.length === 3,
    refused: more.held.startsWith("The team was not ended. It has members"), ended: more.end === "ended" };
  check(Object.values(ok).every(Boolean), "rsro15 a removal from a team with no catalog, pressed online or made later by itself, is any other team's: the person off the relay's file, on the leader's record and off the service alike, their next computer"
    + " held by the record; and the team can be ended once nobody is left, not before: " + JSON.stringify({ ok, more, out: ok.same ? b : out }).replace(/([0-9a-f]{2})\1{31}/g, "$1"));
};
/* SOMEONE ON THE TEAM WITH NO COMPUTER ON IT. Cy was admitted here, Eve is named on the team by the service alone, Ada is on D1 and Dan on D3. Offline
   nothing changes. Cy is taken off alone, then Eve beside D1, then Dan, whose computer the page had not seen, by pseudonym. Each is off the service and on the
   record the leader's two computers share, which holds a computer of theirs never seen before; the list then only offers them again. */
LEGS.rsro16 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro16"); } catch (e) { check(false, "rsro16 the lab did not stand: " + (e && e.stack || e)); return; }
  const Ada = "a1".repeat(32), Cy = "c3".repeat(32), Dan = "d4".repeat(32), Eve = "e5".repeat(32), who = { [Ada]: "Ada", [Cy]: "Cy", [Dan]: "Dan", [Eve]: "Eve" };
  const team = w.rec.team, next = "k-" + "9e".repeat(8), L = serviceTold(w), sent = [], S = {};
  L.seats({ [w.D1.keyId]: Ada, [w.D2.keyId]: "b2".repeat(32), [w.D3.keyId]: Dan });
  fs.writeFileSync(path.join(w.R.ud, "team-people.json"), JSON.stringify({ [team]: { [Ada]: { via: "admit", at: 1 }, [Cy]: { via: "admit", at: 1 }, [Dan]: { via: "admit", at: 1 } } }) + "\n");
  const listed = Object.entries(who).map(([person, name]) => Object.assign({ person, signedIn: "2026-11-11", name, address: name.toLowerCase() + "@example.test" }, name === "Eve" ? { team, placed: 5, seated: true } : {}));
  w.tA.answer = async (method, url, headers, body) => {
    if (!/\/v1\//.test(String(url))) return null;
    let b = {};
    try { b = JSON.parse(Buffer.from(body || "{}").toString("utf8")) || {}; } catch { b = {}; /* a sealed file */ }
    if (Array.isArray(b.removed)) sent.push(...b.removed);
    return /\/person\/list$/.test(url) ? { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: listed.map((p) => (eveOff ? Object.assign({}, p, { team: undefined }) : p)), asks: [], invites: [] })), header: () => null } : null;
  };
  let eveOff = false;
  const names = (l) => (l || []).filter(Boolean).map((p) => who[typeof p === "string" ? p : p.person] || p).sort().join();
  const ids = async () => (await w.epochIn(w.mirrorA, w.R.keyAt)).ids.map((d) => ({ [w.D1.keyId]: "D1", [w.D2.keyId]: "D2", [w.D3.keyId]: "D3" })[d]).join();
  const off = (p) => K.removalsOn(K.removedOf(w.R.teamsFile, team), next, p).length > 0, gone = (p) => Number.isFinite((L.entry(p) || {}).removed);
  const act = (sh, row) => sh.ask("studio:member-remove", w.place, team, row, true);
  S.first = await L.on(async (sh) => { const r = await sh.ask("studio:people-list", w.place); await shellSettled(sh); return { away: names(r.away), facts: ((r.away || [])[0] || {}).removal || null, error: r.error || r.reason || null }; });
  w.tA.down = L.down = true;
  S.offline = await L.on(async (sh) => { const r = await act(sh, Cy); await shellSettled(sh).catch(() => {}); return { refused: !!(r && r.error), kept: !gone(Cy) && !off(Cy) }; });
  w.tA.down = L.down = false;
  S.one = await L.on(async (sh) => { const r = await act(sh, Cy); await shellSettled(sh); await serviceSettled(sh); return { error: r.error || null, removed: names([].concat(r.removed)), told: names(L.told), ids: await ids(), off: off(Cy), gone: gone(Cy) }; });
  L.told.length = 0;
  S.two = await L.on(async (sh) => { await sh.ask("studio:people-list", w.place); const r = await act(sh, [Eve, w.D1.keyId]); await shellSettled(sh); await serviceSettled(sh); return { error: r.error || null, told: names([...new Set(L.told)]), ids: await ids(), off: [Eve, Ada].every(off), gone: [Eve, Ada].every(gone) }; });
  L.told.length = 0; eveOff = true; /* as the service answers once it has taken her off */
  S.joined = await L.on(async (sh) => { const r = await act(sh, Dan); await shellSettled(sh); await serviceSettled(sh); return { error: r.error || null, told: names([...new Set(L.told)]), ids: await ids(), off: off(Dan), gone: gone(Dan) }; });
  S.after = await L.on(async (sh) => { const r = await sh.ask("studio:people-list", w.place); await shellSettled(sh); return { away: names(r.away), offered: names(r.people), gone: [Ada, Cy, Dan, Eve].every(gone) }; });
  await w.onB(async (sh) => { await sh.ask("studio:desks", w.R.proj); await shellSettled(sh); });
  S.other = [Ada, Cy, Dan, Eve].every((p) => K.removalsOn(K.removedOf(w.teamsFileB, team), next, p).length > 0);
  S.sent = sent.filter((x) => who[typeof x === "string" ? x : x && x.key]).length;
  const ok = { listed: S.first.away === "Cy,Eve" && !!S.first.facts && S.first.facts.computers === 0, offline: S.offline.refused && S.offline.kept,
    one: !S.one.error && S.one.removed === "Cy" && S.one.told === "Cy" && S.one.ids === "D1,D2,D3" && S.one.off && S.one.gone,
    beside: !S.two.error && S.two.told === "Ada,Eve" && S.two.ids === "D2,D3" && S.two.off && S.two.gone, joined: !S.joined.error && S.joined.told === "Dan" && S.joined.ids === "D2" && S.joined.off && S.joined.gone,
    stays: S.after.away === "" && S.after.gone && S.after.offered === "Ada,Cy,Dan,Eve", other: S.other, sent: S.sent === 0 };
  check(Object.values(ok).every(Boolean), "rsro16 someone on the team with no computer on it, admitted here or named by the service, is listed and taken off by their pseudonym alone or beside a computer, with any computer that joined meanwhile:"
    + " off the service, on the record both the leader's computers hold, and only offered again after; offline nothing changes: " + JSON.stringify({ ok, S }));
};
/* A REMOVAL WITH NO COMPUTER IN IT IS DONE ONLY ONCE THE RELAY HOLDS THE LEADER'S RECORD OF IT. Cy's record is not written at the press; Eve's is written and the relay
   refuses it. Each is answered and shown as waiting, stands on no other computer, and is made by itself. */
LEGS.rsro18 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro18"); } catch (e) { check(false, "rsro18 the lab did not stand: " + (e && e.stack || e)); return; }
  const Ada = "a1".repeat(32), Cy = "c3".repeat(32), Eve = "e5".repeat(32), team = w.rec.team, id = (p) => "k-" + p.slice(0, 16), next = "k-" + "9e".repeat(8), S = {};
  const { landBeforeNextWrite } = await import(pathToFileURL(path.join(ROOT, "src", "team.mjs")).href);
  const book = JSON.stringify({ [team]: { desks: { [w.D1.keyId]: { seat: Ada }, [w.D2.keyId]: { seat: "b2".repeat(32) }, [w.D3.keyId]: { seat: "d4".repeat(32) } } } }), folk = JSON.stringify({ [team]: { [Cy]: { via: "admit", at: 1 }, [Eve]: { via: "admit", at: 1 } } });
  for (const ud of [w.R.ud, w.udB]) { fs.writeFileSync(path.join(ud, "desk-seats.json"), book); fs.writeFileSync(path.join(ud, "team-people.json"), folk); }
  const listed = [[Cy, "Cy"], [Eve, "Eve"]].map(([person, name]) => ({ person, signedIn: "2026-11-11", name, address: name.toLowerCase() + "@example.test" }));
  w.tA.answer = w.tB.answer = async (method, url) => (/\/person\/list$/.test(url) ? { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: listed, asks: [], invites: [] })), header: () => null }
    : /\/person\/withdraw$/.test(url) ? { status: 200, bytes: Buffer.from('{"ok":true}'), header: () => null } : null);
  let hold = false;
  const t = Object.assign({}, w.tA, { request: async (method, url, headers, body) => (hold && method === "PUT" ? { status: 503, bytes: Buffer.from('{"error":"held by the leg"}'), header: () => null } : w.tA.request(method, url, headers, body)) });
  const waits = () => K.removalsOf(w.R.teamsFile, team).map((x) => x.desk).join(), onB = (p) => K.removalsOn(K.removedOf(w.teamsFileB, team), next, p).length > 0;
  const said = (r, p) => ({ error: r.error || null, removed: r.removed, pending: [].concat(r.pending || []).join() === p, row: ((r.team && r.team.roster) || []).filter((m) => m.waiting === true).map((m) => m.id + m.name).join() });
  const made = () => until(() => !waits(), 30000).then(() => true, () => false);
  const lookB = (p) => w.onB(async (sh) => { await sh.ask("studio:desks", w.R.proj); await shellSettled(sh); const r = await sh.ask("studio:people-list", w.R.proj); await shellSettled(sh); return { record: onB(p), away: (r.away || []).map((x) => x.name).sort().join() }; });
  S.before = await lookB(Cy);
  S.unwritten = await w.onAWith(t, async (sh) => { await sh.ask("studio:people-list", w.place); await shellSettled(sh); landBeforeNextWrite(() => { throw new Error("the disk refused"); });
    const r = said(await sh.ask("studio:member-remove", w.place, team, Cy, true), Cy); const m = await made(); await shellSettled(sh); return { r, made: m }; });
  S.cy = await lookB(Cy);
  hold = true;
  S.held = await w.onAWith(t, async (sh) => { await sh.ask("studio:people-list", w.place); await shellSettled(sh); const r = said(await sh.ask("studio:member-remove", w.place, team, [Eve], true), Eve); await shellSettled(sh).catch(() => {}); return { r, waits: waits() === id(Eve) }; });
  S.eveHeld = await lookB(Eve);
  hold = false;
  S.later = await w.onAWith(t, async (sh) => { const m = await made(); await shellSettled(sh); const r = await sh.ask("studio:desks", w.place); await shellSettled(sh); return { made: m, rows: r.team.roster.length }; });
  S.eve = await lookB(Eve);
  const wait = (r, p, name) => !r.error && r.removed === null && r.pending && r.row === id(p) + name;
  const ok = { before: S.before.away === "Cy,Eve", unwritten: wait(S.unwritten.r, Cy, "Cy") && S.unwritten.made, cy: S.cy.record && S.cy.away === "Eve", held: wait(S.held.r, Eve, "Eve") && S.held.waits, notYet: !S.eveHeld.record,
    later: S.later.made && S.later.rows === 3, eve: S.eve.record && S.eve.away === "" };
  check(Object.values(ok).every(Boolean), "rsro18 a removal of someone with no computer waits, and is shown waiting, where the leader's record is not written or the relay does not take it, and is made by itself later; the other computer then holds it and lists them no more: " + JSON.stringify({ ok, S }));
};
/* A COMPUTER WHOSE PERSON IS NOT KNOWN MAY BE THEIRS: D2 has an entry in the seat book and no person. Cy is taken off all the same, the answer names D2, and a
   row that is nobody's any more is not among those taken off. */
LEGS.rsro19 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro19"); } catch (e) { check(false, "rsro19 the lab did not stand: " + (e && e.stack || e)); return; }
  const Ada = "a1".repeat(32), Cy = "c3".repeat(32), team = w.rec.team, gone = "k-" + "7e".repeat(8), L = serviceTold(w);
  fs.writeFileSync(path.join(w.R.ud, "desk-seats.json"), JSON.stringify({ [team]: { desks: { [w.D1.keyId]: { seat: Ada }, [w.D2.keyId]: { state: "expired", seat: "" }, [w.D3.keyId]: { seat: "d4".repeat(32) } } } }));
  fs.writeFileSync(path.join(w.R.ud, "team-people.json"), JSON.stringify({ [team]: { [Cy]: { via: "admit", at: 1 } } }));
  w.tA.answer = async (method, url) => (/\/person\/list$/.test(url) ? { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people: [{ person: Cy, signedIn: "2026-11-11", name: "Cy" }], asks: [], invites: [] })), header: () => null } : null);
  const S = await L.on(async (sh) => {
    const list = await sh.ask("studio:people-list", w.place); await shellSettled(sh);
    const r = await sh.ask("studio:member-remove", w.place, team, [Cy, gone], true); await shellSettled(sh); await serviceSettled(sh);
    const both = await sh.ask("studio:member-remove", w.place, team, [Cy, w.D1.keyId], true); await shellSettled(sh); await serviceSettled(sh);
    return { away: (list.away || []).length, listed: list.unnamed || null, error: r.error || null, removed: r.removed, pending: r.pending || null, unnamed: (r.unnamed || []).map((x) => x.id), both: both.error || both.removed };
  });
  const D2 = w.D2.keyId, ok = { list: S.away === 1 && [].concat(S.listed).join() === D2, off: !S.error && !S.pending && L.told.includes(Cy), done: JSON.stringify(S.removed) === JSON.stringify([Cy]), named: S.unnamed.join() === D2,
    both: [].concat(S.both).sort().join() === [Cy, w.D1.keyId].sort().join() };
  check(Object.values(ok).every(Boolean), "rsro19 a computer on the team whose person is not known is named by the list and by the removal's answer, the person is taken off all the same, and the answer names only who was taken off: " + JSON.stringify({ ok, S }));
};
/* AN ERASED PERSON'S COMPUTERS, by the check's own step over the shell's own removal: both off the relay's file and marked done, the count said once on the
   Team page, and the next check, which names them still, takes nothing. */
LEGS.rsro17 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro17"); } catch (e) { check(false, "rsro17 the lab did not stand: " + (e && e.stack || e)); return; }
  const Ada = "a1".repeat(32), Cy = "c3".repeat(32), team = w.rec.team, L = serviceTold(w);
  L.seats({ [w.D1.keyId]: Ada, [w.D2.keyId]: Ada, [w.D3.keyId]: Cy });
  const S = await L.on(async (sh) => {
    const { devicesOf } = await import(pathToFileURL(path.join(ROOT, "src", "relay.mjs")).href);
    const erased = devicesOf((await heldTeam(w.mirrorA, { key: w.R.keyAt })).team).filter((d) => d.desk !== w.D3.keyId).map((d) => d.pub);
    await sh.mod.erasedStep(erased);
    await shellSettled(sh); await serviceSettled(sh);
    const ids = (await w.epochIn(w.mirrorA, w.R.keyAt)).ids, relay = w.relayEpoch(), done = sh.mod.readServiceState().erasedDone || [];
    const first = await sh.ask("studio:desks", w.R.proj), second = await sh.ask("studio:desks", w.R.proj);
    await sh.mod.erasedStep(erased);
    await shellSettled(sh);
    return { named: erased.length, ids: ids.join() === w.D3.keyId, done: done.length === 2 && erased.every((k) => done.includes(team + ":" + k)), told: [first.erasedLeft || 0, second.erasedLeft || 0].join(), again: w.relayEpoch() === relay };
  });
  check(S.named === 2 && S.ids && S.done && S.told === "2,0" && S.again, "rsro17 an erased person's two computers, taken off by the licence check with nobody pressing, are marked done, the leader is told once that two left, and the next check takes nothing: " + JSON.stringify(S));
};
/* SEVERAL PEOPLE REMOVED AT ONCE WHILE OFFLINE: the press names a list, all wait, no key is made, and the next start online takes them off in
   one move of the key number. In rsro10l the lead's other computer meanwhile takes D1 off, and takes D3 off and admits it again: D1 is let
   go of, D3 stays, and only D2 comes off, in one move on top of that file. */
LEGS.rsro10 = async () => rsroSeveral("rsro10", false);
LEGS.rsro10l = async () => rsroSeveral("rsro10l", true);
async function rsroSeveral(tag, changed) {
  let w = null;
  try { w = await rsroWorld(tag); } catch (e) { check(false, tag + " the lab did not stand: " + (e && e.stack || e)); return; }
  const D1 = w.D1.keyId, D2 = w.D2.keyId, D3 = w.D3.keyId, team = w.rec.team, asked = changed ? [D1, D2, D3] : [D1, D2];
  const waitingNow = () => removalsOfAny(w.R.teamsFile, team).map((x) => x.desk).sort();
  const L = serviceTold(w), P = { [D1]: "a1".repeat(32), [D2]: "b2".repeat(32), [D3]: "c3".repeat(32) };
  L.seats(P);
  w.tA.down = L.down = true;
  const pressed = await L.on(async (sh) => {
    const r = await sh.ask("studio:member-remove", w.R.proj, team, asked, true);
    await shellSettled(sh).catch(() => {});
    return { removed: r && r.removed === undefined ? "absent" : r && r.removed, pending: (r && r.pending) || null, error: (r && r.error) || null,
      waits: waitingNow(), keys: w.keysA(), relay: w.relayEpoch() };
  });
  let before = null;
  if (changed) {
    await w.onB(async (sh) => {
      for (const d of [D1, D3]) await sh.ask("studio:member-remove", w.R.proj, team, d, true);
      await shellSettled(sh);
    });
    const at = w.mirrorBNow(), h = await heldTeam(at, { key: w.keyAtB }), key = Buffer.from(K.teamKeysOf(w.teamsFileB, shellVault())[team][h.team.epoch]);
    const again = withDesk(h.team, { id: D3, key: w.D3.pub, box: w.D3.box.pub }), e = again.roster.find((x) => x.desk.id === D3);
    e.wrap = Engine.hpkeRules().wrapTeamKey(key, w.D3.box.pub, team, again.epoch, D3);
    e.asked = { id: "ab".repeat(16), epoch: 1, counter: 1 };
    await writeTeam(at, again, { key: w.keyAtB, passphrase: labSecret(w.keyAtB) });
    const rev = w.seqNow();
    await w.onB(async (sh) => { await sh.ask("studio:desks", w.R.proj); await until(() => w.seqNow() > rev, 20000).catch(() => false); await shellSettled(sh); });
  }
  before = w.relayEpoch();
  w.tA.down = L.down = false;
  /* the book names D3 again, as a look at a file that names it does, and nobody who has left it */
  L.seats({ [D3]: P[D3] });
  const later = await L.on(async (sh) => {
    const stood = await until(() => w.relayEpoch() > before && waitingNow().length === 0, 30000).catch(() => false);
    await shellSettled(sh).catch(() => {});
    await serviceSettled(sh);
    return { stood: !!stood, waits: waitingNow() };
  });
  const file = await w.epochIn(w.mirrorA, w.R.keyAt), relay = w.relayEpoch();
  const ok = { waits: pressed.removed === null && !pressed.error && JSON.stringify(pressed.pending) === JSON.stringify(asked)
      && JSON.stringify(pressed.waits) === JSON.stringify(asked.slice().sort()) && pressed.relay === 1 && pressed.keys.every((k) => k <= 1),
    told: JSON.stringify(Array.from(new Set(L.told)).sort()) === JSON.stringify([P[D1], P[D2]]) && L.told.length === 2,
    stood: later.stood, oneMove: relay === before + 1, rest: !!file && JSON.stringify(file.ids) === JSON.stringify([D3]) };
  check(Object.keys(ok).every((k) => ok[k]), tag + (changed
    ? " several removed while offline, and the team changed meanwhile: the one who left is let go of, the one admitted again stays, the other comes off, in one move of the key, and the licence service is told once of each who left and not of the one admitted again: "
    : " several removed while offline: all wait, no key made; once online they come off together, in one move of the key, and the licence service is told once of each: ")
    + JSON.stringify({ ok, pressed, later, file, before, relay, told: L.told.map((p) => p.slice(0, 2)) }));
}
/* THE LICENCE SERVICE IS ALWAYS TOLD OF A REMOVAL. First a press on one the lead's other computer took off without telling: the desk is off the
   file already, and the person is told of. Then Studio stopping between the team file landing and the note of what the service is owed (the book
   of people cannot be written, a folder in its place): the next start writes the note and tells. Then the same removal let go of again, its person
   admitted again since: nothing more is sent, and they stay admitted. */
LEGS.rsrt1 = async () => {
  let w = null;
  try { w = await rsroWorld("rsrt1"); } catch (e) { check(false, "rsrt1 the lab did not stand: " + (e && e.stack || e)); return; }
  const D1 = w.D1.keyId, D2 = w.D2.keyId, team = w.rec.team, P1 = "a1".repeat(32), P2 = "b2".repeat(32), L = serviceTold(w), ok = {}, seen = {};
  const waits = () => removalsOfAny(w.R.teamsFile, team).map((x) => x.desk), peopleAt = path.join(w.R.ud, "team-people.json");
  const settled = async (sh) => { await shellSettled(sh).catch(() => {}); await serviceSettled(sh); };
  L.seats({ [D1]: P1, [D2]: P2 });
  await w.onB(async (sh) => { await sh.ask("studio:member-remove", w.R.proj, team, D1, true); await shellSettled(sh); });
  seen.gone = await L.on(async (sh) => { const r = await sh.ask("studio:member-remove", w.R.proj, team, D1, true); await settled(sh); return { error: (r && r.error) || null, waits: waits(), told: L.told.slice() }; });
  ok.gone = !seen.gone.error && seen.gone.waits.length === 0 && JSON.stringify(seen.gone.told) === JSON.stringify([P1]);
  const held = peopleAt + "-held";
  if (fs.existsSync(peopleAt)) fs.renameSync(peopleAt, held);
  fs.mkdirSync(path.join(peopleAt, "in-the-way"), { recursive: true });
  L.told.length = 0;
  const at = w.relayEpoch();
  seen.stopped = await L.on(async (sh) => { const r = await sh.ask("studio:member-remove", w.R.proj, team, D2, true).catch((e) => ({ error: String(e && e.message || e) }));
    await settled(sh); return { error: (r && r.error) || null, relay: w.relayEpoch(), told: L.told.length, waits: waits() }; });
  ok.landed = seen.stopped.relay === at + 1 && seen.stopped.told === 0;
  fs.renameSync(peopleAt, peopleAt + "-moved");
  if (fs.existsSync(held)) fs.renameSync(held, peopleAt);
  L.unseat();
  const start = async () => L.on(async (sh) => { await until(() => waits().length === 0, 30000).catch(() => false); await settled(sh); await sh.relaySync(); await settled(sh); return { told: L.told.slice(), waits: waits() }; });
  seen.next = await start();
  ok.next = JSON.stringify(seen.next.told) === JSON.stringify([P2]) && seen.next.waits.length === 0 && Number.isFinite((L.entry(P2) || {}).ackAt);
  L.told.length = 0;
  K.addRemovals(w.R.teamsFile, team, [{ desk: D2, name: "", epoch: at, asked: "", person: P2 }], Date.now() - 60000);
  seen.twice = await start();
  ok.twice = seen.twice.told.length === 0 && seen.twice.waits.length === 0;
  let people = {};
  try { people = JSON.parse(fs.readFileSync(peopleAt, "utf8")); } catch { people = {}; }
  people[team] = people[team] || {};
  people[team][P2] = { via: "admit", at: Date.now() };
  fs.writeFileSync(peopleAt, JSON.stringify(people) + "\n");
  K.addRemovals(w.R.teamsFile, team, [{ desk: D2, name: "", epoch: at, asked: "", person: P2 }], Date.now() - 60000);
  seen.again = await start();
  ok.again = seen.again.told.length === 0 && seen.again.waits.length === 0 && (L.entry(P2) || {}).via === "admit" && !(L.entry(P2) || {}).removed;
  check(Object.values(ok).every(Boolean), "rsrt1 the licence service is told of a removal whose desk was off the team's file already, and, at the next start, of one Studio stopped in"
    + " before the note of it was written; told of one already, it is not told again, and a person admitted again since stays: " + JSON.stringify({ ok, seen: JSON.parse(JSON.stringify(seen).replace(/([0-9a-f]{2})\1{31}/g, "$1")) }));
};
/* AN EDITION UNDER A KEY SET ASIDE GOES AGAIN (the ruling, Studio's half: plant rmo-resend). A, in step, removes
   D2: it makes key 2 and writes its epoch-2 file, which does not reach the relay (A's PUTs during the removal answered 503, so the
   file stays owed and the removal waits). B removes D1 and its file stands. A then publishes while its catch-up does not yet show
   B's file: in that pass the relay refuses A's team file, as the fork it is, and the edition goes up sealed under A's own key 2, as
   the engine's rmo7a has it. A's next start, with no ask: A's key 2 is set aside and B's taken from the recovery copy, the edition
   is sealed again under B's key 2 (the catalog inside the file, not only the blob), the ring A sent under its own key 2 goes again
   under B's, and D2's removal is applied on top. A remaining desk (D3), with the keys its wraps give it and never A's key 2,
   opens the newest copy of the edition and reads the catalog A published; the desk B removed (D1) does not. */
LEGS.rsro9 = async () => rsroAside("rsro9", false);
/* rsro9f: the same, with the first reseal of what the key set aside sealed refused (the worker's call throws, as a quit or a write
   refused would end it): the next pass seals it again from the keys the store keeps aside, so everything ends as in rsro9, and a
   later removal on that team (D3, pressed online once D2's stands) goes through. Before, nothing retried it: the edition stayed
   unopenable, every later removal was refused, and the removed person read on (the test architect's probe pFail). */
LEGS.rsro9f = async () => rsroAside("rsro9f", true);
/* A HOLD CHECK THAT RUNS AFTER QUIT TAKES NO HOLD (fold 100; the public runner's b984c, "left interval 10000 running"). A projects folder off the
   system disk is held by the Studio working in it (src/root-hold.cjs): a hold file and a ten-second beat. will-quit lets the hold go; a
   check already in flight (the waiting check, a look of the page) runs holdCheck after it, and took the hold again: the file outlived the
   quit, so a Studio on another computer was refused the folder for up to 45 s, and the beat was left running. The system disk is set to a
   drive the lab is not on, so the folder is one that is held wherever the checkout is. The control is the first ask, which takes the hold. */
LEGS.rsq1 = async () => {
  const lab = labDir("relay-rsq1"), ud = path.join(lab, "ud"), proj = path.join(lab, "projects");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(proj, { recursive: true });
  const here = path.resolve(proj).slice(0, 2).toUpperCase(), sys = here === "Q:" ? "R:" : "Q:";
  const holdFile = path.join(proj, HOLD_NAME);
  const shell = await loadStudioShell(ud, { env: { STUDIO_PROJECTS: proj, SystemDrive: sys } });
  const seen = {};
  try {
    await shell.ask("studio:projects").catch(() => {});
    seen.taken = fs.existsSync(holdFile);
    for (const fn of shell.appOn["will-quit"] || []) { try { await fn(); } catch { /* the stop is read below */ } }
    seen.letGo = !fs.existsSync(holdFile);
    await shell.ask("studio:projects").catch(() => {});
    seen.noneAfter = !fs.existsSync(holdFile);
    seen.noBeat = leftovers().filter((l) => /10000/.test(l)).length === 0;
  } finally { await shell.done(); }
  check(Object.keys(seen).every((k) => seen[k] === true),
    "rsq1 a hold check that runs after quit takes no hold and arms no beat (the control: the first ask took it, quit let it go): " + JSON.stringify(seen));
};
/* TWO KEYS UNDER ONE NUMBER, THE OTHER COMPUTER ALREADY PAST IT. A, in step, removes D2 and publishes: it makes its own key 2, and the relay
   takes neither before A closes. B removes D1, under its key 2, and then D3, under key 3. At A's next starts, with no ask, the file the relay
   holds decides: A's key 2 is set aside, though that file stands at key 3; what A sealed under it is sealed again under a key that stands;
   and D2's removal is made again on that file. Once B's key 2 reaches A (the person's store carries it), it is kept under that number. */
LEGS.rsro14 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro14"); } catch (e) { check(false, "rsro14 the lab did not stand: " + (e && e.stack || e)); return; }
  let hold = true;
  const tA2 = Object.assign({}, w.tA, { request: async (method, url, headers, body) => (hold && method === "PUT"
    ? { status: 503, bytes: Buffer.from("{\"error\":\"held by the leg\"}", "utf8"), header: () => null } : w.tA.request(method, url, headers, body)) });
  const keyOf = (file, vault, e) => { const k = (K.teamKeysOf(file, vault)[w.rec.team] || {})[e]; return k ? Buffer.from(k) : null; };
  const same = (a, b) => !!a && !!b && a.equals(b), Seal = Engine.sealRules();
  const ecs = () => { try { return fs.readdirSync(w.mirrorA).filter((f) => f.endsWith(".ec")); } catch { return []; } };
  const first = await w.onAWith(tA2, async (sh) => {
    const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true);
    const pub = await sh.ask("studio:publish", w.R.proj, { notes: "Published before the move stands." });
    await shellSettled(sh).catch(() => {});
    return { pending: r && r.pending, pub: pub && (pub.error || pub.refused) || null };
  });
  hold = false;
  const own2 = keyOf(w.R.teamsFile, w.R.vault, 2), ec = ecs().find((f) => { try { return Seal.openSealed(own2, JSON.parse(read(w.mirrorA, f))) != null; } catch { return false; } }) || "";
  await w.onB(async (sh) => {
    await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D1.keyId, true); await shellSettled(sh);
    await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D3.keyId, true); await shellSettled(sh);
  });
  const b2 = keyOf(w.teamsFileB, shellVault(), 2), moved = w.relayEpoch();
  const back = await w.onA(async (sh) => {
    const stood = await until(() => w.relayEpoch() === 4 && removalsOfAny(w.R.teamsFile, w.rec.team).length === 0, 30000).catch(() => false);
    await shellSettled(sh).catch(() => {});
    return { stood: !!stood, held2: keyOf(w.R.teamsFile, w.R.vault, 2), said: sh.said.slice(-6) };
  });
  const aside = ((K.asideTeamKeysOf(w.R.teamsFile, w.R.vault)[w.rec.team] || {})[2] || []).map((k) => Buffer.from(k));
  const standing = K.teamKeysOf(w.R.teamsFile, w.R.vault)[w.rec.team] || {};
  let sealedAt = 0, opens = false;
  try { const doc = JSON.parse(read(w.mirrorA, ec)); sealedAt = Number(doc.epoch); opens = Seal.openSealed(Buffer.from(standing[sealedAt]), doc) != null; } catch { opens = false; }
  let after = false;
  try { K.keepTeamKey(w.R.teamsFile, w.R.vault, w.rec.team, 2, b2); after = same(keyOf(w.R.teamsFile, w.R.vault, 2), b2); } catch { after = false; }
  const ok = { raced: first.pending === w.D2.keyId && !first.pub && !!own2 && !!b2 && !same(own2, b2) && !!ec, past: moved === 3, stood: back.stood,
    setAside: !same(back.held2, own2) && aside.some((k) => same(k, own2)), sealedAgain: opens && sealedAt >= 2, winnerKept: after };
  check(Object.keys(ok).every((k) => ok[k]), "rsro14 a key A made under number 2 and never had taken, met once the relay's file stands at number 3, is set aside: what A sealed under it is sealed again, D2's removal is made"
    + " again on that file, and the other computer's key 2 is kept when it comes: " + JSON.stringify({ ok, first, moved, sealedAt, ec: !!ec, said: back.said, relay: w.relayEpoch() }));
};
/* AN ADMINISTRATOR'S ORDERS ON THE PEOPLE OF THIS LEADER'S TEAM, DONE WITH NOBODY PRESSING. The licence service stood in: it lists `orders` (and `people`,
   `moves`) to the lead's list, takes each report into `reports` and lists a done order no more; `down` is the service out of reach, `deaf` the report
   alone refused. */
function ordersTold(L, base, teamId) {
  const s = Object.assign(L, { orders: [], people: [], moves: [], reports: [], deaf: false, lists: 0 }), json = (o) => ({ status: 200, bytes: Buffer.from(JSON.stringify(o)), header: () => null });
  s.t = Object.assign({}, base, { request: async (method, url, headers, body) => {
    const route = (/\/v1\/(person\/list|people\/done|person\/withdraw)$/.exec(String(url)) || [])[1];
    if (!route) return base.request(method, url, headers, body);
    if (s.down) throw new Error("the lab's licence service is not reached");
    const b = JSON.parse(Buffer.from(body).toString("utf8"));
    if (route === "person/withdraw") { if (s.mute) throw new Error("not taken now"); s.withdrawn = (s.withdrawn || []).concat([[b.person, b.team || null]]); return json({ ok: true }); }
    if (route === "person/list") { s.lists += 1; return json({ ok: true, people: s.orders.length ? s.people : [], asks: [], invites: [], moves: s.moves, orders: s.orders.slice() }); }
    if (s.deaf) throw new Error("the report is not taken");
    s.reports.push(b.orders);
    const was = new Set(s.orders.map((o) => o.order));
    s.orders = s.orders.filter((o) => !b.orders.some((x) => x.order === o.order && x.did === "done"));
    return json({ ok: true, orders: b.orders.map((x) => ({ order: x.order, did: !was.has(x.order) ? "gone" : x.did === "done" ? "done" : "waits" })) });
  } });
  s.row = (kind, person, more) => Object.assign({ order: hex(16), kind, team: teamId, person, name: "Ada Wren", by: "Mira Stone", at: Date.now() }, more || {});
  return s;
}
const orderPass = async (sh, done, ms) => { const end = Date.now() + (ms || 30000); while (Date.now() < end) { await sh.fire("focus"); if (await until(done, 1500)) return true; } return false; };
const workTree = (dir) => fs.readdirSync(dir, { recursive: true }).map(String).sort().map((f) => { const at = path.join(dir, f); return fs.statSync(at).isFile() ? f + " " + sha(fs.readFileSync(at)).slice(0, 12) : f; });
async function orderWorld(tag) {
  const w = await rsroWorld(tag), P1 = "a1".repeat(32), P3 = "c3".repeat(32), L = serviceTold(w);
  ordersTold(L, w.tA, w.rec.team);
  L.run = (fn) => w.onAWith(L.t, fn);
  await L.run(async (sh) => { const r = await sh.ask("studio:publish", w.R.proj, { notes: "The first edition." }); await shellSettled(sh); return r; });
  await w.R.S.addCard(w.R.proj, (await w.R.S.addTag(w.R.proj, "shelf", { en: "Closers" })).tag.id, "Unpublished", "This reply is written and not published.");
  L.seats({ [w.D1.keyId]: P1, [w.D2.keyId]: P1, [w.D3.keyId]: P3 });
  fs.writeFileSync(path.join(w.R.ud, "team-people.json"), JSON.stringify({ [w.rec.team]: { [P1]: { via: "join", at: 1 }, [P3]: { via: "join", at: 1 } } }) + "\n");
  /* What desk D reads: the keys its wraps give it, and the newest edition in the mirror opened under one of them. */
  const reads = async (D) => {
    const t = (await heldTeam(w.mirrorA, { key: w.R.keyAt })).team, e = t.roster.find((x) => x.desk.id === D.keyId), Seal = Engine.sealRules();
    let key = null;
    try { key = Engine.hpkeRules().unwrapTeamKey(D.box.priv, e.wrap, w.rec.team, t.epoch, D.keyId); } catch { return "no key"; }
    const files = fs.readdirSync(w.mirrorA).filter((f) => f.endsWith(".ec"));
    return files.length && files.every((f) => { try { return /Warm opening/.test(JSON.stringify(Seal.openSealed(Buffer.from(key), JSON.parse(read(w.mirrorA, f))))); } catch { return false; } }) ? "reads" : "does not open";
  };
  return { w, L, P1, P3, reads, due: async (sh) => (((await sh.ask("studio:people-orders")) || {}).due || []), proj: () => workTree(w.R.proj).join("\n"), file: () => w.epochIn(w.mirrorA, w.R.keyAt), intents: () => removalsOfAny(w.R.teamsFile, w.rec.team).length };
}
/* An "off" of a person on two computers: both off under one new key, D3 reads on, the leader's unpublished work byte for byte as it was, their licence
   seat not withdrawn, reported once and told once. The same read names them in an earlier move into the team, which lets nobody back. */
LEGS.rsod1 = async () => {
  let o = null;
  try { o = await orderWorld("rsod1"); } catch (e) { check(false, "rsod1 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, L, P1 } = o, row = L.row("off", P1), before = o.proj(), was = await o.file(), work = () => workTree(w.R.proj).map((x) => x.split(" ")[0]).filter((f) => f.endsWith(".json")).map((f) => fs.readFileSync(path.join(w.R.proj, f), "utf8")).join("\n");
  L.orders = [row];
  L.moves = [{ move: hex(16), kind: "in", team: "t-" + hex(8), into: w.rec.team, name: "Quay", to: "", total: 2, taken: 1, at: Date.now() - 86400000, persons: [P1], whole: false }];
  const run = await L.run(async (sh) => {
    const done = await orderPass(sh, () => L.reports.length > 0);
    await shellSettled(sh); await serviceSettled(sh); await sh.fire("focus"); await until(() => false, 800);
    const due = await o.due(sh);
    if (due[0]) await sh.ask("studio:people-orders-seen", due[0].id);
    return { done, due, after: await o.due(sh), said: sh.said.slice(-4) };
  });
  const file = await o.file(), ok = {
    start: !!was && was.epoch === 1 && was.ids.length === 3,
    off: !!file && JSON.stringify(file.ids) === JSON.stringify([w.D3.keyId]), oneKey: !!file && file.epoch === 2 && w.relayEpoch() === 2,
    stays: (await o.reads(w.D3)) === "reads",
    work: o.proj() === before && /is written and not published/.test(work()),
    out: Number.isFinite((L.entry(P1) || {}).removed) && !("withdraw" in (L.entry(P1) || {})) && !("unplace" in (L.entry(P1) || {})) && !(L.withdrawn || []).length,
    reported: JSON.stringify(L.reports) === JSON.stringify([[{ order: row.order, did: "done" }]]),
    told: run.due.length === 1 && JSON.stringify(run.due[0].asked) === JSON.stringify([{ by: "Mira Stone", on: [], off: ["Ada Wren"] }]) && run.after.length === 0,
  };
  check(Object.values(ok).every(Boolean), "rsod1 an administrator's order takes a person off with nobody pressing: both their computers in one move of the key, the member who stays reads the catalog,"
    + " the leader's unpublished work is as it was, the service is asked to withdraw nothing, and the order is reported and told once: " + JSON.stringify({ ok, file, run, reports: L.reports, withdrawn: L.withdrawn, work: o.proj() === before ? "same" : [before, o.proj()] }));
};
/* STOPPED PART WAY. The relay out of reach: nothing is written and nothing kept to be done later without the order. Then the removal standing and the report
   not taken, Studio closed: the next start writes nothing again, reports it, and tells it once. rsod2w: withdrawn while the relay was out of
   reach, it comes back as its quiet opposite: the person keeps their place and their key, and nothing is said. */
LEGS.rsod2 = async () => orderStopped("rsod2", false);
LEGS.rsod2w = async () => orderStopped("rsod2w", true);
async function orderStopped(tag, withdrawn) {
  let o = null;
  try { o = await orderWorld(tag); } catch (e) { check(false, tag + " the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, L, P1 } = o, row = L.row("off", P1), seen = {}, ok = {};
  L.orders = [row];
  w.tA.down = true;
  seen.offline = await L.run(async (sh) => { await orderPass(sh, () => L.lists > 0); await until(() => false, 2500); return { file: await o.file(), keys: w.keysA(), intents: o.intents(), reports: L.reports.length, due: (await o.due(sh)).length, out: Number.isFinite((L.entry(P1) || {}).removed) }; });
  w.tA.down = false;
  ok.offline = L.lists > 0 && seen.offline.file.epoch === 1 && JSON.stringify(seen.offline.keys) === "[1]" && seen.offline.intents === 0 && seen.offline.reports === 0 && seen.offline.due === 0 && seen.offline.out;
  if (withdrawn) {
    const back = L.row("on", P1, { quiet: true });
    L.orders = [back];
    seen.back = await L.run(async (sh) => { await orderPass(sh, () => L.reports.length > 0); await shellSettled(sh); await sh.relaySync(); return { due: (await o.due(sh)).length }; });
    const file = await o.file(), e = L.entry(P1) || {};
    ok.kept = !!file && file.epoch === 1 && file.ids.length === 3 && w.relayEpoch() === 1 && !Number.isFinite(e.removed) && seen.back.due === 0
      && JSON.stringify(L.reports) === JSON.stringify([[{ order: back.order, did: "done" }]]) && (await o.reads(w.D1)) === "reads";
    check(Object.values(ok).every(Boolean), tag + " an order withdrawn before this Studio could do it comes back as its quiet opposite: the person keeps their place on the team and its key, and the leader is told nothing: " + JSON.stringify({ ok, seen, file, e, reports: L.reports }));
    return;
  }
  L.deaf = true;
  seen.stopped = await L.run(async (sh) => { const off = await orderPass(sh, () => w.relayEpoch() === 2); await until(() => false, 1500); return { off, due: (await o.due(sh)).length }; });
  const mid = await o.file();
  ok.stopped = seen.stopped.off && !!mid && mid.epoch === 2 && L.reports.length === 0 && seen.stopped.due === 0 && (await o.reads(w.D3)) === "reads";
  L.deaf = false;
  seen.next = await L.run(async (sh) => { await orderPass(sh, () => L.reports.length > 0); await shellSettled(sh); return { due: await o.due(sh) }; });
  const file = await o.file();
  ok.next = !!file && file.epoch === 2 && w.relayEpoch() === 2 && JSON.stringify(file.ids) === JSON.stringify([w.D3.keyId]) && (await o.reads(w.D3)) === "reads"
    && JSON.stringify(L.reports) === JSON.stringify([[{ order: row.order, did: "done" }]]) && seen.next.due.length === 1;
  check(Object.values(ok).every(Boolean), tag + " an order stopped part way: with the relay out of reach nothing is written, no key made and nothing kept to do without the order; closed after the removal and before its report, the next"
    + " start writes nothing again, reports it and tells it once, and the member who stays reads on: " + JSON.stringify({ ok, seen, mid, file, reports: L.reports }));
}
/* TAKEN OFF THE TEAM AND NOT OFF THE LICENCE. A person this Studio admitted, on no other team of its leader's, and one whose withdrawal the leader's own
   Remove still owed, both taken off by order: from the order's pass on, at the next passes and at the next start, the service is asked to withdraw
   neither, from the licence or from the team. */
LEGS.rsod4 = async () => {
  let o = null;
  try { o = await orderWorld("rsod4"); } catch (e) { check(false, "rsod4 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, L, P1, P3 } = o, P2 = "b2".repeat(32), OTHER = "t-" + "0d".repeat(8);
  L.seats({ [w.D1.keyId]: P1, [w.D2.keyId]: P2, [w.D3.keyId]: P3 });
  fs.writeFileSync(path.join(w.R.ud, "team-people.json"), JSON.stringify({ [w.rec.team]: { [P1]: { via: "admit", at: 1 }, [P2]: { via: "admit", at: 1, removed: 2, withdraw: true, unplace: true, name: "Bo" }, [P3]: { via: "admit", at: 1 } },
    [OTHER]: { [P2]: { via: "admit", at: 1, removed: 2, withdraw: true } } }) + "\n");
  L.orders = [L.row("off", P1), L.row("off", P2)];
  L.mute = true; /* what the leader's Remove owed is asked and not taken before the order is read */
  const passes = async (sh) => { for (let i = 0; i < 3; i++) { await sh.fire("focus"); await until(() => false, 700); } await shellSettled(sh); await serviceSettled(sh); };
  const done = await L.run(async (sh) => { const d = await orderPass(sh, () => L.reports.length > 0); L.mute = false; await passes(sh); return d; });
  await L.run(passes);
  const file = await o.file(), owed = [L.entry(P1), L.entry(P2)].map((e) => !!e && (e.withdraw === true || e.unplace === true || !Number.isFinite(e.removed)));
  const ok = { done, off: !!file && file.epoch === 2 && JSON.stringify(file.ids) === JSON.stringify([w.D3.keyId]), none: !(L.withdrawn || []).length, owed: owed.every((x) => x === false) };
  check(Object.values(ok).every(Boolean), "rsod4 a person taken off by an administrator's order keeps their seat on the licence: nothing is sent, then or at the next passes and the next start, that takes them off the licence or the team at the service,"
    + " and a withdrawal owed before the order is let go of: " + JSON.stringify({ ok, file, withdrawn: L.withdrawn || [], owed }));
};
/* THE WATCH AND AN "OFF". Ada's first computer is on the team; her second and one of a stranger to the order wait at the door when the list brings her "off",
   beside a row still naming her seated on the team. Nobody is let in before her computer is off it, the other person's is then, and hers never is,
   in that pass or a later one, though it asks again, until an "on" lets it in with nobody pressing. */
LEGS.rsod3 = async () => {
  const wasVendor = process.env.STUDIO_VENDOR_KEY;
  process.env.STUDIO_VENDOR_KEY = GRANT_ROOT_PUB;
  const world = await relayWorld(), lab = labDir("relay-rsod3"), A = deskKeys(), desks = [], lets = [], ada = a4Person("ada"), bo = a4Person("bo"), L = { down: false }, refuses = new Set();
  let S = null;
  const knock = async (name, word) => { const d = a4Desk(world, S.lab, S, name, word); desks.push(d); d.ch.start(); await settle(d.ch); return d; };
  const ids = async () => ((await heldTeam(S.mirror, { key: S.keyAt })).team || { roster: [] }).roster.map((e) => e.desk.id);
  try {
    S = await shellLead(world, lab, { roster: [A], recovery: true, verbs: ["watchAdmit", "seatProofs", "removeMember", "signTeamAgain", "resealBehind", "readAllTeams"], refuses, wrap: (t) => ordersTold(L, t, null).t,
      onAdmit: (r) => lets.push({ epoch: r.team.epoch, ids: r.admitted.slice() }) });
    await until(() => !!world.store(S.rt) && !!world.store(S.rt).get("dev:" + A.keyId), 20000);
    seatState(path.join(S.ud, "licence-service.json"), { by: "signin", provider: "microsoft", licenceRef: A4_REF });
    fs.writeFileSync(path.join(S.ud, "team-people.json"), JSON.stringify({ [S.teamId]: { [ada]: { via: "admit", at: Date.now() } } }));
    await orderPass(S.shell, () => a4Door(world, S) === A4_REF);
    const D1 = await knock("rsod3-ada", "ada");
    const first = await orderPass(S.shell, async () => (await ids()).includes(D1.who.keyId));
    await S.shell.done();
    const people = JSON.parse(fs.readFileSync(path.join(S.ud, "team-people.json"), "utf8"));
    people[S.teamId][bo] = { via: "admit", at: Date.now() };
    fs.writeFileSync(path.join(S.ud, "team-people.json"), JSON.stringify(people));
    const D2 = await knock("rsod3-ada-two", "ada"), B = await knock("rsod3-bo", "bo");
    const off = Object.assign(L.row("off", ada), { team: S.teamId });
    lets.length = 0;
    L.orders = [off];
    L.people = [{ person: ada, signedIn: "2026-01-02", name: "Ada Wren", team: S.teamId, seated: true }];
    /* The removal refused, as a file held open refuses it: the order stands undone through these passes. */
    refuses.add("removeMember");
    await S.restart();
    for (let i = 0; i < 4; i++) { await S.shell.fire("focus"); await until(() => false, 700); }
    const waited = { lets: lets.length, on: (await ids()).includes(D1.who.keyId), lists: L.lists, reports: L.reports.length };
    refuses.clear();
    const done = await orderPass(S.shell, () => L.reports.length > 0), let2 = await orderPass(S.shell, async () => (await ids()).includes(B.who.keyId));
    const after = await ids(), order = lets.map((x) => x.epoch);
    /* A later pass, her computer asking again, the list no longer naming her. */
    const again = await knock("rsod3-ada-three", "ada");
    for (let i = 0; i < 3; i++) { await S.shell.fire("focus"); await until(() => false, 700); }
    await S.restart();
    for (let i = 0; i < 3; i++) { await S.shell.fire("focus"); await until(() => false, 700); }
    const later = await ids();
    L.orders = [Object.assign(L.row("on", ada), { team: S.teamId })];
    const rev = (await heldTeam(S.mirror, { key: S.keyAt })).team.rev;
    await S.restart();
    const on = await orderPass(S.shell, () => L.reports.length > 1), signed = (await heldTeam(S.mirror, { key: S.keyAt })).team.rev > rev;
    const letIn = await orderPass(S.shell, async () => { const now = await ids(); return [D2, again].some((d) => now.includes(d.who.keyId)); });
    const hers = [D1, D2, again].map((d) => d.who.keyId);
    const ok = { first, waited: waited.lets === 0 && waited.on && waited.lists > 0 && waited.reports === 0, done, held: order.length > 0 && order.every((e) => e >= 2), other: let2 && after.includes(B.who.keyId), off: hers.every((d) => !after.includes(d)), later: hers.every((d) => !later.includes(d)), on, signed, letIn };
    check(Object.values(ok).every(Boolean), "rsod3 while an order to take a person off is not done the watch lets nobody in; once it is, a waiting member is let in and none of the person's computers is, asking then or at a later start,"
      + " until an order to let them in, after which one that waits is let in with nobody pressing: " + JSON.stringify({ ok, lets: lets.map((x) => [x.epoch, x.ids.length]), after: after.length, later: later.length, reports: L.reports, said: S.shell.said.slice(-4) }));
  } catch (e) {
    check(false, "rsod3 threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  } finally {
    if (wasVendor === undefined) delete process.env.STUDIO_VENDOR_KEY; else process.env.STUDIO_VENDOR_KEY = wasVendor;
    for (const d of desks) { try { await d.ch.stop(); } catch { /* not started */ } }
    if (S) await S.shell.done();
  }
};
/* A CHANGE OF THE TEAM MADE ON TWO COMPUTERS AT ONCE IS KEPT FROM BOTH. A works offline while B's change reaches the relay, then A's next
   start, with no ask: (1) one change each, the same revision, so the relay's file stands: A's is made again on it; (2) two changes on A and
   one on B, so A's file is the newer and stands: B's is made again on it; (3) the name changed on both: the relay's stands, and A's look says
   so once, with the name not kept. Last, the comparison itself on lists: a catalog added here and one taken off there, a desk let in here at
   the same key number, and none past it. */
LEGS.rsro11 = async () => {
  let w = null;
  try { w = await rsroWorld("rsro11"); } catch (e) { check(false, "rsro11 the lab did not stand: " + (e && e.stack || e)); return; }
  const at = async (dir, key) => { const t = (await heldTeam(dir, { key })).team; return t && { name: t.name || "", exportsSealed: t.exportsSealed, sharing: t.sharing !== "off", rev: t.rev }; };
  const inA = () => at(w.mirrorA, w.R.keyAt), asks = async (sh, list) => { const out = []; for (const a of list) { const r = await sh.ask(...a); out.push((r && r.error) || null); } await sh.relaySync(); return out; };
  const name = (n) => ["studio:team-name", w.R.proj, n], exportsTo = (on) => ["studio:team-exports", w.R.proj, on], sharingTo = (on) => ["studio:team-sharing", w.R.proj, on];
  const settled = async (look) => { await w.onB((sh) => asks(sh, [["studio:desks", w.R.proj]])); return w.onA(async (sh) => { await asks(sh, [["studio:desks", w.R.proj]]); return look ? look(sh) : null; }); };
  const round = async (onA, onB, done) => {
    await settled();
    w.tA.down = true;
    const a = await w.onA((sh) => asks(sh, onA));
    w.tA.down = false;
    const b = await w.onB((sh) => asks(sh, onB)), was = { a: await inA(), b: await at(w.mirrorBNow(), w.keyAtB) };
    /* A's start alone; then B's, which reads what A sent. */
    const told = await w.onA(async (sh) => {
      /* Studio's own syncs, awaited whole, until A's file reads as it should; a file that never does is read below as it is. */
      for (let i = 0; i < 4 && !done(await inA()); i++) await sh.relaySync();
      await sh.relaySync();
      const one = await sh.ask("studio:desks", w.R.proj), two = await sh.ask("studio:desks", w.R.proj);
      return [one && one.changedTwice || null, two && two.changedTwice || null];
    });
    await w.onB((sh) => asks(sh, [["studio:desks", w.R.proj]]));
    return { errors: a.concat(b).filter(Boolean), ranks: [was.a && was.a.rev, was.b && was.b.rev], a: await inA(), b: await at(w.mirrorBNow(), w.keyAtB), told };
  };
  await settled();
  const r1 = await round([sharingTo(false)], [name("Harbour North")], (t) => t && t.name === "Harbour North" && !t.sharing);
  const r2 = await round([name("Harbour One"), name("Harbour Two")], [exportsTo(false)], (t) => t && t.name === "Harbour Two" && t.exportsSealed === false);
  const r3 = await round([name("Harbour Here")], [name("Harbour There")], (t) => t && t.name === "Harbour There");
  const both = (r, want) => [r.a, r.b].every((t) => !!t && Object.keys(want).every((k) => t[k] === want[k]));
  const E = await import("../src/team.mjs"), held = (await heldTeam(w.mirrorA, { key: w.R.keyAt })).team, doc = (f) => { const t = JSON.parse(JSON.stringify(held)); f(t); return t; };
  const D4 = { desk: { id: "k-" + "4".repeat(16), key: "4".repeat(64), box: "5".repeat(64) }, wrap: { v: 1 } }, idsOf = (t) => t.roster.map((e) => e.desk.id);
  let lists = {};
  if (typeof E.editsAgain === "function") {
    const base = doc((t) => { t.catalogs = ["one", "two"]; }), lost = doc((t) => { t.catalogs = ["one", "two", "three"]; t.roster.push(D4); });
    /* What stands lists catalog one alone: the held team, its list cut by the module's own writers. */
    let stands = held;
    for (const c of held.catalogs) stands = E.withoutCatalog(stands, c);
    stands = E.withCatalog(stands, "one", null);
    const got = E.editsAgain(base, lost, stands).team, past = E.editsAgain(doc((t) => { t.catalogs = ["one"]; t.epoch -= 1; }), lost, stands).team;
    lists = { catalogs: !!got && JSON.stringify(got.catalogs) === JSON.stringify(["one", "three"]), letIn: !!got && idsOf(got).indexOf(D4.desk.id) >= 0, notPast: !past || idsOf(past).indexOf(D4.desk.id) < 0 };
  }
  /* The Team page's sentences: one under the other, in the rows' own names, and none for what has no row there. */
  const { loadPage } = await import("./page-stand-in.mjs"), said = {};
  const row = (n, lang) => tableSaid(n)[lang], who = { id: "k-" + "4".repeat(16), name: "Ada Quill" };
  const every = [{ what: "name", lost: "Harbour Here" }, { what: "sealed", lost: "" }, { what: "exportsSealed", lost: "" }, { what: "sharing", lost: "" }, { what: "signin", lost: "" },
    { what: "member", lost: "", id: who.id }, { what: "member", lost: "", id: who.id }];
  for (const lang of ["en", "pl"]) {
    const L = loadPage({ api: {}, uiLang: lang }), P = L.page, esc = (t) => t.replace(/'/g, "&#39;");
    const drawn = (changedTwice) => { const d = { error: null, file: "ours", signing: "studio-aaaa111122223333", team: { id: w.rec.team, roster: [who] }, changedTwice };
      Object.assign(P.S, { screen: "projects", home: "team", teamPickDir: "", desks: d, desksLoadedFor: w.R.proj,
        teams: [{ id: w.rec.team, name: "", relay: true, led: true, teammates: [], catalogs: [], projects: [{ id: "x", name: "x", dir: w.R.proj }] }] });
      P.__get("paintTeams")(); return [...String(L.node("#main").innerHTML).matchAll(/data-changed-twice>([^<]*)</g)].map((m) => m[1]); };
    const of = (tail, named) => [tableSaid("The team's name was changed on this computer and on another at about the same time. " + named, { NAME: "Harbour Here" })[lang],
      ...["Files a team member exports", "Sharing replies between team members"].map((r) => tableSaid("“{WHAT}” was changed on this computer and on another at about the same time. " + tail, { WHAT: row(r, lang) })[lang]),
      tableSaid("{PERSON}'s details were changed on this computer and on another at about the same time. " + tail, { PERSON: who.name })[lang]];
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b.map(esc));
    said[lang] = { other: eq(drawn({ kept: "team", both: every }), of("The other computer's change stands", "The other computer's name stands.")),
      here: eq(drawn({ kept: "here", both: every }), of("The change made here stands", "The name given here stands.")),
      none: drawn({ kept: "team", both: [{ what: "sealed", lost: "" }, { what: "signin", lost: "" }] }).length === 0 && drawn(null).length === 0 };
  }
  const ok = { noError: [r1, r2, r3].every((r) => !r.errors.length),
    said: ["en", "pl"].every((l) => Object.values(said[l]).every(Boolean)),
    sameRev: r1.ranks[0] === r1.ranks[1] && both(r1, { name: "Harbour North", sharing: false }) && !r1.told[0],
    hereNewer: r2.ranks[0] > r2.ranks[1] && both(r2, { name: "Harbour Two", exportsSealed: false }) && !r2.told[0],
    sameThing: both(r3, { name: "Harbour There" }) && !!r3.told[0] && JSON.stringify(r3.told[0].both) === JSON.stringify([{ what: "name", lost: "Harbour Here" }]) && r3.told[0].kept === "team" && !r3.told[1],
    lists: Object.values(lists).length === 3 && Object.values(lists).every(Boolean) };
  check(Object.keys(ok).every((k) => ok[k]), "rsro11 a change of the team made on two computers at once is kept from both, whichever file stands, and one thing changed differently on both is said once, a sentence for each: "
    + JSON.stringify({ ok, r1, r2, r3, lists, said }));
};
/* END TEAM ON ONE OF A LEADER'S TWO COMPUTERS. `bare`: the team as both hold it, no member and no catalog. `write` signs a change of the team
   file into one computer's mirror, as a lead's act there does. `svc`: the licence service as both computers' calls meet it: what
   was told ended, and what team/mine answers, or 503 where `mine` is null. */
async function rsroEnds(tag) {
  const w = await rsroWorld(tag, { third: false }), E = await import("../src/team.mjs"), svc = { told: [], mine: null };
  const say = (status, doc) => ({ status, bytes: Buffer.from(JSON.stringify(doc), "utf8"), header: () => null });
  w.tA.answer = w.tB.answer = async (method, url, headers, body) => (/\/team\/end$/.test(url) ? (svc.told.push(JSON.parse(Buffer.from(body).toString("utf8")).team), say(200, { ok: true }))
    : /\/team\/mine$/.test(url) ? (svc.mine ? say(200, { ok: true, teams: [], ended: svc.mine }) : say(503, { ok: false })) : null);
  const write = async (dir, key, change) => writeTeam(dir, change((await heldTeam(dir, { key })).team), { key, passphrase: labSecret(key) });
  const bare = (t) => { let out = t; for (const e of t.roster) out = withoutDesk(out, e.desk.id); for (const c of t.catalogs) out = E.withoutCatalog(out, c); return out; };
  const look = async (sh) => { await sh.ask("studio:desks", w.R.proj); await shellSettled(sh); };
  await write(w.mirrorA, w.R.keyAt, bare);
  await w.onA(look); await w.onB(look);
  const onBoth = async (dir, key) => { const t = (await heldTeam(dir, { key })).team; return t ? t.roster.length + t.catalogs.length : -1; };
  const start = [await onBoth(w.mirrorA, w.R.keyAt), await onBoth(w.mirrorBNow(), w.keyAtB)];
  return { w, E, svc, write, bare, look, start, stands: (file) => !!K.keptTeam(file, w.rec.team) && K.endsOwed(file).length === 0 };
}
/* A MEMBER, THEN A CATALOG, ADDED ON B; END PRESSED ON A BEFORE A HAS SYNCED. Offline, it is refused as not known, and nothing is owed. Connected, it
   reads the relay first and is refused for what came in, and the page that says so shows it. With nothing left on the team, a relay that
   answers it as lapsed leaves End refused for its licence; in its read-only time it is still read, so it ends, and the service is told. */
LEGS.rsro12 = async () => {
  let x = null;
  try { x = await rsroEnds("rsro12"); } catch (e) { check(false, "rsro12 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, E, svc, write, bare, look, stands } = x, id = w.rec.team, { loadPage } = await import("./page-stand-in.mjs");
  const addB = async (change) => { await write(w.mirrorBNow(), w.keyAtB, change); await w.onB(look); };
  const said = (r) => String((r && r.error) || (r && r.ended ? "ended" : JSON.stringify(r)));
  /* A, its relay out of reach as it starts; `then` once it answers again. */
  const pressed = (then) => { w.tA.down = true; return w.onA(async (sh) => { const was = await sh.ask("studio:teams"), off = said(await sh.ask("studio:team-end", id)), held = stands(w.R.teamsFile); w.tA.down = false; return { off, held, on: await then(sh, was) }; }); };
  await addB((t) => withName(withDesk(t, { id: w.D1.keyId, key: w.D1.pub, box: w.D1.box.pub, name: "Ada Quill" }), "Harbour"));
  const member = await pressed(async (sh, was) => {
    const at = { page: null, cover: "", main: "" }, api = { teams: () => sh.ask("studio:teams"), desks: (d) => sh.ask("studio:desks", d), teamEnd: (t) => sh.ask("studio:team-end", t) };
    const L = loadPage({ api, uiLang: "en" }), P = L.page;
    Object.assign(P.S, { screen: "projects", home: "team", teamPickDir: "", teams: (was && was.teams) || [], projects: [], cover: "team", teamWant: "end", teamEnding: id });
    at.before = (P.S.teams[0] ? P.S.teams[0].teammates || [] : ["none"]).length;
    await P.ACTS["do-team-end"]();
    at.cover = String(P.teamCoverHtml()); at.main = String(L.node("#main").innerHTML);
    return { before: at.before, said: at.cover.includes(tableSaid("The team was not ended. It has members").en.replace(/'/g, "&#39;")), shown: at.main.includes("Ada Quill"), stands: stands(w.R.teamsFile) };
  });
  if (!member.held || !member.on.stands) { check(false, "rsro12 End team went through on a computer that had not read what the leader's other one added: " + JSON.stringify({ member, told: svc.told, kept: !!K.keptTeam(w.R.teamsFile, id) })); return; }
  await addB((t) => E.withCatalog(bare(t), "c-tide-book", null));
  const catalog = await pressed(async (sh) => said(await sh.ask("studio:team-end", id)));
  const kept = stands(w.R.teamsFile) && svc.told.length === 0;
  await addB(bare);
  const stood = (patch) => { const s = w.world.store(w.rec.rt), t = Object.assign({}, s.get("team"), patch); delete t.paidUntil; s.put("team", t); }, day = 86400000;
  const none = await pressed(async (sh) => { stood({ until: Date.now() - day, paid: false }); const lapsed = said(await sh.ask("studio:team-end", id)), still = stands(w.R.teamsFile);
    stood({ until: Date.now() - 40 * day, paid: true }); const r = said(await sh.ask("studio:team-end", id)); await until(() => svc.told.length > 0, 5000).catch(() => false); return { lapsed, still, r }; });
  const OFF = "The team was not ended. This computer could not connect", HOLDS = "The team was not ended. It has members or a catalog";
  const ok = { bare: JSON.stringify(x.start) === "[0,0]", offline: [member, catalog, none].every((r) => r.off.startsWith(OFF) && r.held),
    member: member.on.before === 0 && member.on.said && member.on.shown && member.on.stands, catalog: catalog.on.startsWith(HOLDS) && kept,
    lapsed: none.on.lapsed.startsWith("The team was not ended. Its licence has ended") && none.on.still,
    ends: none.on.r === "ended" && !K.keptTeam(w.R.teamsFile, id) && JSON.stringify(svc.told) === JSON.stringify([id]) };
  check(Object.keys(ok).every((k) => ok[k]), "rsro12 End team on a computer that has not read what the leader's other one added is refused, offline as not known and then for the member or the catalog"
    + " that came in, shown on the page, with nothing owed; with neither left it is refused for its licence where the relay answers it as lapsed, and ends in its read-only time, the service told: " + JSON.stringify({ ok, member, catalog, none, told: svc.told }));
};
/* A ENDS THE TEAM; B, whose own copy has a member the relay never took, meets a relay with no such team, its id marked ended as the relay's sweep
   leaves it. The service not reached, B says what is true of either cause; answered, that the team was ended on another computer. End is
   offered there and goes through. */
LEGS.rsro13 = async () => {
  let x = null;
  try { x = await rsroEnds("rsro13"); } catch (e) { check(false, "rsro13 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, svc, write, look } = x, id = w.rec.team, { loadPage } = await import("./page-stand-in.mjs");
  const ended = await w.onA(async (sh) => { const r = await sh.ask("studio:team-end", id); await until(() => svc.told.length > 0, 5000).catch(() => false); return (r && r.ended) || (r && r.error) || null; });
  const store = w.world.store(w.rec.rt);
  store.clear(); store.put("swept", "ended"); store.put("sweptAt", Date.now());
  await write(w.mirrorBNow(), w.keyAtB, (t) => withDesk(t, { id: w.D1.keyId, key: w.D1.pub, box: w.D1.box.pub, name: "Ada Quill" }));
  const page = async (sh) => {
    const lapse = await sh.ask("studio:relay-lapse"), teams = await sh.ask("studio:teams"), desks = await sh.ask("studio:desks", w.R.proj), out = {};
    for (const lang of ["en", "pl"]) {
      const L = loadPage({ api: { teams: () => teams }, uiLang: lang }), P = L.page;
      Object.assign(P.S, { screen: "projects", home: "team", teamPickDir: "", teams: teams.teams, projects: [], relayStand: lapse.teams, desks, desksLoadedFor: w.R.proj, teamDir: w.R.proj });
      P.S.teams.forEach((t) => { t.projects = [{ id: "x", name: "x", dir: w.R.proj }]; });
      P.__get("paintTeams")();
      const html = String(L.node("#main").innerHTML);
      out[lang] = { said: ((/data-lapse="taken">([^<]*)</.exec(html) || [])[1] || "").replace(/&#39;/g, "'"), end: html.includes('data-act="team-end"'), due: (lapse.due[0] || {}).key || "" };
    }
    return out;
  };
  const unknown = await w.onB(async (sh) => { await look(sh); return page(sh); });
  svc.mine = [id];
  const known = await w.onB(async (sh) => { await look(sh); const p = await page(sh); w.tB.down = true; const r = await sh.ask("studio:team-end", id); w.tB.down = false; return { p, r: (r && r.ended) || (r && r.error) || null }; });
  const is = (p, start) => ["en", "pl"].every((l) => p[l].said === tableSaid(start)[l] && p[l].end && p[l].due);
  const ok = { ended: ended === id, either: is(unknown, "This team is no longer on Etiuda's service."), known: is(known.p, "This team was ended on another computer."), goes: known.r === id && !K.keptTeam(w.teamsFileB, id) };
  check(Object.keys(ok).every((k) => ok[k]), "rsro13 a team ended on one of the leader's computers is said on the other as gone, and as ended there once the service tells it; End is offered on that computer and goes through"
    + " whatever its copy holds: " + JSON.stringify({ ok, ended, unknown, known }));
};
/* A TEAM'S KEY AND PEOPLE SENT TO THE LICENCE SERVICE (team/key). The service is a stand-in that keeps the latest list by key number and
   revision, as the real one does; the lab's desks hold no certificate, so who they belong to is written in the seat book here. */
async function rsroKeys(tag) {
  const w = await rsroWorld(tag), C = await import("../src/computer-key.mjs"), Q = await import("../service/licence/requests.mjs"), svc = { held: null, down: false, A: [], B: [] };
  const person = (word) => crypto.createHash("sha256").update("pseudonym\n" + word).digest("hex"), say = (status, doc) => ({ status, bytes: Buffer.from(JSON.stringify(doc), "utf8"), header: () => null });
  const after = (b) => !svc.held || b.epoch > svc.held.epoch || (b.epoch === svc.held.epoch && b.rev > svc.held.rev);
  const route = (list) => async (method, url, headers, body) => {
    if (w.hold && method === "PUT") return say(503, { error: "held by the leg" });
    if (!/\/team\/key$/.test(url)) return null;
    const b = JSON.parse(Buffer.from(body).toString("utf8"));
    list.push(b);
    if (svc.down) return say(503, { ok: false, reason: "unavailable" });
    if (!after(b)) return say(409, { ok: false, reason: "older", epoch: svc.held.epoch, rev: svc.held.rev });
    svc.held = b;
    return say(200, { ok: true, epoch: b.epoch, rev: b.rev, people: b.people.length });
  };
  w.tA.answer = route(svc.A); w.tB.answer = route(svc.B);
  const book = (ud, whose) => fs.writeFileSync(path.join(ud, "desk-seats.json"), JSON.stringify({ [w.rec.team]: { desks: Object.fromEntries(whose.map(([d, word]) =>
    [d.keyId, word ? { state: "seated", seat: person(word), until: Date.now() + 86400000, last: person(word) } : { state: "none", seat: "", until: 0 }])) } }));
  const computers = {};
  for (const ud of [w.R.ud, w.udB]) {
    const own = C.makeComputer(shellVault());
    fs.writeFileSync(path.join(ud, "computer-key.json"), JSON.stringify(own));
    computers[ud] = own.key;
    book(ud, [[w.D1, "ada"], [w.D2, "ben"], [w.D3, "ada"]]);
  }
  const look = async (sh) => { await sh.relaySync(); if (sh.mod.teamKeysNow) await sh.mod.teamKeysNow(); };
  const change = async (dir, key, fn) => writeTeam(dir, fn((await heldTeam(dir, { key })).team), { key, passphrase: labSecret(key) });
  const rank = async (dir, key) => { const t = (await heldTeam(dir, { key })).team; return t.epoch + ":" + t.rev; };
  const signed = (b, computer) => b.lead === w.s.lead.public && b.computer === computer
    && [[b.lead, b.sig], [b.computer, b.csig]].every(([pub, sig]) => crypto.verify(null, Q.teamKeyBytes(b), crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(pub, "hex")]), format: "der", type: "spki" }), Buffer.from(sig, "hex")));
  return { w, svc, person, book, computers, look, change, rank, signed, of: (b) => b && b.epoch + ":" + b.rev, people: (...words) => words.map(person).sort().join() };
}
/* A computer signed in with this build tells the team it already leads; a person taken off goes with the new key and their computer's key; a
   person let in waits until the book says who they are, and their list until the relay holds it. No revision is ever sent with two lists. */
LEGS.rstk1 = async () => {
  let x = null;
  try { x = await rsroKeys("rstk1"); } catch (e) { check(false, "rstk1 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, svc, look, of } = x, D4 = deskKeys(), dir = w.mirrorA, key = w.R.keyAt, got = {}, last = () => svc.A[svc.A.length - 1] || null;
  await w.onA(async (sh) => {
    await look(sh); await look(sh);
    got.first = { n: svc.A.length, b: last(), at: await x.rank(dir, key) };
    await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true);
    await until(() => svc.held && svc.held.epoch === 2, 5000).catch(() => false); await look(sh);
    got.off = { b: last(), at: await x.rank(dir, key), key: Buffer.from((K.teamKeysOf(w.R.teamsFile, w.R.vault)[w.rec.team] || {})[2] || "").toString("hex") };
    const n = svc.A.length;
    await x.change(dir, key, (t) => withDesk(t, { id: D4.keyId, key: D4.pub, box: D4.box.pub }));
    await look(sh);
    got.unknown = svc.A.length - n;
    w.hold = true;
    await x.change(dir, key, (t) => withName(t, "Harbour"));
    x.book(w.R.ud, [[w.D1, "ada"], [w.D3, "ada"], [D4, "cleo"]]);
    await look(sh);
    got.held = svc.A.length - n;
    w.hold = false;
    for (let i = 0; i < 40 && svc.A.length === n; i++) { await look(sh); await wait(50); }
    got.on = { n: svc.A.length - n, b: last(), at: await x.rank(dir, key) };
  });
  const lists = {};
  svc.A.forEach((b) => { (lists[of(b)] = lists[of(b)] || new Set()).add(JSON.stringify([b.key, b.people.slice().sort(), b.removed.slice().sort()])); });
  const is = (g, people, removed, k) => !!g.b && of(g.b) === g.at && g.b.team === w.rec.team && g.b.people.slice().sort().join() === people && g.b.removed.join() === removed && g.b.key === k && x.signed(g.b, x.computers[w.R.ud]);
  const ok = { first: got.first.n === 1 && is(got.first, x.people("ada", "ben"), "", w.k1.toString("hex")), off: is(got.off, x.people("ada"), w.D2.pub, got.off.key) && got.off.key.length === 64,
    unknown: got.unknown === 0, held: got.held === 0, on: got.on.n === 1 && is(got.on, x.people("ada", "cleo"), w.D2.pub, got.off.key), one: Object.values(lists).every((s) => s.size === 1) };
  check(Object.keys(ok).every((k) => ok[k]), "rstk1 the team's key and people are sent to the service once for a team already led, after a person taken off with their computer's key, and after one let in, only"
    + " once the relay holds that revision and the person is known, one list a revision: " + JSON.stringify({ ok, sent: svc.A.map((b) => [of(b), b.people.length, b.removed.length]) }));
};
/* The service out of reach for two changes: what is owed is sent at the next start, the latest list alone, and once the service holds it, nothing. */
LEGS.rstk2 = async () => {
  let x = null;
  try { x = await rsroKeys("rstk2"); } catch (e) { check(false, "rstk2 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, svc, look, of } = x, dir = w.mirrorA, key = w.R.keyAt;
  svc.down = true;
  const early = await w.onA(async (sh) => {
    await look(sh);
    const was = of(svc.A[svc.A.length - 1]);
    await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true); await look(sh);
    return { was, n: svc.A.length };
  });
  svc.down = false;
  await w.onA(async (sh) => { await look(sh); await look(sh); });
  const then = svc.A.slice(early.n), at = await x.rank(dir, key);
  await w.onA(look);
  const again = svc.A.length - early.n - then.length;
  const ok = { tried: early.n > 1 && !!early.was, sent: then.length === 1 && of(then[0]) === at && at !== early.was && then[0].people.join() === x.people("ada") && then[0].removed.join() === w.D2.pub, held: of(svc.held) === at, after: again <= 1 };
  check(Object.keys(ok).every((k) => ok[k]), "rstk2 a team's key the service could not take is owed, and the next start sends the latest list alone: " + JSON.stringify({ ok, at, early, then: then.map(of), again }));
};
/* The leader's other computer changed the team, and its list is held, before this one has heard of it from the relay. The service's answer alone
   brings the later file in, and then its list is sent; the older one is never sent again, nor is a revision between the two. A list of the very
   revision the service holds counts as sent. */
LEGS.rstk3 = async () => {
  let x = null;
  try { x = await rsroKeys("rstk3"); } catch (e) { check(false, "rstk3 the lab did not stand: " + (e && e.stack || e)); return; }
  const { w, svc, look, of } = x, D4 = deskKeys(), words = [[w.D1, "ada"], [w.D2, "ben"], [w.D3, "ada"], [D4, "cleo"]], real = w.tB.request;
  const was = await x.rank(w.mirrorBNow(), w.keyAtB), cut = w.seqNow();
  await w.onA(async (sh) => { x.book(w.R.ud, words); await x.change(w.mirrorA, w.R.keyAt, (t) => withDesk(t, { id: D4.keyId, key: D4.pub, box: D4.box.pub })); await look(sh); });
  const later = svc.held;
  x.book(w.udB, words);
  /* What the relay took after B's last look is out of B's sight until the service has answered B once. */
  w.tB.request = async (method, url, headers, body) => {
    const r = await real(method, url, headers, body);
    if (svc.B.length || method !== "GET" || !/\/since\/\d+/.test(String(url)) || r.status !== 200) return r;
    const list = JSON.parse(Buffer.from(r.bytes).toString("utf8"));
    return Array.isArray(list) ? Object.assign({}, r, { bytes: Buffer.from(JSON.stringify(list.filter((e) => !(e && e.seq > cut))), "utf8") }) : r;
  };
  await w.onB(async (sh) => { await sh.relaySync(); await until(() => svc.B.length > 1, 8000).catch(() => false); });
  const taken = svc.B.splice(0), told = { was, later: of(later), B: taken.map(of), in: await x.rank(w.mirrorBNow(), w.keyAtB) };
  /* Two revisions later held than B's own: the one between is not sent, the one held is. */
  svc.held = { epoch: later.epoch, rev: later.rev + 2 };
  const steps = [];
  await w.onB(async (sh) => {
    for (const name of ["", "One", "Two"]) {
      if (name) await x.change(w.mirrorBNow(), w.keyAtB, (t) => withName(t, name));
      const n = svc.B.length;
      await look(sh); await look(sh);
      steps.push(svc.B.slice(n).map(of).join());
    }
  });
  const ok = { order: told.B.length === 2 && told.B[0] === was && told.B[1] === told.later && was !== told.later && told.in === told.later,
    same: !!taken[1] && JSON.stringify([taken[1].key, taken[1].people.slice().sort(), taken[1].removed]) === JSON.stringify([later.key, later.people.slice().sort(), later.removed]) && x.signed(taken[1], x.computers[w.udB]),
    between: steps.join("|") === told.later + "||" + later.epoch + ":" + (later.rev + 2) };
  check(Object.keys(ok).every((k) => ok[k]), "rstk3 a list the service answers as older than the one it holds never counts as sent: the later file is taken in at once and its own list sent, the same as the"
    + " other computer's, no revision before the one held is sent again, and one held already counts as sent: " + JSON.stringify({ ok, told, steps }));
};
async function rsroAside(tag, failOnce) {
  let w = null;
  try { w = await rsroWorld(tag, failOnce ? { failOnce: ["resealAside"] } : undefined); } catch (e) { check(false, tag + " the lab did not stand: " + (e && e.stack || e)); return; }
  let hold = true, hide = false, cut = 0;
  const tA2 = Object.assign({}, w.tA, { request: async (method, url, headers, body) => {
    if (hold && method === "PUT") return { status: 503, bytes: Buffer.from("{\"error\":\"held by the leg\"}", "utf8"), header: () => null };
    const r = await w.tA.request(method, url, headers, body);
    if (!hide || method !== "GET" || !/\/since\/\d+/.test(String(url)) || !r || r.status !== 200) return r;
    let list = null;
    try { list = JSON.parse(Buffer.from(r.bytes).toString("utf8")); } catch { return r; }
    if (!Array.isArray(list)) return r;
    return Object.assign({}, r, { bytes: Buffer.from(JSON.stringify(list.filter((e) => !(e && e.seq > cut))), "utf8") });
  } });
  const store = () => w.world.store(w.rec.rt);
  const rootsAfter = (seq) => store().dump().filter(([k]) => k.startsWith("blob:")).map(([, v]) => JSON.parse(v))
    .filter((v) => v.seq > seq && !v.place && !v.del && v.writer === w.s.lead.keyId);
  const opens = (m, key) => {
    const ct = w.world.R.bucket.objects.get(m.obj);
    const r = ct && key ? w.world.B.openBlob({ blob: { id: m.id, epoch: m.epoch, supersedes: m.supersedes, writerKeyId: m.writer, counter: m.counter,
      nonce: m.nonce, signature: m.sig, ciphertext: ct }, relayTeamId: w.rec.rt, epoch: m.epoch, teamKey: key,
      trust: { lead: { keyId: w.s.lead.keyId, public: w.s.lead.public }, desks: [] }, counters: {} }) : null;
    return r && r.ok ? r.path : null;
  };
  const ecs = (dir) => { try { return fs.readdirSync(dir).filter((f) => f.endsWith(".ec")).sort(); } catch { return []; } };
  const removed = await w.onAWith(tA2, async (sh) => {
    const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D2.keyId, true);
    await shellSettled(sh).catch(() => {});
    return r && { removed: r.removed === undefined ? "absent" : r.removed, pending: r.pending || null, error: r.error || null, relay: w.relayEpoch() };
  });
  hold = false;
  cut = w.seqNow();
  await w.onB(async (sh) => { await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D1.keyId, true); await shellSettled(sh); });
  const k2b = (K.teamKeysOf(w.teamsFileB, shellVault())[w.rec.team] || {})[2];
  const seqP = w.seqNow();
  hide = true;
  const first = await w.onAWith(tA2, async (sh) => {
    const before = ecs(w.mirrorA);
    const pub = await sh.ask("studio:publish", w.R.proj, { notes: "Published after the move, before the move stands." });
    await shellSettled(sh).catch(() => {});
    const k2a = (K.teamKeysOf(w.R.teamsFile, w.R.vault)[w.rec.team] || {})[2];
    const made = ecs(w.mirrorA).filter((f) => before.indexOf(f) < 0);
    return { pub: pub && { error: pub.error || null, refused: pub.refused || null }, k2a: k2a ? Buffer.from(k2a) : null,
      ec: made[0] || ecs(w.mirrorA)[0] || "" };
  });
  hide = false;
  const bytes = first.ec ? read(w.mirrorA, first.ec) : null; /* as A published it, sealed under A's own key 2 */
  const rootsA = rootsAfter(seqP).map((m) => ({ seq: m.seq, e: m.epoch, a: first.k2a ? opens(m, first.k2a) : null, b: k2b ? opens(m, Buffer.from(k2b)) : null }));
  const underA = rootsA.filter((x) => x.e === 2 && x.a === first.ec).length;
  const seqL = w.seqNow();
  /* A's next start: no ask, waited on until the removal stands on top of B's file. */
  const later = await w.onA(async (sh) => {
    const stood = await until(() => w.relayEpoch() === 3 && removalsOfAny(w.R.teamsFile, w.rec.team).length === 0, 30000).catch(() => false);
    await shellSettled(sh).catch(() => {});
    const keys = (K.teamKeysOf(w.R.teamsFile, w.R.vault)[w.rec.team] || {});
    return { stood: !!stood, key2IsB: !!keys[2] && !!k2b && Buffer.compare(Buffer.from(keys[2]), Buffer.from(k2b)) === 0,
      waiting: removalsOfAny(w.R.teamsFile, w.rec.team).map((x) => x.desk), said: sh.said.slice(-12) };
  });
  const rootsLater = rootsAfter(seqL).map((m) => ({ seq: m.seq, e: m.epoch, b: k2b ? opens(m, Buffer.from(k2b)) : null }));
  /* Each desk as it reads: the keys its wraps in the relay's team files give it (B's file at key number 2, A's at 3, both read from
     their mirrors), key 1 as the roster gave it; then the newest live blob of the edition it can open, and the catalog inside. */
  const wrapsOf = async (dir, key) => { try { return (await heldTeam(dir, { key })).team; } catch { return null; } };
  const files = [await wrapsOf(w.mirrorBNow(), w.keyAtB), await wrapsOf(w.mirrorA, w.R.keyAt)].filter(Boolean);
  const keysOf = (D) => {
    const m = new Map([[1, w.k1]]);
    for (const t of files) {
      const e = t.roster.find((x) => x && x.desk && x.desk.id === D.keyId);
      let k = null;
      try { k = e && e.wrap ? Engine.hpkeRules().unwrapTeamKey(D.box.priv, e.wrap, w.rec.team, t.epoch, D.keyId) : null; } catch { k = null; }
      if (k) m.set(t.epoch, Buffer.from(k));
    }
    return m;
  };
  const Seal = Engine.sealRules();
  const published = (() => { try { return bytes && first.k2a ? Seal.openSealed(first.k2a, JSON.parse(bytes)) : null; } catch { return null; } })();
  const readAs = (D) => {
    const keys = keysOf(D);
    const live = store().dump().filter(([k]) => k.startsWith("blob:")).map(([, v]) => JSON.parse(v))
      .filter((v) => !v.place && !v.del && v.writer === w.s.lead.keyId).sort((a, b) => b.seq - a.seq);
    for (const m of live) {
      const ct = w.world.R.bucket.objects.get(m.obj), key = keys.get(m.epoch);
      const r = ct && key ? w.world.B.openBlob({ blob: { id: m.id, epoch: m.epoch, supersedes: m.supersedes, writerKeyId: m.writer, counter: m.counter,
        nonce: m.nonce, signature: m.sig, ciphertext: ct }, relayTeamId: w.rec.rt, epoch: m.epoch, teamKey: key,
        trust: { lead: { keyId: w.s.lead.keyId, public: w.s.lead.public }, desks: [] }, counters: {} }) : null;
      if (!r || !r.ok || r.path !== first.ec) continue;
      let doc = null, text = null;
      try { doc = JSON.parse(String(r.body)); } catch { doc = null; }
      const inner = doc ? keys.get(Number(doc.epoch)) : null;
      try { text = inner ? Seal.openSealed(inner, doc) : null; } catch { text = null; }
      return { seq: m.seq, blobEpoch: m.epoch, sealedEpoch: doc ? Number(doc.epoch) : null, keys: [...keys.keys()], reads: !!published && text === published };
    }
    return { keys: [...keys.keys()], reads: false };
  };
  const atK = readAs(w.D3), atX = readAs(w.D1);
  const readsK = atK.reads === true, readsX = atX.reads === true;
  const ok = {
    removalWaited: !!removed && removed.pending === w.D2.keyId && removed.relay === 1,
    sentUnderA: !!first.pub && !first.pub.error && !first.pub.refused && !!first.ec && underA >= 1,
    setAside: later.stood && later.key2IsB,
    /* The ring, which nothing here writes again, goes again under B's key 2 only by the re-send; the head is written again at the
       move on top (key number 3), so it shows nothing of it. */
    resent: rootsLater.some((x) => x.e === 2 && x.b === "etiuda-ring.json"),
    remainingReads: readsK,
    removedDoesNot: !readsX,
  };
  let after = null;
  if (failOnce) {
    /* A later removal on that team, pressed online once D2's stands: it goes through, the relay's file at epoch 4 naming no desk. */
    after = await w.onA(async (sh) => {
      const r = await sh.ask("studio:member-remove", w.R.proj, w.rec.team, w.D3.keyId, true);
      await shellSettled(sh).catch(() => {});
      return { reply: r && { removed: r.removed === undefined ? "absent" : r.removed, pending: r.pending || null, error: r.error || null },
        relay: w.relayEpoch(), a: await w.epochIn(w.mirrorA, w.R.keyAt) };
    });
    ok.refusedOnce = JSON.stringify(w.failed) === "[\"resealAside\"]";
    ok.laterRemoval = !!after.reply && after.reply.removed === w.D3.keyId && !after.reply.pending && !after.reply.error
      && after.relay === 4 && !!after.a && after.a.epoch === 4 && after.a.ids.length === 0;
  }
  check(Object.keys(ok).every((k) => ok[k]),
    tag + (failOnce ? " (its first reseal refused)" : "") + " an edition A published after its move, sealed under A's own key 2 in the pass the relay refused its team file, is sealed again under B's key 2 at A's next start with no ask, once A's key is set aside, and the ring goes again under it; D2's removal stands on top; the remaining desk, with the keys its wraps give it, reads the catalog A published, and the desk B removed does not: "
    + (failOnce ? "; a later removal on that team goes through: " : ": ")
    + JSON.stringify({ ok, removed, first: Object.assign({}, first, { k2a: !!first.k2a }), underA, rootsA, later, rootsLater, atK, atX, after, failed: w.failed, relay: w.relayEpoch() }));
}
LEGS.h2e = async () => {
  const world = await relayWorld(), lab = labDir("relay-h2e");
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay");
  signedIn(R.ud);
  const verbs = ["teamFacts", "teamKeyBack", "openProject", "startRelayTeam", "chooseTeam", "undoRelayTeam", "publishProject"];
  const threadA = (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("h2e-a"), env: R.env, thread: threadA });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
    await shellSettled(shellA);
  } finally { shellA.done(); }
  if (!recA) { check(false, "h2e profile A did not create the relay team"); return; }
  const rt = recA.rt, mirrorA = recA.folder;
  const seqOf = () => { const s = world.store(rt); return s ? (s.get("seq") || 0) : 0; };
  const beforeB = seqOf();
  const udB = path.join(lab, "b", "ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  fs.writeFileSync(keyAtB, JSON.stringify(R.made, null, 1) + "\n");
  granted(keyAtB, R.made.public);
  const teamsFileB = K.teamsFile(udB);
  const envB = { STUDIO_PROJECTS: path.dirname(R.proj), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  const threadB = (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {});
  signedIn(udB);
  const shellB = await loadStudioShell(udB, { relay: world.transport("h2e-b"), env: envB, thread: threadB });
  let replyB = null;
  try {
    replyB = await shellB.ask("studio:publish", R.proj, { notes: "Edition from the second computer." });
    await shellSettled(shellB);
  } finally { shellB.done(); }
  const recB = K.relayTeams(teamsFileB)[0] || null;
  const mirrorB = recB ? K.relayMirror(teamsFileB, recB.rt) : "";
  const same = (a, b) => !!a && !!b && path.resolve(String(a)).toLowerCase() === path.resolve(String(b)).toLowerCase();
  const ecB = replyB && replyB.ec ? path.resolve(String(replyB.ec)) : "";
  const upB = seqOf() > beforeB;
  const shelfFile = fs.readdirSync(R.proj).find((n) => /\.draft\.json$/i.test(n));
  const shelf = shelfFile ? ((JSON.parse(fs.readFileSync(path.join(R.proj, shelfFile), "utf8")).tags || []).find((t) => t && t.kind === "shelf") || {}).id : "";
  if (shelf) await R.S.addCard(R.proj, shelf, "Second opening", "From the first computer.");
  const beforeA = seqOf();
  const shellA2 = await loadStudioShell(R.ud, { relay: world.transport("h2e-a2"), env: R.env, thread: threadA });
  let replyA = null;
  try {
    replyA = await shellA2.ask("studio:publish", R.proj, { notes: "Edition from the first computer." });
    await shellSettled(shellA2);
  } finally { shellA2.done(); }
  const ecA = replyA && replyA.ec ? path.resolve(String(replyA.ec)) : "";
  const projectAfter = R.projectJson();
  const ok = {
    landedB: !!replyB && replyB.error == null && replyB.refused == null && same(replyB.folder, mirrorB) && same(path.dirname(ecB), mirrorB) && fs.existsSync(ecB),
    upB,
    kept: same(projectAfter.folder, mirrorA) && !same(projectAfter.folder, mirrorB),
    landedA: !!replyA && replyA.error == null && replyA.refused == null && same(replyA.folder, mirrorA) && same(path.dirname(ecA), mirrorA) && fs.existsSync(ecA),
    upA: seqOf() > beforeA,
    apart: !same(mirrorA, mirrorB),
  };
  check(Object.keys(ok).every((k) => ok[k] === true),
    "h2e profile B publishes into its own mirror and the edition goes up the relay, and A still publishes into its own: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ")
    + (replyB && replyB.error ? "; B " + JSON.stringify(replyB.error) : "")
    + (replyA && replyA.error ? "; A " + JSON.stringify(replyA.error) : ""));
};

/* rpm1 AN OLDER MIRROR NEVER REPLACES A NEWER RELAY EDITION. Two computers on one lead
   key, each with its own copy of the project. A publishes rev 1; B, whose project still says rev 1, publishes rev 2 through the
   relay. A, which already keeps the team, presses Publish again with its mirror and project at rev 1: the press catches up with
   the relay before it numbers, so the edition goes out above B's (rev 3, the folder said to have held rev 2), and B's rev 2 is
   never replaced by a rev 2 of A's. Red on the base: A numbered from its own mirror, wrote rev 2, and its catch-up then sent
   that file up as superseding B's. */
LEGS.rpm1 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rpm1");
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay");
  signedIn(R.ud);
  const verbs = ["teamFacts", "teamKeyBack", "openProject", "startRelayTeam", "chooseTeam", "undoRelayTeam", "publishProject"];
  const threadOf = (verb, ...a) => (verbs.includes(verb) ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("rpm1-a"), env: R.env, thread: threadOf });
  let recA = null, replyA1 = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
    await shellSettled(shellA);
    replyA1 = await shellA.ask("studio:publish", R.proj, { notes: "Edition one, from the first computer." });
    await shellSettled(shellA);
  } finally { shellA.done(); }
  if (!recA || !replyA1 || replyA1.rev !== 1) { check(false, "rpm1 profile A did not make the relay team and publish rev 1: " + JSON.stringify(replyA1 && (replyA1.error || replyA1.rev))); return; }
  const shaOfFile = (at) => crypto.createHash("sha256").update(fs.readFileSync(at)).digest("hex");
  const ecA1 = shaOfFile(replyA1.ec);
  /* B: the same lead key, and its own copy of the project as A left it, at rev 1. */
  const projB = path.join(lab, "b", "projects", path.basename(R.proj));
  fs.cpSync(R.proj, projB, { recursive: true });
  const udB = path.join(lab, "b", "ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  fs.writeFileSync(keyAtB, JSON.stringify(R.made, null, 1) + "\n");
  granted(keyAtB, R.made.public);
  const envB = { STUDIO_PROJECTS: path.dirname(projB), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  signedIn(udB);
  const shellB = await loadStudioShell(udB, { relay: world.transport("rpm1-b"), env: envB, thread: threadOf });
  let replyB = null;
  try {
    replyB = await shellB.ask("studio:publish", projB, { notes: "Edition two, from the second computer." });
    await shellSettled(shellB);
  } finally { shellB.done(); }
  /* A again, which keeps the team, its mirror and project still at rev 1. Its sync at start does not reach the relay (a computer
     waking with no network yet), so the mirror is still behind when the network is back and the lead presses Publish. */
  const tA2 = world.transport("rpm1-a2");
  tA2.down = true;
  const shellA2 = await loadStudioShell(R.ud, { relay: tA2, env: R.env, thread: threadOf });
  let replyA2 = null, behind = false;
  try {
    await shellSettled(shellA2);
    behind = fs.existsSync(String(replyA1.ec)) && shaOfFile(replyA1.ec) === ecA1;
    tA2.down = false;
    replyA2 = await shellA2.ask("studio:publish", R.proj, { notes: "Edition three, from the first computer." });
    await shellSettled(shellA2);
  } finally { shellA2.done(); }
  const ok = {
    b: !!replyB && replyB.error == null && replyB.refused == null && replyB.rev === 2,
    behind,
    above: !!replyA2 && replyA2.error == null && replyA2.refused == null && replyA2.rev === 3,
    said: !!replyA2 && replyA2.folderNewer === 2,
  };
  check(Object.keys(ok).every((k) => ok[k] === true),
    "rpm1 a computer whose mirror is behind the relay catches up before it numbers, so its edition goes above the newer one the relay holds and never replaces it: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ")
    + "; B rev " + JSON.stringify(replyB && (replyB.error || replyB.rev)) + ", A rev " + JSON.stringify(replyA2 && (replyA2.error || replyA2.rev))
    + ", folderNewer " + JSON.stringify(replyA2 && replyA2.folderNewer));
};

/* rnw1 A NEWER REVISION PUBLISHED FROM ANOTHER COMPUTER IS SAID BEFORE THE PRESS AND CAN BE BROUGHT IN. Two computers on one lead
   key. B publishes rev 2 from rev 1; A, whose draft was made from rev 1, opens the publish window: its plan names both revisions, the
   window says it in both languages, and rev 2 stands in A's Archive as it was published, counted as no publish of A's. One text
   restored from it leaves the line, the whole revision restored takes it away, the restore undone brings it back, and the publish
   after the restore is rev 3 with B's reply in it. A revision that comes in only with the press is named in the window before
   anything goes out. Red on the base: the plan names no newer revision and the Archive holds rev 1 alone. */
LEGS.rnw1 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rnw1");
  const R = await leadAtRest(path.join(lab, "a"), "Lantern Quay"), S = R.S;
  signedIn(R.ud);
  const verbs = ["teamFacts", "teamKeyBack", "openProject", "listProjects", "startRelayTeam", "chooseTeam", "undoRelayTeam", "publishProject", "publishPlan",
    "archiveTimeline", "restoreEdition", "diffEditions", "unsentRevision", "publishSent", "owedSent", "sendOwedTo", "publishKept"];
  let failSent = false;
  const threadOf = (verb, ...a) => { if (failSent && verb === "publishSent") throw new Error("the record is held"); return verbs.includes(verb) ? S[verb](...a) : {}; };
  const draftOf = (dir) => { const p = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")); return JSON.parse(fs.readFileSync(path.join(dir, p.draft || "draft.json"), "utf8")); };
  const A = async (tag, act) => { const sh = await loadStudioShell(R.ud, { relay: world.transport("rnw1-" + tag), env: R.env, thread: threadOf }); try { return await act(sh); } finally { sh.done(); } };
  const card = draftOf(R.proj).cards[0], shelf = card.shelf;
  let recA = null;
  const a1 = await A("a", async (sh) => {
    await madeWithCatalog(sh, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
    await shellSettled(sh);
    const r = await sh.ask("studio:publish", R.proj, {});
    await shellSettled(sh);
    return r;
  });
  if (!recA || !a1 || a1.rev !== 1) { check(false, "rnw1 the first computer did not make the relay team and publish rev 1: " + JSON.stringify(a1 && (a1.error || a1.rev))); return; }
  const projB = path.join(lab, "b", "projects", path.basename(R.proj)), udB = path.join(lab, "b", "ud"), keyAtB = path.join(udB, "signing-key.json");
  fs.cpSync(R.proj, projB, { recursive: true });
  fs.mkdirSync(udB, { recursive: true });
  fs.writeFileSync(keyAtB, JSON.stringify(R.made, null, 1) + "\n");
  granted(keyAtB, R.made.public);
  signedIn(udB);
  const envB = { STUDIO_PROJECTS: path.dirname(projB), STUDIO_SIGNING_KEY: keyAtB, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB };
  const B = async (tag, act) => { const sh = await loadStudioShell(udB, { relay: world.transport("rnw1-" + tag), env: envB, thread: threadOf }); try { return await act(sh); } finally { sh.done(); } };
  const published = (sh, dir, o) => sh.ask("studio:publish", dir, o || {}).then(async (r) => { await shellSettled(sh); return r; });
  await S.saveCard(projB, card.id, { body: { en: "Good day from the second computer." } });
  await S.addCard(projB, shelf, "Second opening", "Made on the second computer.");
  const b2 = await B("b", (sh) => published(sh, projB));
  const theirs = fs.readFileSync(path.join(projB, "archive", String(b2 && b2.edition), "catalog.ec"), "utf8");
  /* A's own work from rev 1, before it knows. */
  await S.addCard(R.proj, shelf, "Third opening", "Made on the first computer.");
  const seen = await A("a2", async (sh) => {
    await until(() => { const p = path.join(recA.folder, path.basename(String(a1.ec))); try { return S.publishPlan && JSON.parse(fs.readFileSync(path.join(recA.folder, "etiuda-head.json"), "utf8")).editions[0].rev === 2 && fs.existsSync(p); } catch { return false; } }, 20000);
    /* Before the Archive took it: with no key that opens it, only the signed head names it. */
    const shut = await S.publishPlan(R.proj, { userData: R.ud, teamKeys: {}, leadKey: R.keyAt });
    const plan = await sh.ask("studio:publish-plan", R.proj);
    const arch = await sh.ask("studio:archive", R.proj);
    const row = (arch.editions || []).find((e) => e.rev === 2) || null;
    const own = (arch.editions || []).find((e) => e.rev === 1) || null;
    const bytes = row ? fs.readFileSync(row.file, "utf8") : "";
    const diff = row && own ? await sh.ask("studio:diff", R.proj, own.edition, row.edition) : null;
    const opened = await S.openProject(R.proj);
    if (row) await S.restoreText(R.proj, card.id, row.edition);
    const oneText = draftOf(R.proj).cards[0].body.en, afterText = await sh.ask("studio:publish-plan", R.proj);
    const whole = row ? await sh.ask("studio:edition-restore", R.proj, row.edition) : null;
    const afterWhole = await sh.ask("studio:publish-plan", R.proj);
    if (whole && !whole.refused) await S.undoBulk(R.proj);
    const afterUndo = await sh.ask("studio:publish-plan", R.proj);
    if (row) await sh.ask("studio:edition-restore", R.proj, row.edition);
    const rolled = (await S.changesSince(R.proj)).list.find((e) => e.did && e.did.kind === "rollback");
    if (rolled) await S.undoChange(R.proj, rolled.n, null, { later: rolled.later, unlisted: rolled.unlisted });
    const afterList = await sh.ask("studio:publish-plan", R.proj);
    if (row) await sh.ask("studio:edition-restore", R.proj, row.edition);
    const a3 = await published(sh, R.proj, { coverNewer: 2 });
    const end = await sh.ask("studio:archive", R.proj);
    return { shut, plan, arch, row, bytes, diff, opened, oneText, afterText, whole, afterWhole, afterUndo, afterList, a3, end };
  });
  const x = seen, named = (p) => JSON.stringify(p && p.newer);
  check(named(x.plan) === JSON.stringify({ rev: 2, from: 1, opens: true }) && x.plan.next === 3 && x.plan.rev === 1,
    "rnw1a the plan names the revision the team holds and the one this draft was made from, and publishing stays rev 3: " + JSON.stringify([x.plan && x.plan.newer, x.plan && x.plan.next]));
  check(named(x.shut) === JSON.stringify({ rev: 2, from: 1, opens: false }) && x.shut.next === 3,
    "rnw1b where no key here opens the file, the team's signed head names it, it is said not to open, and it counts towards the next number: " + JSON.stringify([x.shut && x.shut.newer, x.shut && x.shut.next]));
  check(!!x.row && x.row.elsewhere === true && x.row.edition !== String(a1.edition) && x.row.edition.indexOf(String(b2.edition)) === 0 && x.bytes === theirs
      && x.arch.editions.map((e) => e.rev).join() === "1,2" && x.opened.editions.length === 1 && x.opened.kept === 2 && x.opened.project.rev === 1
      && !!x.diff && !x.diff.error && ["new", "changed"].every((how) => x.diff.items.filter((it) => it.kind === "reply" && it.how === how).length === 1),
    "rnw1c it stands in the Archive byte for byte as published, marked, after rev 1 and comparable with it, and counts as no publish of this computer's: "
    + JSON.stringify([x.row && [x.row.edition, x.row.elsewhere], x.bytes === theirs, x.arch && x.arch.editions && x.arch.editions.map((e) => e.rev), x.opened.editions, x.opened.kept, x.diff && (x.diff.error || x.diff.items.map((it) => it.kind + " " + it.how))]));
  check(x.oneText === "Good day from the second computer." && named(x.afterText) === JSON.stringify({ rev: 2, from: 1, opens: true }),
    "rnw1d one text restored from it leaves the line: " + JSON.stringify([x.oneText, x.afterText && x.afterText.newer]));
  check(!!x.whole && !x.whole.error && !x.whole.refused && x.afterWhole.newer === null && named(x.afterUndo) === named(x.plan) && named(x.afterList) === named(x.plan),
    "rnw1e the whole revision restored takes the line away, and its Undo, from the bar or from the list, brings it back: " + JSON.stringify([x.whole && x.whole.error, x.afterWhole.newer, x.afterUndo.newer, x.afterList.newer]));
  const out = x.a3 && x.a3.archive ? JSON.parse(fs.readFileSync(path.join(x.a3.archive, "catalog.ec"), "utf8")) : { cards: [] };
  check(!!x.a3 && x.a3.error == null && x.a3.rev === 3 && !x.a3.folderNewer && out.cards.some((c) => c.title.en === "Second opening")
      && new Set([a1.edition, b2.edition, x.a3.edition]).size === (a1.edition === b2.edition ? 2 : 3) && x.a3.edition !== b2.edition
      && x.end.editions.map((e) => e.rev + (e.elsewhere ? "*" : "")).join() === "1,2*,3" && !("draftFrom" in R.projectJson()),
    "rnw1f the publish after it is rev 3 under a date no revision has, holds the other computer's reply, and nothing says the folder was ahead: "
    + JSON.stringify([x.a3 && (x.a3.error || [x.a3.rev, x.a3.edition, x.a3.folderNewer]), b2.edition, x.end.editions && x.end.editions.map((e) => e.rev + (e.elsewhere ? "*" : ""))]));
  /* B again, its draft from rev 2; then A presses over a window painted before B's rev 4 was known. */
  const b4 = await B("b2", (sh) => published(sh, projB));
  const late = await A("a3", async (sh) => ({ held: await published(sh, R.proj, { coverNewer: 0 }), rev: R.projectJson().rev, plan: await sh.ask("studio:publish-plan", R.proj),
    gone: await published(sh, R.proj, { coverNewer: 4 }) }));
  check(!!b4 && b4.rev === 4 && late.held.refused === "changed" && late.rev === 3 && named(late.plan) === JSON.stringify({ rev: 4, from: 3, opens: true }) && late.gone.rev === 5,
    "rnw1g a revision the window had not named stops the press once, and goes on once it is named: " + JSON.stringify([b4 && (b4.error || b4.rev), late.held.refused, late.rev, late.plan.newer, late.gone.error || late.gone.rev]));
  /* The words in the window; the marks on the Archive's rows are tests/archive-page.mjs ap12, on a page that is drawn. */
  const { loadPage, publishWindow } = await import("./page-stand-in.mjs");
  const textOf = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").split("\u00a0").join(" ").replace(/\s+/g, " ");
  const WORDS = { en: ["The team already has rev 2 from another computer", "Publishing this draft removes what changed there. To keep it, restore it from the Archive first.",
      "Revision 2 cannot be opened on this computer yet, so its changes cannot be brought into this draft for now."],
    pl: ["Zespół ma już wersję 2 z innego komputera", "Publikacja tego szkicu usunie tamte zmiany. Aby je zachować, należy najpierw przywrócić je z Archiwum.",
      "Wersji 2 nie można jeszcze otworzyć na tym komputerze, więc jej zmian nie da się na razie przenieść do szkicu."] };
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api: {}, uiLang: lang }), P = home.page, W = WORDS[lang];
    Object.assign(P.S, { open: x.opened, screen: "project", section: "archive", lang: "en", tabs: [{ dir: R.proj, name: "Lantern Quay", rev: 1 }], host: { langs: S.builtLangs() } });
    const shown = (plan) => textOf(publishWindow(P, plan).sec("checks"));
    const on = shown(x.plan), shut = shown(Object.assign({}, x.plan, { newer: x.shut.newer })), off = shown(x.afterWhole);
    check(on.includes(W[0] + " " + W[1]) && !on.includes(W[2]) && shut.includes(W[0]) && shut.includes(W[2]) && !shut.includes(W[1]) && !off.includes(W[0].slice(0, 20))
        && /data-act="do-publish"/.test(publishWindow(P).foot),
      "rnw1h " + lang + " the window says the other computer's revision and the way to keep the changes, or that it does not open here yet, and nothing once restored: "
      + JSON.stringify([on.includes(W[0]), on.includes(W[1]), shut.includes(W[2]), off.includes(W[0].slice(0, 20))]));
  }
  /* A revision kept here counts towards the next number though no file of the team's is there to say so, and where this computer never
     published the catalog the window names no revision the draft was made from. A retirement is this computer's own line's alone. */
  const bare = path.join(lab, "bare"), fresh = path.join(lab, "fresh");
  fs.cpSync(R.proj, bare, { recursive: true });
  fs.cpSync(R.proj, fresh, { recursive: true });
  const recordOf = (dir, act) => { const at = path.join(dir, "project.json"), doc = JSON.parse(fs.readFileSync(at, "utf8")); act(doc); fs.writeFileSync(at, JSON.stringify(doc)); };
  const last5 = String(late.gone.edition);
  fs.renameSync(path.join(bare, "archive", last5), path.join(lab, "rev-5"));
  recordOf(bare, (d) => { delete d.teams; d.folder = path.join(lab, "elsewhere-place"); d.rev = 3; });
  const planBare = await S.publishPlan(bare, { userData: R.ud, leadKey: R.keyAt });
    fs.renameSync(path.join(fresh, "archive"), path.join(lab, "fresh-archive"));
  fs.renameSync(path.join(fresh, "elsewhere"), path.join(lab, "fresh-elsewhere"));
  recordOf(fresh, (d) => { d.rev = 0; d.edition = ""; delete d.draftFrom; });
  const planFresh = await S.publishPlan(fresh, { userData: R.ud, leadKey: R.keyAt, teamKeys: K.teamKeysOf(R.teamsFile, R.vault) });
  check(planBare.next === 5 && named(planFresh) === JSON.stringify({ rev: 5, from: 0, opens: true }),
    "rnw1i the next number is past a revision another computer published, with no file of the team's to name it, and a catalog never published here was made from none: "
    + JSON.stringify([planBare.next, planFresh.newer]));
  /* one retired here, live in the other computer's, then retired here still */
  const own = path.join(lab, "own");
  fs.cpSync(bare, own, { recursive: true });
  const archOf = (name) => path.join(own, name, "catalog.ec");
  const names = fs.readdirSync(path.join(own, "archive")).sort(), others = fs.readdirSync(path.join(own, "elsewhere")).sort();
  const patch = (at, retired) => { const doc = JSON.parse(fs.readFileSync(at, "utf8")); doc.cards[0].retired = retired; if (!retired) delete doc.cards[0].retired; fs.writeFileSync(at, JSON.stringify(doc)); };
  patch(archOf("archive/" + names[0]), true); patch(archOf("elsewhere/" + others[0]), false); patch(archOf("archive/" + names[1]), true);
  const hist = await S.cardHistory(own, card.id);
  patch(archOf("archive/" + names[0]), false); patch(archOf("elsewhere/" + others[0]), true); patch(archOf("archive/" + names[1]), false);
  const histB = await S.cardHistory(own, card.id);
  check(hist.retiredIn === names[0] && hist.retiredRev === 1 && histB.retiredIn === null,
    "rnw1j the revision a reply was retired in is this computer's own, never the other's and never lost to it: " + JSON.stringify([hist.retiredIn, hist.retiredRev, histB.retiredIn, names]));

  /* THE SAME NUMBER, OTHER CONTENT. B publishes rev 6 while A, with no connection, publishes its own rev 6. Until A syncs its own is
     still owed and nothing is said; the sync finds the other's, says so once, and A's stays in its Archive, marked, and is shown nowhere
     as published. Then the same with B two revisions on by the time A is back, so the team's is past A's number. */
  await S.saveCard(projB, card.id, { body: { en: "Good evening from the second computer." } });
  const b6 = await B("b3", (sh) => published(sh, projB));
  const clashing = async (tag, meanwhile, then) => {
    const t = world.transport("rnw1-" + tag), nudged = [], hidden = [], err = process.stderr.write;
    t.down = true;
    const sh = await loadStudioShell(R.ud, { relay: t, env: R.env, thread: threadOf });
    try {
      sh.win.webContents.send = (ch) => { nudged.push(ch); };
      const pressed = await sh.ask("studio:publish", R.proj, { coverNewer: 0 });
      const owed = { plan: await sh.ask("studio:publish-plan", R.proj), arch: await sh.ask("studio:archive", R.proj), due: (await sh.ask("studio:relay-lapse")).due };
      await meanwhile();
      t.down = false;
      process.stderr.write = (x, ...a) => { if (/still to be sent could not|could not be tried again/.test(String(x))) hidden.push(String(x)); return err.call(process.stderr, x, ...a); };
      try { await sh.relaySync(); await shellSettled(sh); } finally { process.stderr.write = err; }
      const due = (await sh.ask("studio:relay-lapse")).due, again = (await sh.ask("studio:relay-lapse")).due;
      const told = nudged.indexOf("studio:relay-lapse-due") >= 0;
      if (due[0]) await sh.ask("studio:relay-lapse-seen", [{ team: due[0].team, key: due[0].key }]);
      await sh.relaySync();
      const dueAfter = (await sh.ask("studio:relay-lapse")).due;
      /* What the team's place holds, opened, and what this computer's record says of the team. */
      const record = JSON.parse(fs.readFileSync(path.join(R.proj, "project.json"), "utf8")), sealed = JSON.parse(fs.readFileSync(path.join(recA.folder, record.fileName), "utf8"));
      const holds = Engine.sealRules().openSealed(K.teamKeysOf(R.teamsFile, R.vault)[recA.team][sealed.epoch], sealed);
      return Object.assign({ pressed, owed, due, again, told, dueAfter, hidden, holds, teamRow: record.teams[0] }, await then(sh));
    } finally { sh.done(); }
  };
  await S.addCard(R.proj, shelf, "Fourth opening", "Made on the first computer, with no connection.");
  const marksOf = (arch) => (arch.editions || []).map((e) => e.rev + (e.elsewhere ? "*" : e.fromOther ? "+" : "") + (e.unsent ? "!" : "")).join();
  const hit = await clashing("a4", async () => {}, async (sh) => {
    const plan = await sh.ask("studio:publish-plan", R.proj), arch = await sh.ask("studio:archive", R.proj), open = await S.openProject(R.proj);
    const row = S.listProjects(path.dirname(R.proj), { userData: R.ud }).projects.find((p) => p.id === open.project.id);
    const since = await S.changedSince(R.proj), list = await S.changesSince(R.proj);
    const mine = (arch.editions || []).find((e) => e.unsent), theirRow = (arch.editions || []).find((e) => e.rev === 6 && e.elsewhere);
    const whole = theirRow ? await sh.ask("studio:edition-restore", R.proj, theirRow.edition) : null;
    const restored = await sh.ask("studio:publish-plan", R.proj);
    if (whole && !whole.refused) await S.undoBulk(R.proj);
    const back = await sh.ask("studio:publish-plan", R.proj);
    const text = mine ? JSON.parse(fs.readFileSync(mine.file, "utf8")) : { cards: [] };
    return { plan, arch, open, row, since, list, whole, restored, back, text };
  });
  const UNSENT6 = JSON.stringify({ rev: 6, from: 5, opens: true, unsent: 6 });
  check(b6 && b6.rev === 6 && hit.pressed.rev === 6 && hit.pressed.syncFailed === true && hit.owed.plan.newer === null && hit.owed.plan.rev === 6
      && marksOf(hit.owed.arch) === "1,2*,3,4*,5,6" && hit.owed.due.length === 0,
    "rnw1k a revision published with no connection stands as this computer's own while it is still to be sent: "
    + JSON.stringify([b6 && (b6.error || b6.rev), hit.pressed.error || hit.pressed.rev, hit.pressed.syncFailed, hit.owed.plan.newer, marksOf(hit.owed.arch), hit.owed.due.length]));
  const d6 = hit.due[0] || {};
  check(hit.told && hit.due.length === 1 && hit.again.length === 1 && d6.step === "unsent" && d6.rev === 6 && d6.next === 7 && d6.dir === R.proj && d6.names.join() === "Lantern Quay" && hit.dueAfter.length === 0,
    "rnw1l the sync that finds the other computer's revision in its place says so once, naming the catalog, the number and the next: " + JSON.stringify([hit.told, hit.due, hit.again.length, hit.dueAfter.length]));
  check(named(hit.plan) === UNSENT6 && hit.plan.next === 7 && marksOf(hit.arch) === "1,2*,3,4*,5,6!,6*" && hit.text.cards.some((c) => c.title.en === "Fourth opening")
      && hit.restored.newer === null && hit.restored.next === 7 && named(hit.back) === UNSENT6,
    "rnw1m the plan names both, the next number is past both, this computer's own stays in the Archive marked as not sent, and only the whole of the other restored takes the line away: "
    + JSON.stringify([hit.plan.newer, hit.plan.next, marksOf(hit.arch), hit.whole && hit.whole.error, hit.restored.newer, hit.back.newer]));
  check(hit.plan.rev === 5 && hit.plan.editions === 3 && hit.plan.was === last5 && hit.plan.published === last5.slice(0, 10) && !hit.plan.strip.first
      && hit.plan.strip.groups.some((g) => g.cards.indexOf("n") >= 0) && hit.open.project.rev === 5 && hit.open.project.edition === last5 && hit.open.editions.length === 3 && hit.open.kept === 7
      && hit.row.rev === 5 && hit.row.lastEdition === last5 && hit.row.editions === 3 && hit.since.edition === last5 && hit.since.counts.n === 1
      && hit.list.rev === 5 && hit.list.next === 7 && hit.list.list.length > 0,
    "rnw1n the one never sent is counted as published nowhere: the window, the open catalog, the list of catalogs and the changes go by rev 5: "
    + JSON.stringify([hit.plan.rev, hit.plan.editions, hit.plan.was, hit.plan.published, hit.open.project.rev, hit.open.editions, hit.open.kept, hit.row && [hit.row.rev, hit.row.lastEdition, hit.row.editions], hit.since.edition, hit.since.counts, [hit.list.rev, hit.list.next, hit.list.list.length]]));
  const text6 = fs.readFileSync(path.join(projB, "archive", String(b6.edition), "catalog.ec"), "utf8");
  check(hit.holds === text6 && hit.teamRow.why === "other" && (hit.teamRow.owed || []).join() === hit.pressed.edition && hit.hidden.length === 0,
    "rnw1z the retry leaves the other computer's revision of the same number where the team has it, the row says the team has another, and no fault of the look is hidden: "
    + JSON.stringify([hit.holds === text6, hit.teamRow.why, hit.teamRow.owed, hit.hidden]));
  const a7 = await A("a5", async (sh) => ({ r: await published(sh, R.proj, { coverNewer: 6 }), plan: await sh.ask("studio:publish-plan", R.proj), due: (await sh.ask("studio:relay-lapse")).due }));
  check(a7.r.rev === 7 && !a7.r.syncFailed && a7.plan.newer === null && a7.plan.rev === 7 && a7.due.length === 0,
    "rnw1o the next publish is past both, reaches the team and leaves nothing to say: " + JSON.stringify([a7.r.error || a7.r.rev, a7.r.syncFailed, a7.plan.newer, a7.plan.rev, a7.due.length]));
  const far = await clashing("a6", async () => { await B("b4", async (sh) => { await published(sh, projB); await S.saveCard(projB, card.id, { body: { en: "Two revisions on." } }); return published(sh, projB); }); },
    async (sh) => ({ plan: await sh.ask("studio:publish-plan", R.proj), arch: await sh.ask("studio:archive", R.proj) }));
  check(far.pressed.rev === 8 && named(far.plan) === JSON.stringify({ rev: 9, from: 7, opens: true, unsent: 8 }) && far.plan.next === 10 && far.plan.rev === 7
      && marksOf(far.arch) === "1,2*,3,4*,5,6!,6*,7,8!,9*" && (far.due[0] || {}).rev === 8,
    "rnw1p where the other computer is further on by then, this computer's own is still found as never sent: "
    + JSON.stringify([far.pressed.error || far.pressed.rev, far.plan.newer, far.plan.next, far.plan.rev, marksOf(far.arch), far.due.map((d) => d.rev)]));

  /* THE OTHER COMPUTER'S REVISION COMES IN THROUGH THE PERSON'S OWN CATALOGS (src/catalog-travel.cjs), its draft with it. After this computer's was
     marked, both marks stand, both can be restored and the warning stands until a publish; before this computer's copy of the team has it, nothing is marked. */
  const CT = nodeRequire("../src/catalog-travel.cjs"), older = Engine.editionRules().catalogEditionOlder;
  const landed = () => { const b = CT.bundleRead(CT.bundleOf(projB, { older }).text, JSON.parse(fs.readFileSync(path.join(projB, "project.json"), "utf8")).id);
    CT.landBundle(path.dirname(R.proj), R.proj, b, { write: (at, text) => fs.writeFileSync(at, text) }, null); return b.edition.name; };
  const owedOf = () => (JSON.parse(fs.readFileSync(path.join(R.proj, "project.json"), "utf8")).teams || []).flatMap((r) => r.owed || []);
  const shut = world.transport("rnw1-shut"), offA = async (act) => { shut.down = true; const sh = await loadStudioShell(R.ud, { relay: shut, env: R.env, thread: threadOf }); try { return await act(sh); } finally { sh.done(); } };
  const look = async (sh) => ({ plan: await sh.ask("studio:publish-plan", R.proj), arch: await sh.ask("studio:archive", R.proj), owed: owedOf() });
  const owedWas = owedOf(), theirs9 = landed(), in9 = await offA(async (sh) => {
    const now = await look(sh), back = {};
    for (const e of now.arch.editions.filter((e) => e.unsent && e.rev === 8 || e.edition === theirs9)) {
      const r = await sh.ask("studio:edition-restore", R.proj, e.edition);
      back[e.rev] = [r.error || r.refused || "", (await sh.ask("studio:publish-plan", R.proj)).newer === null];
      if (!r.refused) await S.undoBulk(R.proj);
    }
    return Object.assign(now, { back, after: await sh.ask("studio:publish-plan", R.proj) });
  });
  check(named(in9.plan) === JSON.stringify({ rev: 9, from: 9, opens: true, unsent: 8 }) && marksOf(in9.arch) === "1,2*,3,4*,5,6!,6*,7,8!,9+" && in9.after.newer === null
      && JSON.stringify(in9.owed) === JSON.stringify(owedWas) && owedWas.length === 1 && Object.keys(in9.back).join() === "8,9" && in9.back[8][0] === "" && !in9.back[8][1] && in9.back[9][0] === "no changes",
    "rnw1t once the other computer's revision lands through the synced catalogs, the mark on this computer's, the mark on the other's and the warning stand, what is owed stays this computer's, and both can be restored, the other's taking the line away: "
    + JSON.stringify([in9.plan.newer, marksOf(in9.arch), owedWas, in9.owed, in9.back, in9.after.newer]));
  const a10 = await A("a7", async (sh) => ({ r: await published(sh, R.proj, { coverNewer: 0 }), plan: await sh.ask("studio:publish-plan", R.proj), owed: owedOf() }));
  const b11 = await B("b5", (sh) => published(sh, projB, { coverNewer: 10 }));
  await A("a8", async (sh) => { await sh.relaySync(); await shellSettled(sh); return sh.ask("studio:archive", R.proj); });
  const b12 = await B("b6", async (sh) => { await S.saveCard(projB, card.id, { body: { en: "Ahead of the first computer." } }); return published(sh, projB); });
  landed();
  const early = await offA(look), caught = await A("a9", async (sh) => { await sh.relaySync(); await shellSettled(sh); return look(sh); });
  check(a10.r.rev === 10 && a10.plan.newer === null && a10.owed.length === 0 && b11.rev === 11 && b12.rev === 12 && [early, caught].every((z) => marksOf(z.arch) === "1,2*,3,4*,5,6!,6*,7,8!,9+,10,11*,12" && z.plan.newer === null),
    "rnw1u the other computer's revision that lands before this computer's copy of the team has it is never marked as this computer's unsent one: "
    + JSON.stringify([a10.r.error || a10.r.rev, a10.plan.newer, a10.owed, b11.error || b11.refused || b11.rev, b12.error || b12.refused || b12.rev, marksOf(early.arch), early.plan.newer, marksOf(caught.arch), caught.plan.newer]));
  /* Published with no connection, then sent by a later sync: nothing is owed any more and the page is told. */
  const later = await (async () => {
    shut.down = true;
    const sh = await loadStudioShell(R.ud, { relay: shut, env: R.env, thread: threadOf }), heard = [];
    try {
      sh.win.webContents.send = (ch, v) => { if (ch === "studio:publish-sent") heard.push(v); };
      const r = await sh.ask("studio:publish", R.proj, { coverNewer: 0 }), owed = owedOf();
      shut.down = false;
      await sh.relaySync(); await shellSettled(sh); await sh.relaySync();
      const gone = owedOf();
      /* The note that a sent revision is owed no more cannot be written: the revision was sent all the same. */
      failSent = true;
      let r2 = null;
      try { r2 = await sh.ask("studio:publish", R.proj, { coverNewer: 0 }); } finally { failSent = false; }
      return { r, owed, gone, heard, r2 };
    } finally { sh.done(); }
  })();
  check(later.r.rev === 13 && later.r.syncFailed === true && later.owed.join() === later.r.edition && later.gone.length === 0 && later.heard.length === 1 && later.heard[0].edition === later.r.edition && later.heard[0].dir === R.proj,
    "rnw1v a revision a later sync sends is owed no more, and the page is told of it once: " + JSON.stringify([later.r.error || later.r.rev, later.r.syncFailed, later.owed, later.gone, later.heard]));
  check(later.r2.rev === 14 && !later.r2.syncFailed && !later.r2.syncPending && !later.r2.error && later.r2.held === true && !later.r.held && a7.r.held === true,
    "rnw1w a revision that was sent is answered as held by the servers, and never reported as saved here only, whatever becomes of the note of it: " + JSON.stringify([later.r2.error || later.r2.rev, later.r2.syncFailed, later.r2.syncPending, later.r2.held, later.r.held, a7.r.held]));

  /* This computer's still to be sent when the other's, two on, lands through the synced catalogs: nothing is marked until the sync finds it set aside, then both are. */
  const b15 = await B("b7", (sh) => published(sh, projB, { coverNewer: 14 }));
  const a15 = await offA(async (sh) => ({ r: await sh.ask("studio:publish", R.proj, { coverNewer: 0 }) }));
  const b16 = await B("b8", async (sh) => { await S.saveCard(projB, card.id, { body: { en: "Two on again." } }); return published(sh, projB); });
  landed();
  const wait15 = await offA(look), lost15 = await A("a10", async (sh) => { await sh.relaySync(); await shellSettled(sh); return look(sh); });
  const tail = (z) => marksOf(z.arch).split(",").slice(-2).join();
  check(b15.rev === 15 && a15.r.rev === 15 && a15.r.syncFailed === true && b16.rev === 16 && tail(wait15) === "15,16" && wait15.plan.newer === null
      && tail(lost15) === "15!,16+" && named(lost15.plan) === JSON.stringify({ rev: 16, from: 16, opens: true, unsent: 15 }),
    "rnw1x where the other computer's lands first, this computer's is marked once the sync finds it was not sent, and the other's with it: "
    + JSON.stringify([b15.error || b15.refused || b15.rev, a15.r.error || a15.r.rev, b16.error || b16.refused || b16.rev, marksOf(wait15.arch), wait15.plan.newer, marksOf(lost15.arch), lost15.plan.newer]));

  const SAID = { en: ["The team already has rev 5 from another computer Publishing this draft removes what changed there.",
      "Revision 6 from this computer was not sent, because the team already had a revision 6 from another computer. Both are in the Archive: this computer's is marked “Not sent to the team”, the other's “Published from another computer”. Publishing the draft makes revision 7 with what the draft holds now, so anything in either revision that is not in the draft will not reach the team. To keep it, restore it from the Archive first.",
      "marked “Not sent to the team”, the other's “Published from another computer”", ],
    pl: ["Zespół ma już wersję 5 z innego komputera Publikacja tego szkicu usunie tamte zmiany.",
      "Wersja 6 z tego komputera nie została wysłana, ponieważ zespół miał już wersję 6 z innego komputera. Obie są w Archiwum: wersja z tego komputera jest oznaczona „Nie wysłano do zespołu”, a wersja z innego „Opublikowano z innego komputera”. Publikacja szkicu utworzy wersję 7 z tym, co szkic zawiera teraz, więc to, czego w nim nie ma, a było w którejś z tych wersji, nie trafi do zespołu. Aby to zachować, należy najpierw przywrócić to z Archiwum.",
      "oznaczona „Nie wysłano do zespołu”, a wersja z innego „Opublikowano z innego komputera”", ]};
  for (const lang of ["en", "pl"]) {
    let dueNow = hit.due;
    const seenOf = [];
    const home = loadPage({ api: { relayLapse: async () => ({ teams: [], due: dueNow }), relayLapseSeen: async (rows) => { seenOf.push(...rows); return { ok: true }; } }, uiLang: lang }), P = home.page, W = SAID[lang];
    Object.assign(P.S, { open: JSON.parse(JSON.stringify(x.opened)), screen: "project", section: "archive", lang: "en", tabs: [{ dir: R.proj, name: "Lantern Quay", rev: 6 }], host: { langs: S.builtLangs(), tour: { offered: true } } });
    const shown = (plan) => textOf(publishWindow(P, plan).sec("checks"));
    const zero = shown(planFresh), on = shown(hit.plan), off = shown(hit.restored);
    const checks = publishWindow(P, hit.plan).sec("checks"), row = (/<li class="pb-row warn">([\s\S]*?)<\/li>/.exec(checks) || [])[1] || "";
    check(shown(in9.plan).includes(W[1].replace(/6/g, "8").replace("7", "10")),
      "rnw1y " + lang + " once the other's has landed here the window still says the warning, with the numbers as they are then: " + JSON.stringify(in9.plan.next));
    P.S.published = { dir: R.proj, rev: 6, edition: "" };
    await P.relayLapseAsk();
    const notice = P.S.cover === "relay-lapse" ? textOf(P.relayLapseCoverHtml()) : "", raw = String(P.relayLapseCoverHtml());
    const still = P.S.published, tabRev = P.S.tabs[0].rev;
    P.relayLapseSeen();
    check(zero.includes(W[0]) && on.includes(W[1]) && !off.includes(W[1].slice(0, 20)),
      "rnw1q " + lang + " with nothing published here the window names the other computer's revision; a revision never sent is said with its number and the next: "
      + JSON.stringify([zero.includes(W[0]), on.includes(W[1]), on.includes(W[2]), off.includes(W[1].slice(0, 20))]));
    check(textOf(row).includes(W[1]) && /data-act="dmg-archive"/.test(row) && checks.indexOf('class="pb-row warn"') < checks.indexOf('class="pb-row one"'),
      "rnw1s " + lang + " it stands first among the window's Checks, with the way to the Archive beside it: " + JSON.stringify(textOf(row).slice(0, 80)));
    check(notice.includes("Lantern Quay") && notice.includes(W[1]) && notice.includes(W[2]) && !/lapse-licence/.test(raw) && seenOf.length === 1 && seenOf[0].key === d6.key
        && still === null && tabRev === 5 && P.S.open.project.rev === 5 && P.S.open.kept === 7,
      "rnw1r " + lang + " the notice of a sync says the same for the catalog by name, once, and Studio no longer says the revision was published: "
      + JSON.stringify([P.S.cover, notice.slice(0, 120), seenOf, still, tabRev, P.S.open.project.rev]));
  }
};

/* (a) N1: a second computer, mirror not yet synced, first create refused, is not marked taken as another's and is not told
   to remake; after restore and Check now it comes back. */
LEGS.h2f = async () => {
  const world = await relayWorld(), lab = labDir("relay-h2f");
  const saidB = [];
  const sA = await studioLead(world, lab, { grantOpts: { paid: true } });
  await sA.runner.sync(); await sA.runner.idle();
  const deskKey = deskKeys();
  const dA = deskOf(world, lab, sA, "deskA", deskKey, new Map());
  put(dA.mirror, "desk-test.txt", "keep me\n");
  const udB = path.join(lab, "b-ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  const Sign = await import("../src/sign.mjs");
  const pairB = await Sign.makePair();
  fs.writeFileSync(keyAtB, JSON.stringify(Sign.passphraseFile(pairB, PASS), null, 1) + "\n");
  namePassphraseFile(keyAtB);
  granted(keyAtB, pairB.public);
  const teamsFileB = K.teamsFile(udB), vaultB = makeVault();
  K.keepTeamKey(teamsFileB, vaultB, sA.teamId, 1, sA.teamKey);
  const mirrorB = K.keepRelay(teamsFileB, sA.teamId, sA.rt, Relay.RELAY_URL);
  fs.mkdirSync(mirrorB, { recursive: true });
  put(udB, "studio-test.txt", "studio stays\n");
  const deskFileBefore = read(dA.mirror, "desk-test.txt");
  const studioFileBefore = read(udB, "studio-test.txt");
  const tB = world.transport("b");
  const runnerB = trackRunner({ roots: GRANT_ROOTS, teamsFile: teamsFileB, vault: vaultB, keyFile: keyAtB, secret: () => labSecret(keyAtB),
    request: tB.request, connect: tB.connect, watch: false, pollMs: 1e9, clock: () => Date.now(),
    say: (l) => saidB.push(l) });
  try {
    await runnerB.sync(); await runnerB.idle();
    const rowB = K.relayTeams(teamsFileB).find((w) => w.team === sA.teamId) || {};
    const deskFileAfter = read(dA.mirror, "desk-test.txt");
    const studioFileAfter = read(udB, "studio-test.txt");
    const unreadSaid = saidB.some((l) => l === "team " + sA.teamId + ": " + Relay.FIRST_UNREAD_SAID);
    const takenFirstSaid = saidB.some((l) => l.indexOf(Relay.TAKEN_SAID_FIRST) >= 0);
    const takenSaid = saidB.some((l) => l.indexOf(Relay.TAKEN_SAID) >= 0);
    const notTaken = rowB.taken !== true;
    const filesKept = deskFileAfter === deskFileBefore && studioFileAfter === studioFileBefore;
    fs.writeFileSync(keyAtB, JSON.stringify(sA.lead, null, 1) + "\n");
    granted(keyAtB, sA.lead.public);
    await runnerB.sync({ askTaken: true }); await runnerB.idle();
    const rowAfter = K.relayTeams(teamsFileB).find((w) => w.team === sA.teamId) || {};
    const teamAfter = await heldTeam(mirrorB, { key: keyAtB });
    const comesBack = rowAfter.created === true && !!teamAfter.team && teamAfter.team.id === sA.teamId;
    const ok = { unreadSaid, notTaken, notRemake: !takenFirstSaid && !takenSaid, filesKept, comesBack };
    check(Object.values(ok).every((v) => v === true), "h2f N1 second computer unread create refused, not marked taken, files unchanged, restore brings it back: "
      + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + (saidB.length ? " (" + saidB.slice(-2).join(" | ") + ")" : ""));
  } finally {
    await sA.runner.stop();
    await runnerB.stop();
  }
};

/* h2j: (second-computer C2) a restored key meeting a place truly held by another key does not loop FIRST_UNREAD_SAID. */
LEGS.h2j = async () => {
  const world = await relayWorld(), lab = labDir("relay-h2j");
  const sA = await studioLead(world, lab, { grantOpts: { paid: true } });
  await sA.runner.sync(); await sA.runner.idle();
  const udB = path.join(lab, "b-ud");
  fs.mkdirSync(udB, { recursive: true });
  const keyAtB = path.join(udB, "signing-key.json");
  fs.writeFileSync(keyAtB, JSON.stringify(sA.lead, null, 1) + "\n");
  granted(keyAtB, sA.lead.public);
  const teamsFileB = K.teamsFile(udB), vaultB = makeVault();
  K.keepTeamKey(teamsFileB, vaultB, sA.teamId, 1, sA.teamKey);
  const mirrorB = K.keepRelay(teamsFileB, sA.teamId, sA.rt, Relay.RELAY_URL);
  fs.mkdirSync(mirrorB, { recursive: true });
  K.markRelay(teamsFileB, sA.teamId, { lead: sA.lead.public });
  const saidB = [];
  const tB = world.transport("b");
  tB.answer = (method, url) => {
    if (method === "POST" && String(url).endsWith("/teams")) {
      return { status: 403, bytes: Buffer.from(JSON.stringify({ error: "not-enrolled" })), header: () => null };
    }
    return null;
  };
  const runnerB = trackRunner({ roots: GRANT_ROOTS, teamsFile: teamsFileB, vault: vaultB, keyFile: keyAtB, secret: () => labSecret(keyAtB),
    request: tB.request, connect: tB.connect, watch: false, pollMs: 1e9, clock: () => Date.now(),
    say: (l) => saidB.push(l) });
  try {
    await runnerB.sync(); await runnerB.idle();
    const rowB = K.relayTeams(teamsFileB).find((w) => w.team === sA.teamId) || {};
    const ok = {
      takenMarked: rowB.taken === true && rowB.takenFirst === true,
      saidTakenFirst: saidB.some((l) => l.indexOf(Relay.TAKEN_SAID_FIRST) >= 0),
      notUnreadSaid: saidB.every((l) => l.indexOf(Relay.FIRST_UNREAD_SAID) < 0),
    };
    check(Object.values(ok).every((v) => v === true), "h2j restored key meeting taken place says TAKEN_SAID_FIRST not FIRST_UNREAD_SAID: "
      + Object.keys(ok).map((k) => k + " " + ok[k]).join(", ") + "; said " + JSON.stringify(saidB));
  } finally {
    await sA.runner.stop();
    await runnerB.stop();
  }
};


/* rse4k: the store's own rule, apart from any scene. Since the evidence rule takes the later of the store's record and the
   roster's (laterAsked, relay-small-studio), rse4j stays green with this guard lifted, so the guard is shown here: markAsked keeps
   a desk's request record only where it is later than the one kept, by epoch, then counter. */
LEGS.rse4k = async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "relay-studio-rse4k-"));
  const file = path.join(dir, "teams.json"), team = "t-" + crypto.randomBytes(8).toString("hex"), desk = "k-" + crypto.randomBytes(8).toString("hex");
  fs.writeFileSync(file, JSON.stringify({ format: 1, kind: "etiuda-studio-teams", teams: { [team]: {
    relay: { rt: crypto.randomBytes(16).toString("hex"), url: "https://relay.test/relay/v1" } } } }, null, 1) + "\n");
  const rec = (counter, epoch) => ({ id: crypto.randomBytes(16).toString("hex"), epoch: epoch || 1, counter });
  const later = rec(2), older = rec(1), equal = rec(2), newest = rec(1, 2);
  const ok = {
    first: K.markAsked(file, team, desk, later) === true,
    olderRefused: K.markAsked(file, team, desk, older) === false,
    equalRefused: K.markAsked(file, team, desk, equal) === false,
    keptLater: (K.askedOf(file, team, desk) || {}).id === later.id,
    newerEpoch: K.markAsked(file, team, desk, newest) === true && (K.askedOf(file, team, desk) || {}).id === newest.id,
  };
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* the folder is the system's to clear */ }
  check(Object.values(ok).every((v) => v === true), "rse4k the store keeps only a later request record for a desk: " + g2Line(ok));
};

/* Board 932 (2). The copy of the key the person's store carries holds each relay team, and the store's adoption on another computer adds
   a team it does not already hold. A team it holds keeps that team's key, address and Sealed choice.
   MOVED (B1b): was "The key's backup copy carries each relay team, sealed under the signing key, and a restore adds a team it does not
   already hold." The copy is src/studio.mjs storeCopy's, plain inside the store's own seal (tests/lead-store.mjs lp11), and it is taken by
   the shell's leadStoreAdopt through storeTake. A team's key rides the copy's epoch rows, so each row here is a relay row and its key. */
const STAGING_URL = "https://etiuda.dev/relay-staging/v1";
function relayCarriedRow(id, rt, epoch, extra) {
  const x = extra || {};
  const row = { team: id, rt, epoch };
  if (typeof x.url === "string") row.url = x.url;
  if (typeof x.sealed === "boolean") row.sealed = x.sealed;
  return row;
}
/* A Studio at `ud` with no signing key, taking `place` through the store; its thread reads the copy as the shell's own would. */
async function storeTakeAt(ud, place, o) {
  const Studio = await import("../src/studio.mjs"), x = o || {};
  const shellKey = path.join(ud, "signing-key.json");
  const shell = await loadStudioShell(ud, { relay: x.relay, env: Object.assign({ STUDIO_SIGNING_KEY: shellKey }, x.env || {}), store: true,
    thread: (verb, ...a) => ((x.verbs || ["storeOpen"]).includes(verb) ? Promise.resolve().then(() => Studio[verb](...a)) : Promise.resolve({})) });
  seatKeyGone(ud);
  try {
    const took = await storeTake(shell, place);
    signedIn(ud); /* seated under the key it took, and the page's look at the licence then starts what a stop held back */
    await shell.ask("studio:licence");
    return { took, shell };
  }
  catch (e) { shell.done(); throw e; }
}

/* E1. The rows reach the other computer, and only an https address is kept; anything else is the built-in relay address.
   RETIRED (B1b, the key screens go: the copy is plain inside the store's seal, so no seal under the signing key is left to test): s932e1's
   halves "the rows are sealed, so the file in the clear has neither address nor team" (clear, seal) and "a clear array written over the
   seal restores no row" (tamperOk, MOVED below to a copy whose private half is another key's, which storeOpen refuses). */
LEGS.s932e1 = async () => {
  const Studio = await import("../src/studio.mjs");
  const lab = labDir("relay-s932e1");
  const keyAt = path.join(lab, "source-key.json");
  fs.mkdirSync(lab, { recursive: true });
  const lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  const httpUrl = "http://evil.example/relay";
  const idHttps = "t-" + hex(8), idPlain = "t-" + hex(8);
  const rtHttps = hex(16), rtPlain = hex(16);
  const keyHttps = crypto.randomBytes(32), keyPlain = crypto.randomBytes(32);
  const carried = Studio.storeCopy(keyAt, labSecret(keyAt), {
    relays: [relayCarriedRow(idHttps, rtHttps, 1, { url: STAGING_URL, sealed: true }), relayCarriedRow(idPlain, rtPlain, 1, { url: httpUrl, sealed: false })],
    epochs: [{ team: idHttps, epoch: 1, key: keyHttps }, { team: idPlain, epoch: 1, key: keyPlain }] });
  /* MOVED (B1b): was Studio.openBackup(copyAt, COPY_PASS), the copy opened by its passphrase. */
  const opened = Studio.storeOpen(carried.copy);
  const gotHttps = opened.relays && opened.relays.find((r) => r.team === idHttps);
  const gotPlain = opened.relays && opened.relays.find((r) => r.team === idPlain);
  const openedOk = !!gotHttps && gotHttps.url === STAGING_URL && Buffer.from(gotHttps.key).equals(keyHttps) && gotHttps.sealed === true
    && !!gotPlain && gotPlain.url === undefined && Buffer.from(gotPlain.key).equals(keyPlain) && gotPlain.sealed === false
    && opened.public === lead.public;
  /* MOVED (B1b): was "a clear array written over the seal restores no row and names no other address"; now a copy whose private half is
     another key's, under this key's public half, is refused and takes nothing. */
  const otherKeyAt = path.join(lab, "other-key.json");
  fs.writeFileSync(otherKeyAt, JSON.stringify(await labLeadKey(), null, 1) + "\n");
  const evil = Object.assign({}, carried.copy, { der: Studio.storeCopy(otherKeyAt, labSecret(otherKeyAt), {}).copy.der });
  let tampered = null;
  try { tampered = Studio.storeOpen(evil); } catch (e) { tampered = { error: String(e && e.message || e) }; }
  const tamperOk = !!tampered && !!tampered.error;
  const ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  /* MOVED (B1b): was the restore through the shell (studio:key-restore-pick, studio:key-restore) under the copy's passphrase. */
  let took = null, evilTook = null;
  const { took: t1, shell } = await storeTakeAt(ud, storePlace(carried.public, carried.copy));
  try { took = t1; } finally { shell.done(); }
  const udEvil = path.join(lab, "ud-evil");
  fs.mkdirSync(udEvil, { recursive: true });
  const e1 = await storeTakeAt(udEvil, storePlace(lead.public, evil));
  try { evilTook = e1.took; } finally { e1.shell.done(); }
  const teamsFile = K.teamsFile(ud);
  const heldHttps = K.keptTeam(teamsFile, idHttps), heldPlain = K.keptTeam(teamsFile, idPlain);
  const keys = K.teamKeysOf(teamsFile, shellVault());
  const urlOk = !!(heldHttps && heldHttps.relay && heldHttps.relay.url === STAGING_URL && heldHttps.sealed === true)
    && !!(heldPlain && heldPlain.relay && heldPlain.relay.url === Relay.RELAY_URL && heldPlain.sealed === false);
  const keyOk = !!(keys[idHttps] && keys[idHttps][1] && keys[idHttps][1].equals(keyHttps))
    && !!(keys[idPlain] && keys[idPlain][1] && keys[idPlain][1].equals(keyPlain));
  const evilNothing = !!evilTook && !evilTook.took && !fs.existsSync(path.join(udEvil, "signing-key.json"))
    && !K.keptTeam(K.teamsFile(udEvil), idHttps) && !K.keptTeam(K.teamsFile(udEvil), idPlain);
  const ok = { openedOk, tamperOk: tamperOk && evilNothing, restored: !!took && took.plan === "adopt" && took.took === true, urlOk, keyOk };
  check(Object.keys(ok).every((k) => ok[k] === true),
    "s932e1 the store's copy carries the relay rows, a copy whose private half is another key's takes nothing, and only an https address is"
    + " kept (MOVED (B1b): was \"a backup's relay rows are sealed, a clear array restores none, and only a sealed https address is kept\"): "
    + JSON.stringify(ok));
};

/* E2. The store's adoption adds a team the profile does not hold, whole. A team it holds keeps its key, its address and its Sealed
   choice: another relay address, a folder, and the same address with a different Sealed choice and url in the copy.
   MOVED (B1b): was "A restore adds ...". The copy carries each team's key as an epoch row, and the adoption takes every epoch row as
   it comes (epochsBack), so a team held here also gains the copy's key of an epoch it lacks, beside the one it holds, which stays. */
LEGS.s932e2 = async () => {
  const Studio = await import("../src/studio.mjs");
  const lab = labDir("relay-s932e2");
  const keyAt = path.join(lab, "source-key.json");
  fs.mkdirSync(lab, { recursive: true });
  const lead = await labLeadKey();
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  const idFar = "t-" + hex(8), idFold = "t-" + hex(8), idSame = "t-" + hex(8), idNew = "t-" + hex(8);
  const rtFar = hex(16), rtFold = hex(16), rtSame = hex(16), rtNew = hex(16), rtHeld = hex(16);
  const keyFar1 = crypto.randomBytes(32), keyFar2 = crypto.randomBytes(32);
  const keyFold1 = crypto.randomBytes(32), keyFold2 = crypto.randomBytes(32);
  const keySame = crypto.randomBytes(32), keyNew = crypto.randomBytes(32);
  const carried = Studio.storeCopy(keyAt, labSecret(keyAt), {
    relays: [
      relayCarriedRow(idFar, rtFar, 2, { url: STAGING_URL, sealed: false }),
      relayCarriedRow(idFold, rtFold, 2, { url: STAGING_URL, sealed: false }),
      relayCarriedRow(idSame, rtSame, 1, { url: STAGING_URL, sealed: false }),
      relayCarriedRow(idNew, rtNew, 1, { url: STAGING_URL, sealed: true }),
    ],
    epochs: [{ team: idFar, epoch: 2, key: keyFar2 }, { team: idFold, epoch: 2, key: keyFold2 },
      { team: idSame, epoch: 1, key: keySame }, { team: idNew, epoch: 1, key: keyNew }] });
  const ud = path.join(lab, "ud");
  fs.mkdirSync(ud, { recursive: true });
  const teamsFile = K.teamsFile(ud), vault = shellVault(), share = path.join(lab, "share");
  fs.mkdirSync(share, { recursive: true });
  K.keepTeamKey(teamsFile, vault, idFar, 1, keyFar1);
  K.keepRelay(teamsFile, idFar, rtHeld, Relay.RELAY_URL);
  K.chooseSealed(teamsFile, idFar, true);
  const farFolder = K.keptTeam(teamsFile, idFar).folder;
  K.keepTeamKey(teamsFile, vault, idFold, 1, keyFold1);
  K.chooseSealed(teamsFile, idFold, true, share);
  K.keepTeamKey(teamsFile, vault, idSame, 1, keySame);
  K.keepRelay(teamsFile, idSame, rtSame, Relay.RELAY_URL);
  K.chooseSealed(teamsFile, idSame, true);
  /* MOVED (B1b): was the restore through the shell (studio:key-restore-pick, studio:key-restore) under the copy's passphrase. */
  let took = null;
  const { took: t1, shell } = await storeTakeAt(ud, storePlace(carried.public, carried.copy));
  try { took = t1; } finally { shell.done(); }
  const far = K.keptTeam(teamsFile, idFar), fold = K.keptTeam(teamsFile, idFold);
  const same = K.keptTeam(teamsFile, idSame), born = K.keptTeam(teamsFile, idNew);
  const keys = K.teamKeysOf(teamsFile, vault);
  const epochs = (id) => Object.keys(keys[id] || {}).map(Number).sort((a, b) => a - b).join(",");
  const samePath = (a, b) => !!a && !!b && path.resolve(String(a)) === path.resolve(String(b));
  const ok = {
    back: !!took && took.took === true,
    farRt: !!(far && far.relay && far.relay.rt === rtHeld && far.relay.url === Relay.RELAY_URL),
    farSealed: !!(far && far.sealed === true && samePath(far.folder, farFolder)),
    /* MOVED (B1b): was epochs(idFar) === "1"; the key it held stays, and the copy's epoch row adds epoch 2's beside it. */
    farEpochs: epochs(idFar) === "1,2" && !!(keys[idFar][1] && keys[idFar][1].equals(keyFar1)),
    /* MOVED (B1b): was epochs(idFold) === "1"; the same for the team with no relay row. */
    fold: !!(fold && !fold.relay && fold.sealed === true && samePath(fold.folder, share)) && epochs(idFold) === "1,2"
      && !!(keys[idFold][1] && keys[idFold][1].equals(keyFold1)),
    sameUrl: !!(same && same.relay && same.relay.rt === rtSame && same.relay.url === Relay.RELAY_URL && same.sealed === true),
    sameEpochs: epochs(idSame) === "1",
    born: !!(born && born.relay && born.relay.rt === rtNew && born.relay.url === STAGING_URL && born.sealed === true)
      && samePath(born && born.folder, K.relayMirror(teamsFile, rtNew)) && epochs(idNew) === "1"
      && !!(keys[idNew] && keys[idNew][1] && keys[idNew][1].equals(keyNew)),
  };
  check(Object.keys(ok).every((k) => ok[k] === true),
    "s932e2 the store's adoption adds a relay team the profile does not hold and leaves one it holds at its own place, address, Sealed choice"
    + " and key (MOVED (B1b): was \"a restore adds a relay team the profile does not hold and leaves one it holds as it was\"): " + JSON.stringify(ok));
};

/* The fresh profile. The store's copy brings the relay team back, and the shared project.json keeps the first computer's folder.
   MOVED (B1b): was "The copy brings the relay team back", the key's backup copy (studio:key-backup) restored (studio:key-restore); now the
   first computer's place, its copy made by the shell's own rows().make(), taken by the fresh profile's adoption.
   RETIRED (B1b, the key screens go: the copy is plain inside the store's seal): s932key's halves "the copy in the clear names no relay team,
   address or key" (clear) and "its rows are sealed" (seal). */
LEGS.s932key = async () => {
  const world = await relayWorld();
  const lab = labDir("relay-s932key");
  let S = null, shell2 = null;
  const ok = {};
  try {
    S = await shellLead(world, path.join(lab, "old"), { verbs: ["storeCopy"], recovery: true, store: true });
    ok.uploaded = await until(() => !!world.store(S.rt) && !!world.store(S.rt).get("team"), 20000);
    const place = await storePlaceOf(S.shell);
    await S.shell.done();
    S.shell = null;
    const teamFile = teamPath(S.mirror);
    if (fs.existsSync(teamFile)) fs.renameSync(teamFile, teamFile + ".aside");
    const carried = place && place.copy && Array.isArray(place.copy.relays) ? place.copy.relays.find((r) => r.team === S.teamId) : null;
    ok.backed = !!place && place.pub === S.lead.public && !!carried && carried.rt === S.rt;
    const ud = path.join(lab, "new-ud");
    fs.mkdirSync(ud, { recursive: true });
    const projects = path.join(lab, "new-projects"), projName = path.basename(S.dir), dir = path.join(projects, projName);
    fs.cpSync(S.dir, dir, { recursive: true });
    const pj = path.join(dir, "project.json");
    const project = JSON.parse(fs.readFileSync(pj, "utf8"));
    const folderBefore = project.folder;
    fs.writeFileSync(pj, JSON.stringify(onTeamRecord(project, S.teamId, { relay: { rt: S.rt, url: Relay.RELAY_URL, lead: S.lead.public } }), null, 1) + "\n");
    const taken = await storeTakeAt(ud, place, { relay: world.transport("s932-new"), verbs: ["storeOpen", "teamFacts", "teamKeyBack"],
      env: { STUDIO_PROJECTS: projects, STUDIO_RELAY_ROOT: GRANT_ROOT_PUB } });
    shell2 = taken.shell;
    const teamsFile = K.teamsFile(ud), mirror = K.relayMirror(teamsFile, S.rt);
    const held = K.keptTeam(teamsFile, S.teamId);
    const keys = K.teamKeysOf(teamsFile, shellVault());
    ok.restored = !!taken.took && taken.took.plan === "adopt" && taken.took.took === true;
    ok.address = !!(held && held.relay && held.relay.rt === S.rt && held.relay.url === Relay.RELAY_URL);
    ok.key = !!(keys[S.teamId] && keys[S.teamId][1] && keys[S.teamId][1].equals(S.teamKey));
    ok.sealed = !!(held && held.sealed === true);
    ok.mirror = await until(() => fs.existsSync(mirror), 20000);
    const desks = await shell2.ask("studio:desks", dir);
    const after = oneTeam(JSON.parse(fs.readFileSync(pj, "utf8")));
    ok.project = after.folder === folderBefore;
    ok.desks = !!desks && !desks.error && path.resolve(String(desks.folder || "")) === path.resolve(mirror);
  } finally {
    if (S && S.shell) S.shell.done();
    if (shell2) shell2.done();
  }
  check(Object.keys(ok).every((k) => ok[k] === true),
    "s932key a fresh profile takes each relay team from the store's copy of the key, and the shared project keeps the first computer's folder"
    + " (MOVED (B1b): was \"a fresh profile restores each relay team from the key's backup copy, ...\"): " + JSON.stringify(ok));
};

/* Board 932 (6): the relay's refusal of a background sync is said for that team. The copywriter's sentences, character
   for character. */
const RS932 = {
  "team-full": tableSaid("This team has more than 1,000 computers"),
  "team-size": tableSaid("Sync did not complete: the team's storage is full"),
  "out-of-step": tableSaid("This computer's latest upload did not match"),
  "out-of-step-3": tableSaid("This computer's uploads were refused three times"),
  rate: tableSaid("Too many uploads in a short time."),
};

LEGS.rs932 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs932");
  const s = await studioLead(world, lab);
  const row = () => K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
  const note = () => { const r = row(); return r && r.syncNote ? r.syncNote : ""; };
  const streak = () => { const r = row(); return r && Number.isSafeInteger(r.syncStreak) ? r.syncStreak : 0; };
  let n = 0;
  const owe = () => { n += 1; fs.writeFileSync(path.join(s.mirror, "quay-note-" + n + ".txt"), "note " + n + "\n"); };
  const look = async () => { await s.runner.sync(); await s.runner.idle(); };
  const refuse = (error, status) => {
    s.t.answer = async (method, url) => {
      if (method === "PUT" && /\/b\/[0-9a-f]{32}(?:$|\?)/.test(String(url)))
        return { status, header: () => null, bytes: Buffer.from(JSON.stringify({ error: error, said: "x" })) };
      return null;
    };
  };
  const seen = [];
  const snap = (name) => { seen.push(name + "=" + note() + "/" + streak()); };
  const got = {};
  try {
    await look();
    snap("made");
    owe();
    refuse("bad-signature", 403);
    await look();
    snap("sig");
    got.first = note() === "out-of-step" && streak() === 1;
    s.t.answer = null;
    await look();
    snap("reset");
    got.reset = note() === "" && streak() === 0;
    owe();
    refuse("replay-counter", 409);
    await look();
    snap("counter");
    got.again = note() === "out-of-step" && streak() === 1;
    refuse("epoch", 409);
    await look();
    snap("epoch");
    got.second = note() === "out-of-step" && streak() === 2;
    refuse("bad-signature", 403);
    await look();
    snap("third");
    got.third = note() === "out-of-step-3" && streak() === 3;
    refuse("team-size", 403);
    await look();
    snap("size");
    got.size = note() === "team-size" && streak() === 3;
    /* The device list refused as too long: the relay's one word for both limits, said here as the limit on computers. */
    s.t.answer = async (method, url) => (method === "POST" && /\/devices$/.test(String(url))
      ? { status: 403, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "team-size", said: "x" })) } : null);
    K.markRelay(s.teamsFile, s.teamId, { enrolled: "" });
    await look();
    snap("full");
    got.full = note() === "team-full";
    s.t.answer = null;
    await look();
    snap("fits");
    got.fits = note() === "";
    owe();
    refuse("rate", 429);
    await look();
    snap("rate");
    got.rate = note() === "rate" && streak() === 0;
    s.t.answer = null;
    await look();
    snap("clear");
    got.clear = note() === "" && streak() === 0;
  } finally { s.t.answer = null; await s.runner.stop(); }
  const enc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { loadPage } = await import("./page-stand-in.mjs");
  const mirror = s.mirror;
  const pageBad = [];
  for (const lang of ["en", "pl"]) {
    for (const kind of ["team-full", "team-size", "out-of-step", "out-of-step-3", "rate"]) {
      const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
      Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
        project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
        host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
        desks: { team: { id: s.teamId, epoch: 1, relay: true, roster: [], sealed: true }, folder: mirror, file: "ours", requests: [], syncNote: kind } });
      P.paintMain();
      const html = home.node("#main").innerHTML;
      const words = RS932[kind][lang];
      if (html.indexOf(enc(words)) < 0 || html.indexOf('data-sync-note="' + kind + '"') < 0) pageBad.push(lang + " " + kind);
    }
  }
  got.page = pageBad.length === 0;
  const world2 = await relayWorld(), lab2 = labDir("relay-rs932-shell"), R = await leadAtRest(lab2, "Lantern Quay");
  world2.R.clock.now = Date.now();
  const t = world2.transport("shell");
  const thread = async (verb, ...a) => (verb === "listProjects" ? R.S.listProjects(...a) : R.thread(verb, ...a));
  const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  try {
    await madeWithCatalog(shell, R.proj);
    const uploaded = await until(() => {
      const rec = K.relayTeams(R.teamsFile)[0];
      return !!rec && rec.created === true && t.log.some((l) => l.indexOf("PUT ") === 0 && l.indexOf("b/") >= 0);
    }, 20000);
    await wait(1000);
    t.down = true;
    const rec = K.relayTeams(R.teamsFile)[0];
    if (rec) K.markRelay(R.teamsFile, rec.team, { syncNote: "rate", syncStreak: 2 });
    const desks = await shell.ask("studio:desks", R.proj);
    got.desks = uploaded && !!desks && desks.syncNote === "rate";
  } finally { shell.done(); }
  const bad = Object.keys(got).filter((k) => got[k] !== true);
  check(bad.length === 0, "rs932 a refused background sync is said on the Desks screen for that team, three out-of-step looks in a row say the second line, a success between resets it, and a success clears it: "
    + (bad.length ? "failing " + bad.join(", ") + " (" + seen.join(" ") + "); page " + pageBad.join(", ") : "every part holds"));
};

/* Board 932 (6): an unknown refusal or a refusal with no error string, EN and PL. */
const RS932_UNKNOWN = {
  withoutError: tableSaid("Sync did not complete, and no reason was given."),
  withError: tableSaid("Sync did not complete, for a reason Studio does not recognise."),
};

LEGS.rs932u = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs932u");
  const s = await studioLead(world, lab);
  const row = () => K.relayTeams(s.teamsFile).find((w) => w.team === s.teamId) || null;
  const note = () => { const r = row(); return r && r.syncNote ? r.syncNote : ""; };
  let n = 0;
  const owe = () => { n += 1; fs.writeFileSync(path.join(s.mirror, "quay-note-" + n + ".txt"), "note " + n + "\n"); };
  const look = async () => { await s.runner.sync(); await s.runner.idle(); };
  const refuse = (error, status) => {
    s.t.answer = async (method, url) => {
      if (method === "PUT" && /\/b\/[0-9a-f]{32}(?:$|\?)/.test(String(url))) {
        const body = error ? { error: error, said: "x" } : {};
        return { status, header: () => null, bytes: Buffer.from(JSON.stringify(body)) };
      }
      return null;
    };
  };
  const seen = [];
  const got = {};
  try {
    await look();
    owe();
    refuse("", 500);
    await look();
    seen.push("noError=" + note());
    got.noError = note() === "refused:500";
    owe();
    await look();
    seen.push("noErrorAgain=" + note());
    got.noErrorAgain = note() === "refused:500";
    s.t.answer = null;
    await look();
    seen.push("clear1=" + note());
    got.clear1 = note() === "";

    owe();
    refuse("strange-fault", 403);
    await look();
    seen.push("withError=" + note());
    got.withError = note() === "refused:403:strange-fault";
    owe();
    await look();
    seen.push("withErrorAgain=" + note());
    got.withErrorAgain = note() === "refused:403:strange-fault";
    s.t.answer = null;
    await look();
    seen.push("clear2=" + note());
    got.clear2 = note() === "";

    owe();
    let helloCount = 0;
    s.t.answer = async (method, url) => {
      if (method === "PUT" && /\/b\/[0-9a-f]{32}(?:$|\?)/.test(String(url))) {
        if (helloCount === 0) {
          helloCount += 1;
          return { status: 401, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "no-hello", said: "x" })) };
        }
      }
      return null;
    };
    await look();
    seen.push("noHello=" + note());
    got.noHello = note() === "" && helloCount === 1;
    s.t.answer = null;
    await look();

    owe();
    refuse("x".repeat(200), 500);
    await look();
    seen.push("longError=" + note());
    got.longError = note() === "refused:500";
    s.t.answer = null;
    await look();

    owe();
    refuse('odd error with <spaces>&quotes"', 502);
    await look();
    seen.push("oddError=" + note());
    got.oddError = note() === "refused:502";
    s.t.answer = null;
    await look();
  } finally { s.t.answer = null; await s.runner.stop(); }

  const enc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { loadPage } = await import("./page-stand-in.mjs");
  const mirror = s.mirror;
  const pageBad = [];
  const countNotes = (html) => (html.match(/data-sync-note=/g) || []).length;

  for (const lang of ["en", "pl"]) {
    {
      const kind = "refused:500";
      const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
      Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
        project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
        host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
        desks: { team: { id: s.teamId, epoch: 1, relay: true, roster: [], sealed: true }, folder: mirror, file: "ours", requests: [], syncNote: kind } });
      P.paintMain();
      const html = home.node("#main").innerHTML;
      const filled = home.sandbox.STUDIO_T.T(RS932_UNKNOWN.withoutError[lang], { STATUS: 500 });
      if (html.indexOf(enc(filled)) < 0 || html.indexOf('data-sync-note="' + kind + '"') < 0) pageBad.push(lang + " " + kind);
      if (countNotes(html) !== 1) pageBad.push(lang + " " + kind + " count=" + countNotes(html));
    }
    {
      const kind = "refused:403:strange-fault";
      const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
      Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
        project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
        host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
        desks: { team: { id: s.teamId, epoch: 1, relay: true, roster: [], sealed: true }, folder: mirror, file: "ours", requests: [], syncNote: kind } });
      P.paintMain();
      const html = home.node("#main").innerHTML;
      const filled = home.sandbox.STUDIO_T.T(RS932_UNKNOWN.withError[lang], { STATUS: 403, ERROR: "strange-fault" });
      if (html.indexOf(enc(filled)) < 0 || html.indexOf('data-sync-note="' + kind + '"') < 0) pageBad.push(lang + " " + kind);
      if (countNotes(html) !== 1) pageBad.push(lang + " " + kind + " count=" + countNotes(html));
    }
    {
      const kind = 'refused:502:<bad&"evil\'>';
      const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
      Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
        project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
        host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
        desks: { team: { id: s.teamId, epoch: 1, relay: true, roster: [], sealed: true }, folder: mirror, file: "ours", requests: [], syncNote: kind } });
      P.paintMain();
      const html = home.node("#main").innerHTML;
      if (html.indexOf("<bad") >= 0 || html.indexOf("&evil") >= 0) pageBad.push(lang + " unescaped markup");
    }
  }
  got.page = pageBad.length === 0;

  const bad = Object.keys(got).filter((k) => got[k] !== true);
  check(bad.length === 0, "rs932u an unknown refusal with no error string and one with an error string each put their line on Desks in both languages, repeat does not duplicate, a 401 no-hello leaves no note, a 200-character or odd error records status alone, and a success clears it: "
    + (bad.length ? "failing " + bad.join(", ") + " (" + seen.join(" ") + "); page " + pageBad.join(", ") : "every part holds"));
};

/* Board 932, team-count: one lead key holds at most 25 live teams. The relay answers the create with HTTP 403 and
   {error: "team-count"}. Make a team and Start a new team here both reach the same handler, which says the copywriter's
   sentence and leaves nothing behind. */
const RS932_COUNT = {
  en: Relay.TEAM_COUNT_SAID,
  pl: (() => {
    const table = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), key = JSON.stringify(Relay.TEAM_COUNT_SAID);
    const at = table.indexOf(key), m = at < 0 ? null : /^\s*:\s*("(?:[^"\\]|\\.)*")/.exec(table.slice(at + key.length));
    return m ? JSON.parse(m[1]) : "";
  })(),
};

LEGS.rs932c = async () => {
  const world = await relayWorld(), lab = labDir("relay-rs932c"), R = await leadAtRest(lab, "Lantern Quay");
  world.R.clock.now = Date.now();
  const t = world.transport("shell");
  t.answer = async (method, url) => {
    const pathOnly = String(url).split("?")[0];
    if (method === "POST" && /\/teams$/.test(pathOnly))
      return { status: 403, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "team-count" })) };
    return null;
  };
  const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread: R.thread });
  let reply = null;
  try {
    if (typeof shell.handlers["studio:team-new"] === "function") reply = await shell.ask("studio:team-new");
  } finally { await shell.done(); }
  const book = (() => { try { return Object.keys(JSON.parse(fs.readFileSync(R.teamsFile, "utf8")).teams || {}); } catch { return []; } })();
  const project = R.projectJson();
  const left = {
    asked: t.log.some((l) => l.indexOf("POST ") === 0 && l.indexOf("teams") >= 0),
    said: !!reply && !!reply.said && reply.said.frame === RS932_COUNT.en,
    error: !!reply && reply.error === RS932_COUNT.en,
    teams: K.relayTeams(R.teamsFile).length === 0,
    book: book.length === 0,
    place: project.folder == null && !project.sealedTeam && !project.relay,
  };
  const enc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const { loadPage } = await import("./page-stand-in.mjs");
  const pageBad = [];
  const api = { teamNew: async () => ({ error: RS932_COUNT.en, said: { frame: RS932_COUNT.en, vars: {} } }) };
  try {
    for (const lang of ["en", "pl"]) {
      for (const how of ["make", "fresh"]) {
        const home = loadPage({ api, uiLang: lang }), P = home.page;
        const desks = how === "fresh"
          ? { folder: "C:/quay/share", file: "theirs", lead: "87ad0879ac3e9ff6", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null }
          : { folder: null, file: "none", signing: "studio-0123456789abcdef", requests: [], canKeep: true, team: null };
        Object.assign(P.S, { open: { dir: "C:/quay", draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [],
          project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
          host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: "C:/quay", cover: null, err: null, dkNote: null, q: "",
          desks, teamWant: "" });
        /* One press since 2026-11-26: Make a team (team-new), from a Team screen with no team and from one showing another lead's. */
        try { await P.ACTS["team-new"](); await P.ACTS["do-team-new"](); }
        catch { /* a full paint the stand-in does not finish; the dialog is what is read */ }
        const html = home.node("#dlg").innerHTML;
        const words = lang === "pl" ? RS932_COUNT.pl : RS932_COUNT.en;
        if (html.indexOf(enc(words)) < 0) pageBad.push(lang + " " + how);
      }
    }
  } catch (e) { pageBad.push("threw " + String(e && e.message || e)); }
  const bad = Object.keys(left).filter((k) => left[k] !== true);
  check(bad.length === 0 && pageBad.length === 0, "rs932c a create the relay refuses as team-count says the copywriter's sentence on Make a team (studio:team-new), with no team and beside another lead's, in English and in Polish, and leaves nothing behind: "
    + (bad.length || pageBad.length ? "failing " + bad.join(", ") + " (" + JSON.stringify(reply && { error: reply.error, frame: reply.said && reply.said.frame }) + "); page " + pageBad.join(", ") : "every part holds"));
};

const HANDOVER_REFUSAL_GONE = "The team's licence has ended and Etiuda's servers no longer keep the team, so it was not handed over and nothing changed. To go on with the new key, sign in with an account that holds a licence, from the Menu, under Settings, then Account, and start a new team here on the Team page.";
const HANDOVER_REFUSAL_NOGRANT = Relay.HANDOVER_NOGRANT_SAID;
const HANDOVER_REFUSAL_COUNT = "The new signing key already leads 25 teams, the most it may, so this team was not handed over and stays as it was, under the old key. A place opens when a team's copy is deleted from Etiuda's servers after its licence ends, or write to us through etiuda.dev.";
const HANDOVER_REFUSAL_CATCHALL = Relay.HANDOVER_CATCHALL_SAID;

LEGS.rsho_b = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-b"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }
  if (!recA) { check(false, "rsho_b setup did not create relay team"); return; }

  /* Set aside old key and make new key */
  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  granted(R.keyAt, newKeyDoc.public);

  /* Now open Studio and run handover */
  const t = world.transport("shell-b");
  const shellB = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  let res = null;
  try {
    res = await shellB.ask("studio:team-handover", R.proj);
    await until(() => {
      const row = world.store(recA.rt).get("team");
      return row && row.lead && row.lead.pub === newKeyDoc.public;
    }, 20000);
  } finally { await shellB.done(); }

  const relayRow = world.store(recA.rt).get("team");
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team;
  const genuine = Engine.relayRules().blob.handoverGenuine(teamDoc.handover[0], recA.team, R.made);

  /* Check that old key session is dropped / refused */
  const oldLeadOpen = unlockKey(readKeyFile(oldKeyFile), labSecret(oldKeyFile));
  const ch = JSON.parse((await t.request("POST", Relay.RELAY_URL + "/t/" + recA.rt + "/hello", {}, Buffer.from("{}"))).bytes.toString()).challenge;
  const oldSes = await t.request("POST", Relay.RELAY_URL + "/t/" + recA.rt + "/session", { "content-type": "application/json" },
    Buffer.from(JSON.stringify({ challenge: ch, key: oldLeadOpen.keyId, pub: oldLeadOpen.public, sig: crypto.sign(null, world.C.helloBytes(recA.rt, ch, oldLeadOpen.keyId), oldLeadOpen.privateKey).toString("hex") })));
  const oldErr = JSON.parse(oldSes.bytes.toString()).error;
  const ok = {
    moved: relayRow && relayRow.lead && relayRow.lead.pub === newKeyDoc.public,
    genuine: genuine === true,
    leadDoc: teamDoc && teamDoc.lead && teamDoc.lead.public === newKeyDoc.public,
    oldRefused: oldSes && (oldSes.status === 400 || oldSes.status === 403) && (oldErr === "not-enrolled" || oldErr === "bad-signature"),
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rsho_b relay handover moves relay lead, uploads under new key session, refuses old key session: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

LEGS.rsho_c = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-c"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }

  /* Set aside old key and make new key */
  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  const grant = granted(R.keyAt, newKeyDoc.public);

  /* First move lead directly on relay to simulate step (ii) having already succeeded */
  const oldOpen = unlockKey(readKeyFile(oldKeyFile), labSecret(oldKeyFile));
  const t0 = Date.now();
  const C = Engine.relayRules().core;
  const sig = crypto.sign(null, C.leadBytes(recA.rt, newKeyDoc.keyId, newKeyDoc.public, t0), oldOpen.privateKey).toString("hex");
  const t = world.transport("shell-c");
  const moveRes = await t.request("POST", Relay.RELAY_URL + "/t/" + recA.rt + "/lead", { "content-type": "application/json" },
    Buffer.from(JSON.stringify({ to: { keyId: newKeyDoc.keyId, pub: newKeyDoc.public }, t: t0, sig, grant })));
  if (moveRes.status !== 200) { check(false, "rsho_c step ii simulation failed"); return; }

  /* Write profile studio.json with step: "(iii)" */
  const storePath = path.join(R.ud, "studio.json");
  const storeData = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  storeData.handover = {
    team: recA.team, projectDir: R.proj, folder: recA.folder, kind: "relay", rt: recA.rt, url: Relay.RELAY_URL,
    step: "(iii)", oldKeyFile, oldPub: R.made.public, newPub: newKeyDoc.public, newKeyId: newKeyDoc.keyId
  };
  fs.writeFileSync(storePath, JSON.stringify(storeData, null, 1) + "\n");

  /* Now start Studio. It should resume at step (iii) without calling POST /lead again */
  t.log.length = 0;
  const shellB = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  try {
    await until(() => {
      const s = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
      return !s.handover;
    }, 20000);
  } finally { await shellB.done(); }

  const leadCalls = t.log.filter((l) => l.indexOf("/lead") >= 0);
  const finalStore = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team;

  const ok = {
    noLeadCall: leadCalls.length === 0,
    handoverCleared: !finalStore.handover,
    docUpdated: teamDoc && teamDoc.lead && teamDoc.lead.public === newKeyDoc.public,
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rsho_c crash after (ii) resumes at (iii) without calling (ii) again: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* BOARD 984 RETIRED (B1b, the key screens go: board 984's restore of a handover's missing old key from its backup copy went with the
   copy, the restore and keepOldKeyAside; the hand-over itself stays, and its resumes are rsho_c to rsho_c5's). Each part, and its helpers b984Parked, b984Restore, b984Listing, b984Parks and b984Clears, went with it.
   Six checks fewer in the leg (the whole count is reckoned beside the plants).
   RETIRED (B1b, the key screens go: the old key's backup copy restored through studio:key-restore): b984a, "a handover parked at step
     (iii) with its old key gone takes the old key's backup copy: the key in place stays byte for byte through the restore, the old key
     is kept aside, the team file is signed and the record cleared, and the Desks screen then says the handover's ending in English and
     in Polish"
   RETIRED (B1b, the key screens go: the same restore, off line, and its RESTORE_WAITS_MS cap): b984d, "a handover parked at step (ii),
     restored with the relay off line: the reply comes within 5000 ms with the old key aside, the handover ends at the next start and
     the Desks screen then says its ending once"
   RETIRED (B1b, the key screens go: the restore's refusal of a third key's copy): b984b, "the same parked handover refuses a copy of a
     third key as today and writes nothing, and then takes the old key's copy"
   RETIRED (B1b, the key screens go: the restore's refusal over a key that has signed): b984c, "with no handover under way, the old
     key's copy over a signing key that has signed is refused as today and writes nothing"
   RETIRED (B1b, the key screens go: handoverWantsOldKey and the restore's refusal): b984e, "a handover under way whose recorded old key
     still opens refuses the old key's copy as today and writes nothing"
   RETIRED (B1b, the key screens go: the Settings key row's oldKeyWanted restore button and the restore cover): b984f, "a handover parked
     for its old key: Settings' Signing key row offers the restore, the press through the page ends the handover, and the row then
     offers it no longer" */

LEGS.rsho_c2 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-c2"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }

  /* Set aside old key and make new key */
  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  const grant = granted(R.keyAt, newKeyDoc.public);

  /* Write profile studio.json with step: "(ii)" (crash between new key write and ii) */
  const storePath = path.join(R.ud, "studio.json");
  const storeData = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  storeData.handover = {
    team: recA.team, projectDir: R.proj, folder: recA.folder, kind: "relay", rt: recA.rt, url: Relay.RELAY_URL,
    step: "(ii)", oldKeyFile, oldPub: R.made.public, newPub: newKeyDoc.public, newKeyId: newKeyDoc.keyId,
    t: Date.now(), grant
  };
  fs.writeFileSync(storePath, JSON.stringify(storeData, null, 1) + "\n");

  /* Now start Studio. It should resume with the SAME new key */
  const t = world.transport("shell-c2");
  const shellB = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  try {
    await until(() => {
      const s = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
      return !s.handover;
    }, 20000);
  } finally { await shellB.done(); }

  const relayRow = world.store(recA.rt).get("team");
  const finalStore = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team;

  const ok = {
    sameKey: relayRow && relayRow.lead && relayRow.lead.pub === newKeyDoc.public,
    handoverCleared: !finalStore.handover,
    docUpdated: teamDoc && teamDoc.lead && teamDoc.lead.public === newKeyDoc.public,
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rsho_c2 K4 crash between new key write and (ii) resumes with same new key: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

LEGS.rsho_c3 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-c3"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }
  if (!recA) { check(false, "rsho_c3 setup did not create relay team"); return; }

  /* Set aside old key and make new key */
  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  granted(R.keyAt, newKeyDoc.public);

  /* Open Studio and start handover with transport dropping the reply at step (ii) after the stand-in takes the move */
  const tB = world.transport("shell-b");
  let moveLanded = false;
  tB.answer = async (method, url, headers, body) => {
    const pathOnly = String(url).split("?")[0];
    if (method === "POST" && /\/lead$/.test(pathOnly)) {
      const res = await world.relayFetch(url, { method, headers, body });
      moveLanded = res.status === 200;
      throw new Error("lost connection");
    }
    return null;
  };

  const shellB = await loadStudioShell(R.ud, { relay: tB, env: R.env, thread });
  let handoverErr = null;
  try {
    handoverErr = await shellB.ask("studio:team-handover", R.proj);
  } catch (e) {
    handoverErr = e;
  } finally {
    await shellB.done();
  }

  const storePath = path.join(R.ud, "studio.json");
  const storeAfterDrop = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};

  /* Studio restarts: resumeHandover runs */
  const tC = world.transport("shell-c");
  const shellC = await loadStudioShell(R.ud, { relay: tC, env: R.env, thread });
  try {
    await until(() => {
      const s = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
      return !s.handover;
    }, 20000);
  } finally {
    await shellC.done();
  }

  /* Verify handover finished */
  const relayRow = world.store(recA.rt).get("team");
  const finalStore = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team;
  const genuine = teamDoc && teamDoc.handover && teamDoc.handover[0]
    ? Engine.relayRules().blob.handoverGenuine(teamDoc.handover[0], recA.team, R.made)
    : false;
  const desksFollow = teamDoc ? Engine.relayRules().blob.handedTo(teamDoc, R.made) === true : false;

  const ok = {
    moveLanded: moveLanded === true,
    keptAtStepIi: !!(storeAfterDrop.handover && storeAfterDrop.handover.step === "(ii)"),
    relayMoved: !!(relayRow && relayRow.lead && relayRow.lead.pub === newKeyDoc.public),
    handoverCleared: !finalStore.handover,
    docUpdated: !!(teamDoc && teamDoc.lead && teamDoc.lead.public === newKeyDoc.public),
    genuine: genuine === true,
    desksFollow: desksFollow === true,
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rsho_c3 move lands, reply dropped, restart resumes (iii), desks follow: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};
LEGS.rsho_e1 = LEGS.rsho_c3;

LEGS.rsho_c4 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-c4"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }
  if (!recA) { check(false, "rsho_c4 setup did not create relay team"); return; }

  /* Set aside old key and make new key */
  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  granted(R.keyAt, newKeyDoc.public);

  /* Write handover record with step: "(ii)" and t more than 5 minutes in the past */
  const storePath = path.join(R.ud, "studio.json");
  const storeData = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  const staleT = Date.now() - 6 * 60 * 1000;
  storeData.handover = {
    team: recA.team,
    projectDir: R.proj,
    folder: recA.folder,
    kind: "relay",
    rt: recA.rt,
    url: Relay.RELAY_URL,
    step: "(ii)",
    oldKeyFile,
    oldPub: R.made.public,
    newPub: newKeyDoc.public,
    newKeyId: newKeyDoc.keyId,
    t: staleT,
    grant: Relay.readGrant(R.keyAt)
  };
  fs.writeFileSync(storePath, JSON.stringify(storeData, null, 1) + "\n");

  /* Studio starts: resumeHandover runs */
  const tC = world.transport("shell-c");
  const shellC = await loadStudioShell(R.ud, { relay: tC, env: R.env, thread });
  try {
    await until(() => {
      const s = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
      return !s.handover;
    }, 20000);
  } finally {
    await shellC.done();
  }

  /* Verify handover finished */
  const relayRow = world.store(recA.rt).get("team");
  const finalStore = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team;
  const genuine = teamDoc && teamDoc.handover && teamDoc.handover[0]
    ? Engine.relayRules().blob.handoverGenuine(teamDoc.handover[0], recA.team, R.made)
    : false;
  const desksFollow = teamDoc ? Engine.relayRules().blob.handedTo(teamDoc, R.made) === true : false;

  const ok = {
    staleWouldRefuse: !Engine.relayRules().core.isFresh(staleT, Date.now()),
    relayMoved: !!(relayRow && relayRow.lead && relayRow.lead.pub === newKeyDoc.public),
    handoverCleared: !finalStore.handover,
    docUpdated: !!(teamDoc && teamDoc.lead && teamDoc.lead.public === newKeyDoc.public),
    genuine: genuine === true,
    desksFollow: desksFollow === true,
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rsho_c4 resume past 5 minutes reaches relay with fresh t and completes: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};
LEGS.rsho_c1a = LEGS.rsho_c4;

LEGS.rsho_c5 = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-c5"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }
  if (!recA) { check(false, "rsho_c5 setup did not create relay team"); return; }

  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  granted(R.keyAt, newKeyDoc.public);

  const storePath = path.join(R.ud, "studio.json");
  const storeData = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
  storeData.handover = {
    team: recA.team,
    projectDir: R.proj,
    folder: recA.folder,
    kind: "relay",
    rt: recA.rt,
    url: Relay.RELAY_URL,
    step: "(ii)",
    oldKeyFile,
    oldPub: R.made.public,
    newPub: newKeyDoc.public,
    newKeyId: newKeyDoc.keyId,
    t: Date.now(),
    grant: Relay.readGrant(R.keyAt)
  };
  fs.writeFileSync(storePath, JSON.stringify(storeData, null, 1) + "\n");

  /* Transport answers definite refusal team-count to POST /lead */
  const tB = world.transport("shell-b");
  tB.answer = async (method, url) => {
    const pathOnly = String(url).split("?")[0];
    if (method === "POST" && /\/lead$/.test(pathOnly)) {
      return { status: 403, header: () => null, bytes: Buffer.from(JSON.stringify({ error: "team-count" })) };
    }
    return null;
  };

  const shellB = await loadStudioShell(R.ud, { relay: tB, env: R.env, thread });
  let desks1 = null, desks2 = null, storeAfterDrop = null, storeAfterFirstDesks = null;
  try {
    await until(() => {
      const s = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
      return !s.handover;
    }, 20000);
    storeAfterDrop = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};

    /* Desks facts carry the refusal sentence once */
    desks1 = await shellB.ask("studio:desks", R.proj);
    storeAfterFirstDesks = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};

    /* Second read carries it not again */
    desks2 = await shellB.ask("studio:desks", R.proj);
  } finally {
    await shellB.done();
  }

  /* Also verify ui/app.js page stand-in shows data-handover-ended in English and Polish */
  const { loadPage } = await import("./page-stand-in.mjs");
  const enc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pageChecks = [];
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api: {}, uiLang: lang }), P = home.page;
    Object.assign(P.S, {
      open: { dir: R.proj, draft: { langs: [{ code: "en", name: "English" }], cards: [] }, editions: [], project: { rev: 0 }, counts: { cards: 0, intents: 0, cats: 0 }, lint: { errors: 0, warnings: 0 } },
      host: { tour: { offered: true } }, screen: "projects", home: "team", teamDir: R.proj, cover: null, err: null, dkNote: null, q: "",
      desks: { team: { id: recA.team, epoch: 1, relay: true, roster: [], sealed: true }, folder: recA.folder, file: "ours", requests: [], handoverEnded: HANDOVER_REFUSAL_COUNT }
    });
    P.paintMain();
    const html = home.node("#main").innerHTML;
    const translated = lang === "pl"
      ? "Nowy klucz podpisu prowadzi już 25 zespołów, czyli najwięcej, ile może, więc tego zespołu nie przekazano; zostaje bez zmian, przy starym kluczu. Miejsce zwalnia się, gdy kopia zespołu zostanie usunięta z serwerów Etiudy po wygaśnięciu jego licencji; można też napisać do nas przez etiuda.dev."
      : HANDOVER_REFUSAL_COUNT;
    const hasAttr = html.indexOf("data-handover-ended") >= 0;
    const hasText = html.indexOf(enc(translated)) >= 0;
    pageChecks.push(hasAttr && hasText);
  }

  const ok = {
    recordDeleted: !storeAfterDrop.handover,
    keptInStore: storeAfterDrop.handoverEnded === HANDOVER_REFUSAL_COUNT,
    carriedOnce: desks1 && desks1.handoverEnded === HANDOVER_REFUSAL_COUNT,
    clearedFromStore: !storeAfterFirstDesks.handoverEnded,
    notAgain: desks2 && !desks2.handoverEnded,
    pageBothLangs: pageChecks.every(Boolean),
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rsho_c5 resume refused definitely (team-count) deletes record, Desks carries sentence once then not again: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};
LEGS.rsho_c1b = LEGS.rsho_c5;

LEGS.rsho_e = async () => {
  const world = await relayWorld(), lab = labDir("relay-rsho-e"), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }

  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  granted(R.keyAt, newKeyDoc.public);

  const teamBefore = read(recA.folder, "etiuda-team.json");
  const ringBefore = fs.existsSync(path.join(recA.folder, "etiuda-ring.json")) ? read(recA.folder, "etiuda-ring.json") : "";
  const storePath = path.join(R.ud, "studio.json");

  const cases = [
    { error: "not-enrolled", said: HANDOVER_REFUSAL_GONE },
    { error: "bad-grant", said: HANDOVER_REFUSAL_NOGRANT },
    { error: "team-count", status: 403, said: HANDOVER_REFUSAL_COUNT },
    { error: "nonce-stale", said: HANDOVER_REFUSAL_CATCHALL },
  ];

  const results = [];
  for (const c of cases) {
    const t = world.transport("shell-e-" + c.error);
    t.answer = async (method, url) => {
      const pathOnly = String(url).split("?")[0];
      if (method === "POST" && /\/lead$/.test(pathOnly)) {
        return { status: c.status || 400, header: () => null, bytes: Buffer.from(JSON.stringify({ error: c.error })) };
      }
      return null;
    };
    const shell = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
    let err = null;
    try {
      err = await shell.ask("studio:team-handover", R.proj);
    } catch (e) { err = e; }
    finally { await shell.done(); }

    const storeAfter = fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {};
    const teamAfter = read(recA.folder, "etiuda-team.json");
    const ringAfter = fs.existsSync(path.join(recA.folder, "etiuda-ring.json")) ? read(recA.folder, "etiuda-ring.json") : "";

    const matchesSaid = err && (err.message === c.said || (err.error && err.error === c.said) || (err.said && err.said.frame === c.said));
    const profileClean = !storeAfter.handover;
    const teamUntouched = teamAfter === teamBefore;
    const ringUntouched = ringAfter === ringBefore;
    results.push({ case: c.error, matchesSaid: !!matchesSaid, profileClean, teamUntouched, ringUntouched });
  }

  const allOk = results.every(r => r.matchesSaid && r.profileClean && r.teamUntouched && r.ringUntouched);
  check(allOk, "rsho_e each refusal at (ii) leaves profile, team file and ring untouched under old key and shows its sentence: "
    + results.map(r => r.case + " (said=" + r.matchesSaid + ", team=" + r.teamUntouched + ", prof=" + r.profileClean + ")").join("; "));
};

/* THE LEAD BOX FOLLOWS THE HANDOVER'S REASON (the ruling), through the shell. A relay team made under the
   old key, which carries a box, is handed to a new key with none. */
async function leadBoxWorld(tag) {
  const world = await relayWorld(), lab = labDir("relay-" + tag), R = await leadAtRest(lab, "Lantern Quay");
  const thread = (verb, ...a) => (verb in R.S ? R.S[verb](...a) : {});
  const shellA = await loadStudioShell(R.ud, { relay: world.transport("shell-a"), env: R.env, thread });
  let recA = null;
  try {
    await madeWithCatalog(shellA, R.proj);
    recA = K.relayTeams(R.teamsFile)[0] || null;
    if (recA) await until(() => !!world.store(recA.rt) && !!world.store(recA.rt).get("team"), 20000);
  } finally { await shellA.done(); }
  if (!recA) return null;
  const oldBox = openLeadBox(readKeyFile(R.keyAt), unlockKey(readKeyFile(R.keyAt), labSecret(R.keyAt)));
  const oldKeyFile = path.join(R.ud, "signing-key.old.json");
  fs.renameSync(R.keyAt, oldKeyFile);
  const newKeyDoc = await labLeadKey();
  fs.writeFileSync(R.keyAt, JSON.stringify(newKeyDoc, null, 1) + "\n");
  const grant = granted(R.keyAt, newKeyDoc.public);
  const storePath = path.join(R.ud, "studio.json");
  const store = () => (fs.existsSync(storePath) ? JSON.parse(fs.readFileSync(storePath, "utf8")) : {});
  const newBox = () => { try { return openLeadBox(readKeyFile(R.keyAt), unlockKey(readKeyFile(R.keyAt), labSecret(R.keyAt))); } catch { return null; } };
  return { world, R, thread, recA, oldBox, oldKeyFile, newKeyDoc, grant, storePath, store, newBox };
}

/* rslb_k: a handover for a new computer, cut off after the relay took the move (step (iii) recorded with its reason), resumes at
   the next start for the same reason: the new key carries the team's box and the team file names it, and no desk is kept as left
   behind. */
LEGS.rslb_k = async () => {
  const w = await leadBoxWorld("rslb-k");
  if (!w) { check(false, "rslb_k setup did not create relay team"); return; }
  const { world, R, thread, recA, oldBox, oldKeyFile, newKeyDoc, grant, storePath, store, newBox } = w;
  const oldOpen = unlockKey(readKeyFile(oldKeyFile), labSecret(oldKeyFile));
  const t0 = Date.now(), C = Engine.relayRules().core;
  const sig = crypto.sign(null, C.leadBytes(recA.rt, newKeyDoc.keyId, newKeyDoc.public, t0), oldOpen.privateKey).toString("hex");
  const t = world.transport("shell-lbk");
  const moved = await t.request("POST", Relay.RELAY_URL + "/t/" + recA.rt + "/lead", { "content-type": "application/json" },
    Buffer.from(JSON.stringify({ to: { keyId: newKeyDoc.keyId, pub: newKeyDoc.public }, t: t0, sig, grant })));
  if (moved.status !== 200) { check(false, "rslb_k the relay did not take the move: " + moved.status); return; }
  const data = store();
  data.handover = { team: recA.team, projectDir: R.proj, folder: recA.folder, kind: "relay", rt: recA.rt, url: Relay.RELAY_URL,
    step: "(iii)", oldKeyFile, oldPub: R.made.public, newPub: newKeyDoc.public, newKeyId: newKeyDoc.keyId, reason: "new-computer" };
  fs.writeFileSync(storePath, JSON.stringify(data, null, 1) + "\n");
  const shellB = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  try { await until(() => !store().handover, 20000); } finally { await shellB.done(); }
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team, box = newBox(), after = store();
  const ok = {
    resumed: !after.handover,
    led: !!teamDoc && teamDoc.lead.public === newKeyDoc.public,
    boxKept: !!oldBox && !!box && box.public === oldBox.public,
    named: !!teamDoc && teamDoc.lead.box === (oldBox && oldBox.public),
    noneBehind: !(after.freshBox && after.freshBox[recA.team]),
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rslb_k a handover for a new computer resumed after the relay took the move keeps the"
    + " reason it was recorded with: the new key carries the team's box and the team file names it: " + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* rslb_f: a handover for a key that may be in other hands, asked through the page's door with its reason: the new key gets a box
   of its own, the reason rides the handover's record, and the team is kept as handed over at its key number with the desks
   admitted then. The Desks screen names nobody before the team's keys change; once they have (the record's key number put below
   the team's, a stand-in for a key change) and no desk is left behind, it says so once and lets the record go. */
LEGS.rslb_f = async () => {
  const w = await leadBoxWorld("rslb-f");
  if (!w) { check(false, "rslb_f setup did not create relay team"); return; }
  const { world, R, thread, recA, oldBox, newKeyDoc, storePath, store, newBox } = w;
  const t = world.transport("shell-lbf");
  let seenReason = "";
  t.answer = async (method, url) => {
    if (method === "POST" && /\/lead$/.test(String(url).split("?")[0])) seenReason = String((store().handover || {}).reason || "");
    return null;
  };
  const shellB = await loadStudioShell(R.ud, { relay: t, env: R.env, thread });
  let res = null, before = null, after = null, again = null, row = null, rowAfter = null;
  try {
    res = await shellB.ask("studio:team-handover", R.proj, "other-hands");
    await until(() => { const r = world.store(recA.rt).get("team"); return r && r.lead && r.lead.pub === newKeyDoc.public; }, 20000);
    row = (store().freshBox || {})[recA.team] || null;
    before = await shellB.ask("studio:desks", R.proj);
    /* MOVED 2026-11-26 (the plant lb-moved found it green): the team now holds two writes before the handover (Make a team, then the catalog's join), and the first read here
       could land before the mirror had caught up with the relay's file, which reads "older"; the screen is read until it reads the team, so "quiet before" is a read of the team. */
    for (let i = 0; i < 100 && before && before.file !== "ours"; i++) { await wait(100); before = await shellB.ask("studio:desks", R.proj); }
    const data = store();
    if (data.freshBox && data.freshBox[recA.team]) data.freshBox[recA.team].epoch = 0;
    fs.writeFileSync(storePath, JSON.stringify(data, null, 1) + "\n");
    after = await shellB.ask("studio:desks", R.proj);
    rowAfter = (store().freshBox || {})[recA.team] || null;
    again = await shellB.ask("studio:desks", R.proj);
  } finally { await shellB.done(); }
  const teamDoc = (await heldTeam(recA.folder, { key: R.keyAt })).team, box = newBox();
  const ok = {
    handed: !!res && !res.error && !!teamDoc && teamDoc.lead.public === newKeyDoc.public,
    reasonRecorded: seenReason === "other-hands",
    boxFresh: !!oldBox && !!box && box.public !== oldBox.public && teamDoc.lead.box === box.public,
    kept: !!row && row.epoch === teamDoc.epoch && Array.isArray(row.desks),
    quietBefore: !!before && !before.error && !before.reinvite,
    noneOnce: !!after && !!after.reinvite && after.reinvite.none === true && !rowAfter && !!again && !again.reinvite,
  };
  check(Object.keys(ok).every((k) => ok[k] === true), "rslb_f a handover for a key in other hands gives the new key a box of its own, records"
    + " its reason with the handover, keeps the team as handed over, and the Desks screen names nobody until the keys change: "
    + Object.keys(ok).map((k) => k + " " + ok[k]).join(", "));
};

/* A SESSION STANDS UNDER ONE CERTIFICATE: the pinned channel drops a session once the seat it is handed is not the one it opened with
   (sameSeat), so seatCertNow and leadSeatNow, read from shell/main.js over a state file read afresh at each call as readServiceState
   reads it, must hand an equal certificate at every read. The lift reissues it at every read, a new issue time signed anew. */
async function seatHellosScene(reissue) {
  const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
  const fnOf = (name) => {
    const i = shell.indexOf("\nfunction " + name + "(");
    if (i < 0) throw new Error("shell/main.js has no function " + name);
    return shell.slice(i + 1, shell.indexOf("\n}\n", i) + 3);
  };
  const held = "  return c && typeof c === \"object\" ? c : null;";
  let src = fnOf("seatCertNow") + fnOf("leadSeatNow");
  if (reissue) {
    if (src.indexOf(held) < 0) throw new Error("seatCertNow's return line is not the one the lift replaces");
    src = src.replace(held, "  return c && typeof c === \"object\" ? reissued(c) : null;");
  }
  let reads = 0;
  const reissued = (c) => grantKit.certFor(c.desk, c.licence, c.issued + (++reads), c.until - c.issued,
    { person: c.person, lead: c.lead === true });
  const world = await relayWorld(), lab = labDir("relay-seat-hellos"), now = Date.now();
  world.R.clock.now = now;
  const stateAt = path.join(lab, "service-state.json");
  /* asLead: no act under a former key is under way. */
  const P = new Function("readServiceState", "reissued", "asLead", src + "return { leadSeatNow };")(
    () => { try { return JSON.parse(fs.readFileSync(stateAt, "utf8")); } catch { return {}; } }, reissued, { getStore: () => null });
  const s = await studioLead(world, lab, { wraps: true, runner: { seat: () => P.leadSeatNow(), seatRenew: async () => {} } });
  fs.writeFileSync(stateAt, JSON.stringify({ by: "signin", seatCerts: { lead: deskCert(s.lead.public, now, { cert: { lead: true } }) } }));
  const out = { lead: -1, leadRead: false };
  try {
    const hellos = (t) => t.log.filter((l) => l === "POST hello").length;
    for (let i = 0; i < 5; i++) { await s.runner.sync(); await s.runner.idle(); }
    out.lead = hellos(s.t);
    out.leadRead = s.t.log.some((l) => /^GET since\//.test(l));
  } finally {
    try { await s.runner.stop(); } catch { /* already stopped */ }
  }
  return out;
}
LEGS.rsseat5 = async () => {
  const o = await seatHellosScene(false);
  check(o.lead === 1 && o.leadRead, "rsseat5 a Studio's session stands across five calls under one certificate: the lead's runner (leadSeatNow) says hello "
    + o.lead + " time(s), one, and reads the team");
  if (process.env.ETIUDA_PLANTS === "off") { liftsSkipped++; return; }
  const p = await seatHellosScene(true);
  check(p.lead > 1, "rsseat5 lift: seatCertNow reissuing the certificate at every read says hello again at every call: " + p.lead + " time(s)");
};

/* ---- the plants ------------------------------------------------------------------------------------------------------ */
/* PLANTS RETIRED with studio:team-relay, nine of them: rsr1d's r1-take-ec and r1-take-ring, rs926a's place and rs926f's restore and unmark (the lines that put a project's place back, which no press the shell makes reaches now), and the catalog press's four refusals. Plants run in the release profile, not here. */
/* THE WHOLE LEG'S COUNT AFTER B1b (no expected count is pinned; the #counts line is the record): 538 checks before (251 in the parts, 285
   plants, 2 after the plants), less the six board 984 parts and fifteen plants (eleven named in the block below, s932-seal, s932-restore,
   s932-lost and s932-keep), so 538 - 6 - 15 = 517 (245 in the parts, 270 plants, 2 after them). */
const PLANTS = [
  { leg: "rts1", file: "src/wire.cjs", mark: "wire-test-relay", line: "const RELAY_TEST = \"https://etiuda.dev/relay-staging/v1/\";" },
  { leg: "rts1", file: "src/relay.mjs", mark: "rts-elsewhere", line: "      if (false) {" },
  { leg: "rsto", file: "src/relay.mjs", mark: "rs-to-passed", line: "    ;" },
  { leg: "rts1", file: "src/relay.mjs", mark: "rts-elsewhere-clear", line: "      ;" },
  { leg: "rts1", file: "src/relay.mjs", mark: "rts-door", line: "      )" },
  { leg: "rts2", file: "src/relay.mjs", mark: "rts-door-exact", line: "  return relayReached(url);" },
  { leg: "rts1", file: "ui/app.js", mark: "rts-elsewhere-words", line: "    if (kind === \"elsewhere\") return \"\";" },
  { leg: "rslb_k", file: "shell/main.js", mark: "lb-resume-reason", line: "        reason: \"\"" },
  { leg: "rslb_f", file: "shell/main.js", mark: "lb-note", line: "" },
  { leg: "rslb_f", file: "shell/main.js", mark: "lb-moved", line: "  if (!row) return facts;" },
  { leg: "rsho_c4", file: "shell/main.js", mark: "handover-fresh-t", line: "            t: ho.t || Date.now()," },
  { leg: "rsho_c5", file: "shell/main.js", mark: "handover-ended", line: "" },
  { leg: "rsho_c3", file: "shell/main.js", mark: "handover-uncertain-hold", line: "" },
  /* RE-AIMED 2026-11-26: r1-carry lifted the carry in startRelayTeam, which the shell no longer reaches; rsr1a's carry is the choose's now. */
  { leg: "rsr1a", file: "src/studio.mjs", mark: "choose-carry", line: "  const carried = null;" },
  /* PLANTS RETIRED (B1b, the key screens go: their marks went from shell/main.js and ui/app.js with the restore and board 984), eleven:
     rsk10's k10-unspent ("This Studio keeps another signing key, so the copy was not restored."), and board 984's guards, each lifted
     alone: b984a's 984-take, b984b's 984-old-pub, b984e's 984-recorded-opens, b984d's 984-cap and 984-restored, b984c's k10-unspent,
     b984f's 984-wanted, b984e's 984-wanted (the test architect's plant on d37ed4b2), and b984f's two 984-row-restore (the row's
     restore button lifted, and the same with the kept-by-the-system test lifted). */
  { leg: "rsr1a", file: "src/publish.mjs", mark: "r1-seal", line: "  const sealed = bytes;" },
  { leg: "rsr1a", file: "src/publish.mjs", mark: "r1-ring", line: "  const ring = { file: ringPath(folder) };" },
  { leg: "rsr1c", file: "src/publish.mjs", mark: "r1-signer", line: "  ;" },
  { leg: "rsr1f", file: "src/publish.mjs", mark: "r1-signer", line: "  if (!read || !catalog.sig || catalog.sig.keyId !== read.keyId) return null;" },
  { leg: "rsce1", file: "src/publish.mjs", mark: "ce-taken", line: "  ;" },
  /* review 29, finding 2: the carry leaves a newer edition of the catalog in the place */
  { leg: "rsce2", file: "src/publish.mjs", mark: "r2-carry-newer", line: "  ;" },
  /* PLANTS RETIRED 2026-11-26 with takeBackCarried and the carry in startRelayTeam: rsr1e's r1-take-name and rsce3's ce-take-holds (the lines are gone from src/studio.mjs). */
  { leg: "rs926a", file: "shell/main.js", mark: "rs926-keep", line: "    const mirror = path.join(path.dirname(at), \"relay\", rt);" },
  { leg: "rs926a", file: "src/studio.mjs", mark: "rs926-channel", line: "  ;" },
  { leg: "rs926b", file: "shell/main.js", mark: "rs926-forget", line: "    ;" },
  { leg: "rs926f", file: "shell/main.js", mark: "rs926-unwind", line: "    ;" },
  { leg: "rs926g", file: "shell/main.js", mark: "rs926-unwind", line: "    ;" },
  { leg: "rs926h", file: "shell/main.js", mark: "rs926-together", line: "    K.forgetTeam(at, teamId);" },
  { leg: "rs926g", file: "src/studio.mjs", mark: "rs926-unlink", line: "  ;" },
  { leg: "rs926b", file: "src/studio.mjs", mark: "rs926-undo", line: "    ;" },
  { leg: "rs926c", file: "shell/main.js", mark: "rs926-key", line: "  ;" },
  { leg: "rs962s6g", file: "src/relay.mjs", mark: "rs-head-gone", line: "      ;" },
  { leg: "rs935d", file: "shell/main.js", mark: "g3-handler", line: "  const no = null;" },
  { leg: "rs935c", file: "src/relay.mjs", mark: "g3-judge", line: "  const no = null;" },
  { leg: "rs935b", file: "src/relay.mjs", mark: "g3-create2", line: "    sig: signHex(o.open, C.createBytes(o.rt, o.open.keyId, o.t)) }));" },
  { leg: "rs935a", file: "src/relay.mjs", mark: "g3-ok", line: "  if (true) return null;" },
  { leg: "rs935e", file: "shell/main.js", mark: "g3-roots", line: "    const both = { teamsFile: at, vault," },
  { leg: "rs935f", file: "ui/lang.js", mark: "g3-pl", line: "" },
  { leg: "rs962y", file: "src/relay.mjs", mark: "rs-team-act", line: "  const teamWrite = (team, fn) => fn();" },
  { leg: "rs962y", file: "src/relay.mjs", mark: "rs-keep-file", line: "    try { const k = null; }" },
  { leg: "rs962z", file: "src/relay.mjs", mark: "rs-stale-again", line: "      } catch (e) { throw e; }" },
  { leg: "rs935n", file: "src/relay.mjs", mark: "n1-case", line: "    const said = GRANT_SAID.none;" },
  { leg: "rs926d", file: "ui/app.js", mark: "rs926-shape", line: "  const RELAY_MIRROR = /^$/;" },
  { leg: "rs1", file: "src/team-store.mjs", mark: "rs-mirror", line: "" },
  { leg: "rs2", file: "src/relay.mjs", mark: "rs-space", line: "      const r = { ok: true };" },
  { leg: "rs3", file: "src/relay.mjs", mark: "rs-floors", line: "  return C.createChannel({ rt: o.rt, url: o.url, mirror: o.mirror, stateFile: null, write: writeWhole," },
  { leg: "rs4", file: "src/relay.mjs", mark: "rs-enrol", line: "      const r = { ok: true };" },
  { leg: "rs5", file: "src/relay.mjs", mark: "rs-head", line: "" },
  { leg: "rs5", file: "src/relay.mjs", mark: "rs5-first", line: "    if (!prev)" },
  { leg: "rsm9a", file: "src/relay.mjs", mark: "m9-lead-signed", line: "    ;" },
  { leg: "rsm9a", file: "src/relay.mjs", mark: "m9-blind", line: "    if (!cat || typeof cat.id !== \"string\" || !cat.id) { unread(name); continue; }" },
  { leg: "rsm9a", file: "src/relay.mjs", mark: "m9-keep-named", line: "      ;" },
  { leg: "rsm9a", file: "src/relay.mjs", mark: "m9-named-signed", line: "  ;" },
  { leg: "rsm9b", file: "src/studio.mjs", mark: "m9-handover-own", line: "      ;" },
  { leg: "rs7", file: "src/relay.mjs", mark: "rs-agree", line: "      agree: (peer) => agreeFrom({ secretKey: crypto.generateKeyPairSync(\"x25519\").privateKey })(peer)," },
  { leg: "rs12", file: "src/relay.mjs", mark: "rs-watch", line: "    request, connect: o.connect, say: o.say, onTeam: o.onTeam, onHere: o.onHere, clock: o.clock, watch: false, pollMs: o.pollMs," },
  { leg: "rs9k", file: "src/relay.mjs", mark: "rs9-keys", line: "      Store.markRelay(d.teamsFile, t.team, { headAt: call.t, headStamp: stamp + \"|\" + x.open.privateKey.export({ type: \"pkcs8\", format: \"der\" }).toString(\"base64\") });" },
  { leg: "rs9k", file: "src/relay.mjs", mark: "rs9-sent", line: "  const body = { keys, rev, t: o.t, sig: signHex(o.open, C.devicesBytes(o.rt, rev, o.t, keys, f)), pkcs8: o.open.privateKey.export({ type: \"pkcs8\", format: \"der\" }).toString(\"base64\") };" },
  { leg: "rs8", file: "src/removed.mjs", mark: "f2-snapshot", line: "      const was = false;" },
  { leg: "rs8", file: "src/removed.mjs", mark: "f2-counter", line: "      const before = false;" },
  { leg: "rs8", file: "src/stats.mjs", mark: "f2-stats-after", line: "" },
  { leg: "rs8", file: "src/stats.mjs", mark: "f2-stats-mark", line: "" },
  { leg: "rs8q", file: "src/studio.mjs", mark: "f2-queue-after", line: "" },
  { leg: "rs8r", file: "src/relay.mjs", mark: "s2-said", line: "      request: d.request, connect: d.connect, say: (l) => say(\"team \" + t.team + \": \" + String(l).replace(\"left out\", \"kept\").replace(\"no longer on the team\", \"still on the team\")), clock, watch: d.watch, pollMs: d.pollMs });" },
  { leg: "rs8r", file: "src/studio.mjs", mark: "rs-left", line: "  const removedLeft = [].filter((l) => l.path === \"desks/\" + l.desk + \"/stats.estat\" && roster.indexOf(l.desk) < 0)" },
  { leg: "rs8s", file: "ui/app.js", mark: "f2-left-said", line: "    [].forEach((r) => out.push(r));" },
  { leg: "rs8q", file: "src/studio.mjs", mark: "f2-queue-mark", line: "" },
  { leg: "rs2u", file: "src/catalog-use.mjs", mark: "s2-use", line: "    const inner = null;" },
  { leg: "rs2a", file: "src/catalog-use.mjs", mark: "s2-answer", line: "    if (true) { return; }" },
  { leg: "rs2t", file: "src/studio.mjs", mark: "s2-roster-key", line: "      return text;" },
  { leg: "rs2e", file: "src/studio.mjs", mark: "s2-edit", line: "    desks = [];" },
  /* Since stage 0b deskKeyOf gives a removed desk's key only for a copy the removal record holds (owed), so answerRefusal
     refuses such an answer before s2-owe's line, which alone is never reached: it is lifted with s0b-st-owed-key. Since F4b
     (2ca1f8ff, 2026-11-08) the retired key number's refusal (s0b-st-epoch) also stands in front for a copy not owed, so it is
     lifted too; the two guards lifted without s2-owe leave rs2d green. */
  { leg: "rs2d", file: "src/catalog-use.mjs", mark: "s2-owe", line: "      if (false) return;",
    with: [{ mark: "s0b-st-owed-key", line: "  return ownKey(o.removed, deskId) && o.removed[deskId] ? String(o.removed[deskId].key || \"\") : \"\";" },
      { mark: "s0b-st-epoch", line: "  ;" }] },
  { leg: "rs2d", file: "src/relay.mjs", mark: "s2-said", line: "      request: d.request, connect: d.connect, say: (l) => say(\"team \" + t.team + \": \" + String(l).replace(\"left out\", \"kept\").replace(\"no longer on the team\", \"still on the team\")), clock, watch: d.watch, pollMs: d.pollMs });" },
  { leg: "rs911", file: "src/relay.mjs", mark: "rs-catch-before", line: "  ;" },
  { leg: "rs911", file: "src/relay.mjs", mark: "rs-catch-held", line: "  const ran = ch.online();" },
  { leg: "rs911", file: "src/relay.mjs", mark: "rs-catch-offline", line: "  return { ok: false, offline: true, said: \"\", saidPl: \"\" };" },
  { leg: "rs911", file: "src/relay.mjs", mark: "rs-catch-closed", line: "    ;" },
  { leg: "rs911", file: "src/relay.mjs", mark: "rs-catch-idle", line: "  ;" },
  { leg: "rs911", file: "shell/main.js", mark: "rs-catch-shell", line: "    const up = { ok: true, offline: false };" },
  { leg: "rs911", file: "ui/app.js", mark: "rs-catch-said", line: "      if (false) S.dkNote.push(T(r.catchUpSaid));" },
  { leg: "rs2l", file: "shell/main.js", mark: "rs-land-removed", line: "" },
  { leg: "rs911h", file: "shell/main.js", mark: "rmo-in-step", line: "      inStep = true;" },
  { leg: "rs911s", file: "shell/main.js", mark: "rmo-stale-waits", line: "      ;" },
  { leg: "rs911p", file: "shell/main.js", mark: "rmo-person-waits", line: "      { const K = await teamStore(), at = await teamsAt(); for (const o of others) K.dropRemoval(at, named, o); return await removalWaits(project, named, first); }" },
  { leg: "rsro9", file: "shell/main.js", mark: "rmo-resend", line: "          ;" },
  { leg: "rsro9", file: "shell/main.js", mark: "rmo-aside-reseal", line: "          if (false) {" },
  { leg: "rsro9f", file: "shell/main.js", mark: "rmo-aside-reseal", line: "          if (false) {" },
  { leg: "rsro9f", file: "shell/main.js", mark: "rmo-reseal-retry", line: "    const retryNow = false;" },
  { leg: "rsro11", file: "src/team.mjs", mark: "edit-both", line: "" },
  { leg: "rsro11", file: "src/team.mjs", mark: "edit-catalogs", line: "" },
  { leg: "rsro11", file: "src/team.mjs", mark: "edit-desk", line: "" },
  { leg: "rsro11", file: "src/relay.mjs", mark: "edit-lost-kept", line: "" },
  { leg: "rsro11", file: "src/relay.mjs", mark: "edit-here", line: "      const lost = rows.lost;" },
  { leg: "rsro11", file: "src/relay.mjs", mark: "edit-again", line: "" },
  { leg: "rsro11", file: "src/relay.mjs", mark: "edit-stood", line: "" },
  { leg: "rsro11", file: "shell/main.js", mark: "edit-told", line: "" },
  { leg: "rsro11", file: "ui/app.js", mark: "twice-kept", line: "    const c = d && d.changedTwice, here = false;" },
  { leg: "rsro12", file: "shell/main.js", mark: "te-in-step", line: "  return false;" },
  { leg: "rsro12", file: "src/studio.mjs", mark: "te-held", line: "" },
  { leg: "rsro12", file: "shell/main.js", mark: "te-lapsed", line: "  throw (await refusal()).refuse(END_OFFLINE);" },
  { leg: "rsro12", file: "ui/app.js", mark: "te-page-redrawn", line: "" },
  { leg: "rsro13", file: "src/relay.mjs", mark: "gone-noted", line: "" },
  { leg: "rsro13", file: "src/relay.mjs", mark: "gone-ended", line: "  if (!row || !row.taken) return null;" },
  { leg: "rsro13", file: "src/relay.mjs", mark: "gone-why", line: "    why: \"\" };" },
  { leg: "rsro13", file: "shell/main.js", mark: "te-service-ended", line: "" },
  { leg: "rsro13", file: "ui/app.js", mark: "te-page-gone", line: "  const teamGone = () => false;" },
  { leg: "rsro14", file: "shell/main.js", mark: "rmo-unsent-aside", line: "          if (false) {" },
  { leg: "rsq1", file: "shell/main.js", mark: "hold-quit", line: "  ;" },
  { leg: "rsro5", file: "shell/main.js", mark: "rmo-row-shown", line: "    ;" },
  { leg: "rsrt1", file: "shell/main.js", mark: "rt-owed-first", line: "    ;" },
  { leg: "rsro5", file: "shell/main.js", mark: "rmo-race-null", line: "        Object.assign(r, { pending: who, removalsWaiting: waiting });" },
  { leg: "rse4k", file: "src/team-store.mjs", mark: "rp-forward", line: "  ;" },
  /* A doorless request is handed back by two lines, this one and the sweep after the loop (a4-served-all), so only both lifted reach the leg. */
  { leg: "rsA4doorless", file: "src/join.mjs", mark: "a4-served-door", line: "      viaDoor = !!doorId;", with: [{ mark: "a4-served-all", line: "      ;" }] },
  { leg: "rsA4doorshapes", file: "src/join.mjs", mark: "a4-served-all", line: "      ;" },
  { leg: "rsA4doorwait", file: "src/join.mjs", mark: "a4-served-filed", line: "      ;" },
  { leg: "rsA4doorsealed", file: "src/join.mjs", mark: "a4-served-grace", line: "      ;" },
  { leg: "rsA4graceedge", file: "src/join.mjs", mark: "a4-served-grace", line: "      stale = !filed && !!served && !(Number.isSafeInteger(rec.at) && at - rec.at <= DOOR_FILE_GRACE_MS);" },
  { leg: "rsA4graceedge", file: "src/join.mjs", mark: "a4-served-grace", line: "      stale = !filed && !!served && !(Number.isSafeInteger(rec.at) && at - rec.at < DOOR_FILE_GRACE_MS - 1);" },
  { leg: "rsA4doorpruned", file: "src/team-store.mjs", mark: "ad-pruned", line: "  const judged = (k) => !!(askedRec(e.relay.asked[k]) || {}).door;" },
  { leg: "rsA4doorpruned", file: "src/team-store.mjs", mark: "ad-keep-done", line: "  ;" },
  { leg: "rsA4doorpruned", file: "src/relay.mjs", mark: "dr-pruned", line: "        ;" },
  { leg: "rsA4doorpruned", file: "src/relay.mjs", mark: "dr-giveup-pruned", line: "        ;" },
  { leg: "rsA4quiet", file: "src/team-watch.mjs", mark: "watch-idle", line: "  const idle = false;" },
  { leg: "rsA4quiet", file: "shell/main.js", mark: "watch-idle-gate", line: "    if (!changed && !forced && !watchHeld.has(key) && !owedReseal && !editionsMoved) return;" },
  { leg: "rs974lt", file: "src/relay.mjs", mark: "rs-enrol", line: "      const r = { ok: true };" },
  { leg: "rs974lt", file: "engine/pinned/relay/core.cjs", mark: "lapse-withdraw", line: "    removing = false;", comment: "proves the leg reads the pinned relay's lapse exception: only offAtRelay turns" },
  /* The moved-line plant (the note put back after the catch-up) is retired, the test architect: since the team lock
     (board 962 stage 5) the move runs in its team's act, and in this leg no watch admits before that act ends, so the note
     moved before the ask, before the key's keeping, or with plant team-act lifted as well, leaves s3first green; only the
     note removed (the line above) turns it red. Nothing planted there is a fault this tree can have. */
  { leg: "rsA4", file: "src/relay.mjs", mark: "a4-me-box",
    line: "    me: () => { const k = o.open(); return k ? { keyId: k.keyId, public: k.public, privateKey: k.privateKey, place: \"root\" } : null; }," },
  { leg: "rsA4door", file: "src/relay.mjs", mark: "a4-door-never", line: "    ;" },
  { leg: "rsA4door", file: "src/relay.mjs", mark: "a4-door-post", line: "    const r = { ok: true };" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-key-id", line: "    if (!x || !x.box || x.open.keyId === keyIdFor(x.open.public)) return;" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-open", line: "      && t.door.startsWith(mine)" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-once", line: "    ;" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-never", line: "    ;" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-again", line: "  function doorsAgain() {}" },
  { leg: "rsDoorSvc", file: "shell/main.js", mark: "sd-signin", line: "" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-taken", line: "    ;" },
  { leg: "rsDoorSvc", file: "src/relay.mjs", mark: "sd-closed", line: "    const closed = teams.filter((t) => t.door.startsWith(mine) && (false)" },
  { leg: "rsm9c", file: "src/relay.mjs", mark: "sd-full", line: "    serviceDoorsTaken = now;" },
  { leg: "rsm9c", file: "src/relay.mjs", mark: "m9-doors-held", line: "    const ranked = eligible;" },
  { leg: "rsm9c", file: "src/relay.mjs", mark: "m9-doors-said", line: "      ;" },
  { leg: "rsA4", file: "src/relay.mjs", mark: "a4-door-drop", line: "    const r = { ok: true };" },
  { leg: "rsA4doorfill", file: "src/team-store.mjs", mark: "dr-fill", line: "  if (false) {" },
  { leg: "rsA4doorfill", file: "src/team-store.mjs", mark: "dr-keep", line: "  ;" },
  { leg: "rsA4dropunserved", file: "src/relay.mjs", mark: "dr-unserved", line: "    const unserved = [];" },
  { leg: "rsA4dropunserved", file: "src/relay.mjs", mark: "dr-told", line: "    ;" },
  { leg: "rsA4dropunserved", file: "src/relay.mjs", mark: "dr-clear", line: "    ;" },
  { leg: "rsA4dropgiveup", file: "src/relay.mjs", mark: "dr-giveup", line: "      if (false) {" },
  { leg: "rsA4", file: "src/relay.mjs", mark: "a4-door-joined", line: "    const r = { ok: true };" },
  { leg: "rsA4shell", file: "shell/main.js", mark: "a4-shell-door", line: "      doorRefs: () => []," },
  { leg: "rsA4shell", file: "shell/main.js", mark: "a4-shell-drop", line: "            ;" },
  { leg: "r2pub", file: "shell/main.js", mark: "r2-publish-sync", line: "      ;" },
  { leg: "r2pub", file: "shell/main.js", mark: "r2-sync-failed", line: "          ;" },
  { leg: "rpm1", file: "shell/main.js", mark: "pm1-catch-up", line: "      const caught = Promise.resolve();" },
  { leg: "r2pub", file: "shell/main.js", mark: "pm1-bound", line: "      await caught.catch(() => {});" },
  { leg: "r2pub", file: "shell/main.js", mark: "pm1-late-pending", line: "      caughtLate = false;" },
  { leg: "rs10t", file: "src/wire.cjs", mark: "wire-idle", line: "      ;" },
  { leg: "rs920", file: "src/relay.mjs", mark: "rs920-seal", line: "      sealEpoch: () => { const es = Object.keys(keysOf(t.team)).map(Number).filter((n) => Number.isSafeInteger(n) && n >= 1); return es.length ? Math.max(...es) : null; }," },
  { leg: "rs920", file: "src/publish.mjs", mark: "rs920-pending", line: "  const newer = newestEpochHeld(o.teamKeys, held.team.id);" },
  { leg: "rs920b", file: "src/relay.mjs", mark: "rs920-stale", line: "" },
  { leg: "rs923c5", file: "src/team-store.mjs", mark: "rs923-c5", line: "    const replace = false;" },  { leg: "g2s1", file: "src/relay.mjs", mark: "g2s-post", line: "      const r = { ok: false, said: \"planted\" };" },
  { leg: "g2s2", file: "src/relay.mjs", mark: "g2s-route", line: "  const r = await post(o.request, base(o.url) + \"/t/\" + o.rt + \"/renew\", { grant: o.grant });" },
  { leg: "g2s3", file: "src/relay.mjs", mark: "g2s-taken", line: "        ;" },
  { leg: "g2s3", file: "src/relay.mjs", mark: "g2s-told", line: "  return false;" },
  { leg: "g2s48", file: "src/relay.mjs", mark: "g2s-grant-step", line: "  || true);" },
  { leg: "g2s3", file: "src/relay.mjs", mark: "g2s-unknown", line: "  if (!g) return !!l && Number.isSafeInteger(l.until) && l.until < grant.until;" },
  { leg: "g2s4", file: "src/relay.mjs", mark: "g2s-refused", line: "        ;" },
  { leg: "g2s4", file: "src/relay.mjs", mark: "g2s-ok", line: "      if (true) {" },
  { leg: "g2sHeld", file: "src/relay.mjs", mark: "g2s-trial-held", line: "        ;" },
  { leg: "g2sHeld", file: "src/relay.mjs", mark: "g2s-trial-clear", line: "    }" },
  { leg: "g2sHeld", file: "src/relay.mjs", mark: "g2s-granted", line: "        Store.markRelay(d.teamsFile, t.team, { granted: grant, refusedLead: \"\", taken: false, grantKey: grantKeyOf(grant), revoked: false, revokedNone: false });" },
  { leg: "g2sHeld", file: "ui/team-page.js", mark: "trial-held-page", line: "      + \"\"" },
  { leg: "g2sHeld", file: "shell/main.js", mark: "trial-held-desks", line: "" },
  { leg: "g2s8", file: "src/relay.mjs", mark: "g2s-heard", line: "" },
  { leg: "g2s5", file: "shell/main.js", mark: "g2s-once", line: "    due.push(row);" },
  { leg: "g2s5", file: "shell/main.js", mark: "g2s-nudge", line: "    ;" },
  { leg: "g2s5", file: "shell/main.js", mark: "g2s-desks", line: "  return facts;" },
  { leg: "g2s5", file: "src/relay.mjs", mark: "g2s-step", line: "    state = l.state;" },
  { leg: "g2s6", file: "ui/app.js", mark: "g2s-page-cover", line: "      + \"\"" },
  { leg: "g2s6", file: "ui/app.js", mark: "g2s-page-desks", line: "            + \"\"" },
  { leg: "g2s6", file: "ui/app.js", mark: "g2s-page-due", line: "    S.lapseDue = [];" },
  { leg: "g2s5", file: "shell/main.js", mark: "g2s-seen", line: "    ;" },
  { leg: "g2s9", file: "ui/app.js", mark: "g2s-page-seen", line: "    ;" },
  { leg: "g2s10", file: "src/relay.mjs", mark: "g2s-lead-hold", line: "  ;" },
  { leg: "g2s10", file: "src/relay.mjs", mark: "g2s-lead-mark", line: "        ;" },
  { leg: "g2s10", file: "src/relay.mjs", mark: "g2s-refused", line: "        say(\"team \" + t.team + \": \" + r.said);" },
  { leg: "g2s11", file: "ui/app.js", mark: "g2s-key-said",
    line: "      + (n.keyChanged ? '<div class=\"kv\" data-key-changed><span class=\"n\">' + esc(T(\"This Studio's signing key has changed since its licence was issued. Activate it again below to bring the licence and the relay to the new key.\")) + \"</span></div>\" : \"\")" },
  { leg: "g2s6", file: "ui/app.js", mark: "g2s-page-swept", line: "    const swept = T(\"On {SWEPT} the team's copy is deleted from Etiuda's servers.\", v);" },
  { leg: "g2s7", file: "src/relay.mjs", mark: "g2s-inside", line: "  ;" },
  { leg: "g2s12", file: "src/relay.mjs", mark: "rr-cover", line: "    } else if (owesGrant(t, grant)) {" },
  { leg: "g2s13", file: "src/relay.mjs", mark: "rr-swept", line: "      } else if (false) {" },
  { leg: "g2s14", file: "engine/pinned/shell/relay/channel.cjs", mark: "remade-seen", line: "" },
  { leg: "g2s15", file: "engine/pinned/relay/core.cjs", mark: "key-enrolled", line: "      return issue(b.challenge, { key: b.key, inv: null });" },
  { leg: "g2s16", file: "src/relay.mjs", mark: "rr-remake", line: "    const r = { ok: false, said: \"planted\" };" },
  { leg: "g2s17", file: "engine/pinned/shell/relay/channel.cjs", mark: "remade-seq", line: "      st.seq = 0; for (const f of io.list()) io.remove(f);" },
  { leg: "g2s18", file: "ui/app.js", mark: "rr-page-back", line: "      \"\");" },
  { leg: "g2s19", file: "src/relay.mjs", mark: "rr-early", line: "    ;" },
  { leg: "g2s20", file: "engine/pinned/relay/core.cjs", mark: "relay:swept-other", line: "    ;", comment: "proves the lab relay, not Studio" },
  { leg: "g2s20", file: "engine/pinned/relay/core.cjs", mark: "relay:swept-mark", line: "      ;", comment: "proves the lab relay, not Studio" },
  { leg: "g2s21", file: "ui/app.js", mark: "rr-page-taken", line: "    if (x.step === \"taken\") return \"\";" },
  { leg: "g2s22", file: "shell/main.js", mark: "rr-shell-taken", line: "    ;" },
  { leg: "g2s23", file: "src/relay.mjs", mark: "rr-taken-reasons", line: "  const placeTaken = (r) => !!r && r.reason !== \"grant\" && !/^status-/.test(String(r.reason)) && [\"bad-grant\", \"nonce-stale\", \"rate\", \"fault\"].indexOf(r.reason) < 0;" },
  { leg: "g2s24", file: "src/relay.mjs", mark: "rr-taken", line: "    ;" },
  { leg: "g2s24", file: "src/relay.mjs", mark: "rr-ask", line: "    asking = false;" },
  { leg: "g2s25", file: "src/relay.mjs", mark: "rr-swept-other", line: "const TAKEN_REASONS = [\"not-enrolled\"];" },
  { leg: "g2s26", file: "src/relay.mjs", mark: "rr-revoked-fetch", line: "      ;" },
  { leg: "g2s47", file: "src/licence-client.mjs", mark: "client-grant-issued", line: "      && false;" },
  { leg: "g2s47", file: "src/relay.mjs", mark: "g2s-reissued", line: "    && false) return true;" },
  { leg: "g2s26", file: "src/licence-client.mjs", mark: "rr-grant-replaces", line: "    const later = !was || a.grant.until > was.until || (a.grant.until === was.until && a.grant.paid && !was.paid) || reissued;" },
  { leg: "g2s26", file: "ui/app.js", mark: "rr-page-revoked", line: "    if (x.step === \"revoked\") return \"\";" },
  { leg: "g2s26", file: "shell/main.js", mark: "rr-shell-revoked", line: "    ;" },
  { leg: "g2s27", file: "src/relay.mjs", mark: "rr-avoid-held", line: "    const avoided = row.grantKey || grantKeyOf(held);" },
  { leg: "g2s28", file: "src/relay.mjs", mark: "rr-clear-hello", line: "    } else if (false) acceptRevoked(path);" },
  { leg: "g2s29", file: "src/relay.mjs", mark: "rr-hide-403", line: "    if (text.indexOf(\"The relay answered 403\") >= 0 || text.indexOf(\"signed by a revoked key\") >= 0) return;" },
  { leg: "g2s30", file: "src/relay.mjs", mark: "rr-say-fetching", line: "      say(\"team \" + team + \": \" + REVOKED_NONE);" },
  { leg: "g2s31", file: "src/relay.mjs", mark: "rr-none", line: "    ;" },
  { leg: "g2s31", file: "ui/app.js", mark: "rr-page-none", line: "    if (x.step === \"revoked-none\") return \"\";" },
  { leg: "g2s32", file: "shell/main.js", mark: "rr-check-fetch", line: "  ;" },
  { leg: "g2s33", file: "src/relay.mjs", mark: "rr-first-taken", line: "        return r;" },
  { leg: "g2s33", file: "ui/app.js", mark: "rr-page-first", line: "    ;" },
  { leg: "g2s34", file: "src/relay.mjs", mark: "rr-taken", line: "    ;" },
  { leg: "g2s34", file: "src/relay.mjs", mark: "rr-probe", line: "          const p = { ok: false, reason: \"status-0\" };" },
  { leg: "g2s36", file: "src/relay.mjs", mark: "rr-first-none", line: "    noneLeft(team);" },
  { leg: "g2s37", file: "src/relay.mjs", mark: "rr-retry-fetch", line: "    const dueFetch = asking || !lastFetched.has(fetchedKey);" },
  { leg: "g2s38", file: "src/relay.mjs", mark: "rr-hour-expired", line: "    const expired = false;" },
  { leg: "g2s39", file: "src/relay.mjs", mark: "rr-ask-none", line: "    if (expired) noneLeft(team);" },
  { leg: "h2a", file: "src/team-store.mjs", mark: "h2-mirror", line: "  return stored;" },
  { leg: "h2e", file: "src/studio.mjs", mark: "h2-publish", line: "  const onTeams = teamsOf(p.project).length > 0, places = teamsOf(p.project).map((r) => ({ team: r.team, folder: r.folder }));" },
  /* RE-ANCHORED (B1b): h2-licence stood on the licence half of keepWords's choice, `      ? T("This Studio holds no licence yet, ...")`;
     the choice went with the row If this computer is lost, and the mark is on `    const keepWords = T("This Studio holds no licence yet, ...");`,
     the licence line shown above the page's groups for any relay team that needs a licence. The plant puts the older sentence back. */
  { leg: "h2b", file: "ui/app.js", mark: "h2-licence", line: "    const keepWords = T(\"The team comes back with the signing key's backup copy. There is nothing else to keep.\");" },
  { leg: "h2b", file: "shell/main.js", mark: "h2-grant", line: "  const withLicence = Object.assign({}, facts || {}, { relayLicence: \"holds\" });" },
  { leg: "h2d", file: "shell/main.js", mark: "h2-keymade", line: "  ;" },
  /* The person's store's tend interval cleared at quit: the plant leaves it running, which the leg's teardown names. */
  { leg: "h2d", file: "shell/main.js", mark: "ls-beat-quit", line: "  ;" },
  { leg: "h2f", file: "src/relay.mjs", mark: "n1-unread", line: "        ;" },
  { leg: "g2s40", file: "src/relay.mjs", mark: "rr-slow-hourly", line: "    const retryEvery = REVOKED_RETRY_MS;" },
  { leg: "g2s41", file: "src/relay.mjs", mark: "rr-restart-none", line: "    if (false) {" },
  { leg: "g2s42", file: "src/relay.mjs", mark: "rr-clear-tracking", line: "    ;" },
  { leg: "g2s43", file: "src/relay.mjs", mark: "rr-retry-call", line: "      if (false) {" },
  { leg: "g2s44", file: "src/relay.mjs", mark: "g3-revoked-list", line: "  if (false && signer) return { ok: false };" },
  { leg: "g2s46", file: "src/relay.mjs", mark: "pg-probe-keep", line: "            Store.markRelay(d.teamsFile, t.team, { granted: grant, refusedLead: \"\", taken: false, grantKey: grantKeyOf(grant), revoked: false, revokedNone: false });" },
  { leg: "h2j", file: "src/relay.mjs", mark: "n1-unread-restored", line: "        const restored = false;" },
  /* PLANT RETIRED (B1b, the key screens go: the copy is plain inside the store's seal, and sealRelayRows went from src/studio.mjs): s932e1's
     s932-seal, "  if (false) copy.relays = sealRelayRows(pair, relays);". */
  { leg: "s932e1", file: "shell/main.js", mark: "s932-url", line: "    const url = String(r.url || \"\");" },
  /* PLANT RETIRED (B1b, the key screens go: the store's copy carries a team's key only as an epoch row, which leadStoreAdopt's epochsBack
     keeps for any team whatever its place, so the guard's skip of a team held at another place changes nothing that can be read; lifted, s932e2
     stays green, measured): s932e2's s932-keep, "      if (false) continue;". The mark stays in shell/main.js. */
  /* PLANT RETIRED (B1b, the key screens go: studio:key-restore went, and leadStoreAdopt's relaysBack carries no mark): s932key's
     s932-restore, "  if (false) await relaysBack(pair.relays);". */
  { leg: "s932key", file: "shell/main.js", mark: "s932-sync", line: "  ;" },
  /* PLANT RETIRED (B1b, the key screens go: the line went with the row If this computer is lost): h2b's s932-lost,
     `      : T("The team comes back with the signing key's backup copy. There is nothing else to keep.");`. */
  { leg: "rs932", file: "src/relay.mjs", mark: "rs932-note", line: "" },
  { leg: "rs932", file: "src/relay.mjs", mark: "rs932-streak", line: "" },
  { leg: "rs932", file: "ui/app.js", mark: "rs932-page", line: "            + \"\"" },
  { leg: "rs932", file: "shell/main.js", mark: "rs932-desks", line: "" },
  { leg: "rs932c", file: "src/relay.mjs", mark: "rs932-count", line: "" },
  { leg: "rs932c", file: "shell/main.js", mark: "rs932-count-said", line: "" },
  { leg: "rs932c", file: "shell/main.js", mark: "rs932-count-forget", line: "" },
  { leg: "rsA4nonauto", file: "src/relay.mjs", mark: "wd-nonauto", line: "        if (false) {" },
  { leg: "rsA4token", file: "src/join.mjs", mark: "id-token-none", line: "    const knownHere = typeof known === \"function\" && known(id, doc) === true;" },
  { leg: "rsA4token", file: "src/team-store.mjs", mark: "id-rows-forgotten", line: "    ;" },
];
let PLANTS_ROOT = null;
/* The copy used to be left in the temporary folder. Removing it with a recursive delete while
   the node_modules junction stood would follow that junction into the checkout, so nothing
   removed it, and every full run added another relay-studio-plants-* directory. The junction
   comes off first. A copy that will not go is named, and the checkout is left as it was.
   A hard kill runs no finally, so that copy stays until a later plants phase. The owner file
   names the process that made it, and the time that process started, so a reused process id
   is not treated as the same run. */
const PLANTS_OWNER = "plants-owner";
/* ok and a start time, or ok and an empty start time when that process is gone.
   Not ok means the question could not be answered, so the caller must not drop the copy.
   The start time is the machine lock's own reading (tools/machine-lock.mjs processStart: CIM on Windows, ps off it). The leg's own PowerShell-only query is gone: off
   Windows it could not answer, so the owner file was never written and the sweep never ran (the chief of staff's Linux sweep,
   2026-11-14). The tool answers "" both for a gone process and for a query that failed, so an empty answer for a PID that
   still answers kill(pid, 0) is "could not be answered", and the copy is left rather than dropped under a live run. */
function processStart(pid) {
  const id = String(Number(pid));
  if (!/^[1-9]\d*$/.test(id)) return { ok: false, why: "pid" };
  let at;
  try { at = lockProcessStart(Number(id)); }
  catch (e) { return { ok: false, why: (e && e.message) || String(e) }; }
  if (at === "") {
    try { process.kill(Number(id), 0); return { ok: false, why: "a live process whose start time could not be read" }; }
    catch (e) { if (e && e.code === "EPERM") return { ok: false, why: "a live process whose start time could not be read" }; }
    return { ok: true, started: "" };
  }
  /* Held as a Windows file time (100 ns ticks since 1601), the digits the owner file always carried, so a copy written by
     a run of the older leg still running beside this one reads as its own start and is not dropped under it. The tool's
     ISO reading carries seven fractional digits on Windows, exactly the ticks; ps off Windows gives whole seconds. */
  const frac = /\.(\d+)/.exec(at), whole = Date.parse(at.replace(/\.\d+/, ""));
  if (!Number.isFinite(whole)) return { ok: false, why: "start time" };
  const ticks = BigInt((frac ? frac[1] : "").padEnd(7, "0").slice(0, 7));
  return { ok: true, started: String((BigInt(whole) + 11644473600000n) * 10000n + ticks) };
}
function writePlantsOwner(copy) {
  const started = processStart(process.pid);
  if (!started.ok || !started.started) return false;
  const body = "pid " + process.pid + "\nstarted " + started.started + "\n";
  const dest = path.join(copy, PLANTS_OWNER);
  const tmp = dest + ".tmp";
  fs.writeFileSync(tmp, body);
  try { fs.unlinkSync(dest); } catch (e) { if (!e || e.code !== "ENOENT") throw e; }
  fs.renameSync(tmp, dest);
  return true;
}
function readPlantsOwner(copy) {
  let text;
  try { text = fs.readFileSync(path.join(copy, PLANTS_OWNER), "utf8"); }
  catch (e) {
    if (e && e.code === "ENOENT") return null;
    return { error: (e && e.message) || String(e) };
  }
  const pid = /^pid ([1-9]\d*)$/m.exec(text);
  const started = /^started (\d+)$/m.exec(text);
  if (!pid || !started) return { error: "owner file is not a pid and a start time" };
  return { pid: Number(pid[1]), started: started[1] };
}
function releasePlantsCopy(copy) {
  if (!copy) return;
  dropPlantsTree(copy, ROOT);
  if (fs.existsSync(copy)) process.stderr.write("relay-studio plants copy remains: " + copy + "\n");
}
/* Before this process makes its own copy. A copy with no owner file was made before the owner
   file existed: leave it and name it. A copy whose owner is still that same start is left
   with nothing said. Anything else is dropped, junction first, and named if it will not go. */
function sweepAbandonedPlants(base = (process.env.RELAY_STUDIO_PLANTS_PARENT || os.tmpdir())) {
  let names;
  try { names = fs.readdirSync(base); }
  catch (e) {
    process.stderr.write("relay-studio plants sweep cannot list the temporary folder: " + ((e && e.message) || e) + "\n");
    return;
  }
  for (const name of names) {
    if (!name.startsWith("relay-studio-plants-")) continue;
    const dir = path.join(base, name);
    let st;
    try { st = fs.lstatSync(dir); }
    catch (e) {
      if (e && e.code === "ENOENT") continue;
      process.stderr.write("relay-studio plants copy unreadable, left: " + dir + "\n");
      continue;
    }
    if (!st.isDirectory()) continue;
    const owner = readPlantsOwner(dir);
    if (owner === null) {
      process.stderr.write("relay-studio plants copy has no owner, left: " + dir + "\n");
      continue;
    }
    if (owner.error) {
      process.stderr.write("relay-studio plants copy owner unreadable, left: " + dir + ": " + owner.error + "\n");
      continue;
    }
    const started = processStart(owner.pid);
    if (!started.ok) {
      process.stderr.write("relay-studio plants copy owner unreadable, left: " + dir + ": " + started.why + "\n");
      continue;
    }
    if (started.started === owner.started) continue;
    /* A hard kill can leave the directory locked for a moment. Try again, still junction first. */
    let gone = false;
    for (let i = 0; i < 125 && !gone; i++) {
      dropPlantsTree(dir, ROOT);
      gone = !fs.existsSync(dir);
      if (!gone) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
    }
    if (gone) process.stdout.write("relay-studio plants copy dropped: " + dir + "\n");
    else process.stderr.write("relay-studio plants copy remains: " + dir + "\n");
  }
}
function makePlantsTree(base = (process.env.RELAY_STUDIO_PLANTS_PARENT || os.tmpdir())) {
  sweepAbandonedPlants(base);
  const copy = fs.mkdtempSync(path.join(base, "relay-studio-plants-"));
  try {
    /* Before the files are copied, so a kill during the copy still leaves an owner. */
    if (!writePlantsOwner(copy)) throw new Error("the owner file was not written");
    /* tools/ too: a leg imports tools/machine-lock.mjs, and a copy without it does not load (the chief of staff's Linux sweep). */
    for (const dir of ["src", "shell", "ui", "tests", "tools"]) {
      fs.cpSync(path.join(ROOT, dir), path.join(copy, dir), { recursive: true });
    }
    fs.cpSync(path.join(ROOT, "engine", "pinned"), path.join(copy, "engine", "pinned"), { recursive: true });
    fs.copyFileSync(path.join(ROOT, "package.json"), path.join(copy, "package.json"));
    const nm = path.join(ROOT, "node_modules");
    if (fs.existsSync(nm)) {
      fs.symlinkSync(nm, path.join(copy, "node_modules"), "junction");
    }
    return copy;
  } catch (err) {
    releasePlantsCopy(copy);
    throw err;
  }
}
LEGS.rssweep = async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), "rssweep-run-"));
  const decoy = path.join(os.tmpdir(), "relay-studio-plants-decoy");
  fs.mkdirSync(decoy, { recursive: true });
  fs.writeFileSync(path.join(decoy, PLANTS_OWNER), "pid 999999\nstarted 1\n");

  const deadDir = fs.mkdtempSync(path.join(parent, "relay-studio-plants-dead-"));
  fs.writeFileSync(path.join(deadDir, PLANTS_OWNER), "pid 999999\nstarted 1\n");

  const liveDir = fs.mkdtempSync(path.join(parent, "relay-studio-plants-live-"));
  writePlantsOwner(liveDir);

  let deadGone = false;
  let liveLeft = false;
  let decoyUntouched = false;

  try {
    sweepAbandonedPlants(parent);
    deadGone = !fs.existsSync(deadDir);
    liveLeft = fs.existsSync(liveDir);
    decoyUntouched = fs.existsSync(decoy);
  } finally {
    try { fs.rmSync(decoy, { recursive: true, force: true }); } catch {}
    dropPlantsTree(parent, ROOT);
  }

  check(deadGone && liveLeft && decoyUntouched,
    "rssweep sweeps abandoned copies in its run parent and leaves os.tmpdir() decoys untouched");
};
/* The key files this run's labs wrote under scratch/. A lab folder's name carries this process's id
   (relay-lab labDir), and a file readKeyFile accepts is a signing key, whichever name the part gave it. */
function labKeyFiles() {
  const root = path.join(ROOT, "scratch");
  const mark = "-" + process.pid + "-";
  const out = [];
  let top = [];
  try { top = fs.readdirSync(root, { withFileTypes: true }); } catch { return out; }
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) {
        let read = null;
        try { read = readKeyFile(p); } catch { read = null; }
        if (read) out.push(read);
      }
    }
  };
  for (const e of top) if (e.isDirectory() && e.name.indexOf(mark) >= 0) walk(path.join(root, e.name));
  return out;
}
/* rsos. Every lab lead key this run wrote is the OS wrap, except a passphrase file its part named. */
/* THE RELAY'S ADDRESSED PLACE (board 1013, piece 2): an item at `to:<desk id>` is read by its addressee alone, as a desk's own mail.
   It is neither a desk's file nor a team blob, so Studio's listing of a since page passes over it. */
LEGS.rsto = async () => {
  const id = (c) => c.repeat(32);
  const entry = (c, place) => ({ meta: { id: id(c), place, writer: "k-" + "a".repeat(16) } });
  const list = [entry("a", "root"), entry("b", "desk:k-" + "1".repeat(16)), entry("c", "to:k-" + "2".repeat(16)), { meta: { id: 5 } }, null, {}];
  const got = typeof Relay.listedMetas === "function" ? Relay.listedMetas(list) : null;
  const ids = got instanceof Map ? Array.from(got.keys()).sort() : [];
  check(got instanceof Map && ids.length === 2 && ids[0] === id("a") && ids[1] === id("b") && !got.has(id("c")),
    "rsto the since listing keeps a root and a desk place and passes over an item addressed `to:<desk id>`, and over an entry with no id: "
    + JSON.stringify(ids.map((k) => k.slice(0, 1))));
};
LEGS.rsos = async () => {
  const keys = labKeyFiles();
  const passphrase = keys.filter((k) => k.kept !== OS_WRAP);
  const unnamed = passphrase.filter((k) => !passphraseOnPurpose.has(path.resolve(k.file)));
  const os = keys.filter((k) => k.kept === OS_WRAP);
  check(os.length > 0 && unnamed.length === 0 && passphrase.length > 0
      && passphrase.every((k) => passphraseOnPurpose.has(path.resolve(k.file))),
    "rsos every lab lead key the parts make is kept by the operating system (" + os.length + " os, " + passphrase.length
    + " passphrase, each passphrase file named by its part), and a passphrase file left unnamed is "
    + (unnamed.length ? unnamed.map((k) => k.file).join(", ") : "none"));
};
/* How long each leg took in this run, read by planted() to size its child's timeout. */
const legMs = {};
function planted(p, parent) {
  const tree = PLANTS_ROOT || ROOT;
  const targetMark = p.mark.replace(/^relay:/, "");
  let file;
  try { file = markHolder(tree, p.file, targetMark); } catch (e) { return { ran: false, why: e.message }; }
  const at = path.join(tree, file), was = fs.readFileSync(at), text = was.toString("utf8");
  const lines = text.split("\n"), hits = lines.map((l, i) => (l.indexOf("/* plant:" + targetMark + " */") >= 0 ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) return { ran: false, why: "the mark " + targetMark + " is on " + hits.length + " lines of " + p.file };
  const want = sha(was);
  if (typeof p.before === "string") {
    /* Put the marked line back where it stood before the lift: moved to stand before the one line that reads `p.before`, which
       comes after the catch-up and after the thread's look at the team. */
    const moved = lines[hits[0]];
    lines.splice(hits[0], 1);
    /* The first such line after the marked one, which is the one in its own act: three acts build the same ask line since
       2026-11-01, and a whole-file match would be ambiguous (the release profile of 2026-11-01 named it). */
    const to = lines.map((l, i) => (i >= hits[0] && l === p.before ? i : -1)).filter((i) => i >= 0).slice(0, 1);
    if (to.length !== 1) return { ran: false, why: "the line " + JSON.stringify(p.before) + " is on no line after the mark in " + p.file };
    lines.splice(to[0], 0, moved);
  } else lines[hits[0]] = p.line;
  /* A paired plant (`with`) lifts further marked lines of the same file in the same run, each to its own `line`: for a guard
     another guard now stands in front of, so that only both lifted together reach it (s2-owe behind s0b-st-owed-key since
     stage 0b). Each paired mark is on exactly one line, or the plant does not run. */
  for (const w of p.with || []) {
    const wHits = lines.map((l, i) => (l.indexOf("/* plant:" + w.mark + " */") >= 0 ? i : -1)).filter((i) => i >= 0);
    if (wHits.length !== 1) return { ran: false, why: "the paired mark " + w.mark + " is on " + wHits.length + " lines of " + p.file };
    lines[wHits[0]] = w.line;
  }
  fs.writeFileSync(at, lines.join("\n"));
  let r = null;
  const childSelf = path.join(tree, "tests", "relay-studio.mjs");
  try {
    const envExtra = { RELAY_STUDIO_ONLY: p.leg, RELAY_STUDIO_PLANT: "" };
    if (parent) {
      envExtra.RELAY_STUDIO_PLANTS_PARENT = parent;
      envExtra.TMPDIR = parent;
      envExtra.TEMP = parent;
      envExtra.TMP = parent;
    }
    /* THE CHILD'S TIMEOUT FOLLOWS THE LEG'S OWN MEASURED TIME, not one figure for all. rse4i and rse4j take 260 to 500 s under load,
       so a flat 180 s timed their plants out (MACHINE, five plant runs, 2026-11-22). The bound is three times what this process
       measured for the leg, and never under 180 s. A timeout is still no verdict (ran: false), never a pass. */
    const timeout = Math.max(180000, 3 * (legMs[p.leg] || 0));
    r = spawnSync(process.execPath, [childSelf], { cwd: tree, encoding: "utf8", timeout,
      env: Object.assign({}, process.env, envExtra) });
  } finally { fs.writeFileSync(at, was); }
  const back = sha(fs.readFileSync(at)) === want;
  /* A tree that would not load is no verdict and is said as such, never read as a plant left green: the child ran its leg only
     where it printed its #counts line (ERR_MODULE_NOT_FOUND in the copy read "STILL GREEN" for all 277, 2026-11-14). */
  if (!r || !/#counts /.test(r.stdout || "")) {
    const said = String((r && (r.stderr || r.stdout)) || (r && r.error && r.error.message) || "no output").split(/\r?\n/).map((l) => l.trim()).filter((l) => l).sort((x, y) => (/Error|ERR_/.test(y) ? 1 : 0) - (/Error|ERR_/.test(x) ? 1 : 0))[0] || "no output";
    return { ran: false, back, why: "the plants' scratch tree did not run " + p.leg + " (exit " + (r ? r.status : "none") + "): " + said.slice(0, 160) };
  }
  /* Red is a leg that ran and failed, never a tree that would not load. */
  return { ran: true, red: !!r && r.status !== 0 && /FAIL /.test(r.stdout || ""), back, out: ((r && r.stdout) || "").split("\n").filter((l) => /FAIL/.test(l)).join(" ").slice(0, 200) };
}

function checkoutSha(root) {
  const base = root || ROOT;
  const h = crypto.createHash("sha256");
  const files = [];
  for (const dir of ["src", "shell", "ui"]) {
    const dpath = path.join(base, dir);
    if (!fs.existsSync(dpath)) continue;
    function walk(curr, rel) {
      const entries = fs.readdirSync(curr, { withFileTypes: true });
      for (const ent of entries) {
        const entPath = path.join(curr, ent.name);
        const relPath = path.join(rel, ent.name).replace(/\\/g, "/");
        if (ent.isDirectory()) walk(entPath, relPath);
        else if (ent.isFile()) files.push({ relPath, fullPath: entPath });
      }
    }
    walk(dpath, dir);
  }
  files.sort((a, b) => a.relPath.localeCompare(b.relPath));
  for (const f of files) {
    h.update(f.relPath + "\0");
    h.update(fs.readFileSync(f.fullPath));
  }
  return h.digest("hex");
}

/* Holds one plants copy until this process is killed. A hard kill runs no finally, so the
   copy stays, owner file and junction included, for the next plants phase to drop.
   A timer keeps the process alive: a bare promise does not, and this process would exit
   while the top-level await was still unsettled. This stands in front of the legs. */
if (process.env.RELAY_STUDIO_PLANTS_HOLD === "1") {
  const flag = process.env.RELAY_STUDIO_PLANTS_HOLD_FLAG || "";
  let copy = "";
  try {
    copy = makePlantsTree();
    if (flag) fs.writeFileSync(flag, "COPY " + copy + "\n");
    process.stdout.write("relay-studio plants copy held " + copy + "\n");
  } catch (e) {
    releasePlantsCopy(copy);
    process.stderr.write("relay-studio plants hold failed: " + ((e && e.message) || e) + "\n");
    process.exit(1);
  }
  setInterval(() => {}, 1000);
}

/* Makes one plants copy and removes it. The plants phase itself has no switch, and it runs
   only when the whole file runs. This is how a run can show the copy does not stay.
   makePlantsTree first drops every earlier copy whose owner process is gone. */
if (process.env.RELAY_STUDIO_PLANTS_HOLD !== "1" && process.env.RELAY_STUDIO_PLANTS_DROP === "1") {
  let copy = "";
  try {
    copy = makePlantsTree();
    process.stdout.write("relay-studio plants copy made " + copy + "\n");
  } finally {
    releasePlantsCopy(copy);
  }
  const left = copy && fs.existsSync(copy);
  console.log(left ? "relay-studio plants copy remains: " + copy : "relay-studio plants copy removed");
  process.exit(left ? 1 : 0);
}

if (process.env.RELAY_STUDIO_PLANTS_HOLD !== "1" && process.env.RELAY_STUDIO_PLANTS_DROP !== "1") {
let skippedPlants = process.env.ETIUDA_PLANTS === "off" ? PLANTS.length + 2 : (PLANT_ONLY ? PLANTS.length - 1 : 0);
if (process.env.ETIUDA_PLANTS === "off") console.log("relay-studio: plants skipped (ETIUDA_PLANTS=off)");
try {
  for (const name of Object.keys(LEGS)) {
    if (ONLY.size && !ONLY.has(name)) continue;
    legName = name;
    const partStarted = Date.now();
    try {
      try { await LEGS[name](); } catch (e) { check(false, name + " threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e)); }
      /* A leg that called done() without awaiting it has its stop in shellStops. Wait that out before judging, so the
         judgement is what is still going, and the next leg does not inherit it. */
      if (shellStops.length) {
        const jobs = shellStops.splice(0, shellStops.length);
        /* THE LOOP IS HELD OPEN WHILE A STOP IS WAITED OUT, and each stop has a bound. A stop
           waits on the shell's own timers, some of them unref'd; with nothing else alive (a narrowed run, or a moment under
           load in a whole one) node found the loop empty and exited 13 on this await, mid-run and with no check said: Studio
           fold 8's landing, at rs926j. Now the stop either settles or is named. */
        const holdOpen = setInterval(() => {}, 1000);
        try {
          for (const job of jobs) {
            let bound = null;
            const late = new Promise((r) => { bound = setTimeout(() => r("late"), 60000); });
            const how = await Promise.race([job.then(() => "done", () => "done"), late]);
            clearTimeout(bound);
            if (how === "late") check(false, name + " left a shell stop that did not settle within 60 s");
          }
        } finally { clearInterval(holdOpen); }
      }
      const left = leftovers();
      if (left.length) {
        check(false, name + " left " + left.join(", ") + " running");
        await releaseLeftovers();
      }
    } finally {
      legMs[name] = Date.now() - partStarted;
      console.log("#part " + name + " " + legMs[name] + " ms");
    }
  }
  if (!ONLY.size || PLANT_ONLY) {
    if (process.env.ETIUDA_PLANTS !== "off") {
      const checkoutBefore = checkoutSha();
      let scratch = null;
      const plantsParent = fs.mkdtempSync(path.join(os.tmpdir(), "relay-plants-run-"));
      try {
        scratch = makePlantsTree(plantsParent);
        PLANTS_ROOT = scratch;
        for (const p of PLANTS) {
          if (PLANT_ONLY && p.mark !== PLANT_ONLY) continue;
          const r = planted(p, plantsParent);
          check(r.ran && r.red && r.back, "plant " + p.mark + (p.with ? " with " + p.with.map((w) => w.mark).join(" and ") : "")
            + (p.before ? " put back after the catch-up" : "") + " in " + p.file + " turns " + p.leg + " red and the file comes back by sha256: "
            + (r.ran ? (r.red ? "red" : "STILL GREEN") + ", " + (r.back ? "restored" : "NOT RESTORED") : r.why));
        }
        check(checkoutSha() === checkoutBefore, "the checkout's sha256 over src/, shell/ and ui/ is unchanged after the plants phase");
        const simTree = PLANTS_ROOT || ROOT;
        const simAt = path.join(simTree, PLANTS[0].file);
        const simWas = fs.readFileSync(simAt);
        const simLines = simWas.toString("utf8").split("\n");
        const simHit = simLines.findIndex((l) => l.includes("/* plant:" + PLANTS[0].mark + " */"));
        if (simHit >= 0) {
          simLines[simHit] = PLANTS[0].line;
          fs.writeFileSync(simAt, simLines.join("\n"));
        }
        const simClean = checkoutSha() === checkoutBefore;
        if (!PLANTS_ROOT) {
          fs.writeFileSync(simAt, simWas);
        }
        check(simHit >= 0 && simClean, "a plant child killed mid-plant leaves the checkout unchanged (the plant found its mark " + (simHit >= 0) + ")");
      } finally {
        const copy = scratch;
        PLANTS_ROOT = null;
        releasePlantsCopy(copy);
        dropPlantsTree(plantsParent, ROOT);
      }
    }
  }
} catch (e) {
  check(false, "harness: " + (e && e.stack ? e.stack : e));
}
skippedPlants += liftsSkipped;
console.log("#counts checks=" + asserted + " failed=" + failed + (skippedPlants ? " skipped=" + skippedPlants : ""));
console.log(failed ? "  RESULT: FAIL " + failed + " of " + asserted : "  RESULT: ok " + asserted + " check(s)" + (skippedPlants ? ", " + skippedPlants + " plant(s) skipped" : ""));
process.exit(Math.min(failed, 63));
}
