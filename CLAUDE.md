# Etiuda Studio - rules of this repository

Studio is the manager's program: it makes catalogs cheap for the owner to build and expensive
for customers to leave. It is proprietary and source-available: its tree, never its history, is published in the public
repository `etiuda-studio-source` under the Etiuda Source-Available Licence (`LICENSE`, the engine's text word for word). Etiuda
is sold whole, as one subscription, the lead's seat coming with Studio; Studio is not a tier of its own (a ruling: one Studio, no higher tier). The spec
is `../Etiuda-Studio-spec.md`; the channel contract is the channel draft beside it,
its open items answered into the design decisions. The engine's rulebook, `../etiuda/CLAUDE.md` (the older
`../Etiuda-session-rules.md` is superseded), applies here unchanged wherever it
does not say "engine".

## Non-negotiables

- **Every file here is published.** The tree goes, history-less, to the public repository
  `etiuda-studio-source` at each landing and each hosted test, and only through
  `tools/publish-tree.mjs`, which scans the whole tree and refuses on a hit. So a file and a comment are read by
  anyone, and a commit message is written as if it were: no catalog, no customer export, no engine copy, no
  employer's or customer's name, and nothing private to the office is ever committed here. This repository and its
  history stay private: `.git/hooks/pre-push` refuses every push but the one private remote named in `tools/pre-push`; `tools/pre-commit` is the engine's
  content scan and reads `.git/etiuda-names`, which no clone carries. Install both hooks in every
  clone by hand.
- **The engine is pinned by commit, never copied.** `ENGINE_PIN` in `tools/engine-pin` names one
  commit of the public engine repository. The build fetches that commit's format modules from
  the engine repository (by path on this desk, by the public remote elsewhere) and fails closed
  without the pin. A drift gate fails when the pin lags the engine's `main` by more than the
  number of commits it states. Nothing under `src/` here re-implements a reader, writer, lint
  rule or count that the engine has; a catalog Studio writes is bytes the pinned engine wrote,
  so a desk's hash check cannot disagree with Studio's. In a worktree, `engine/pinned`
  is fetched by `tools/engine-fetch.mjs`, never linked: the fetch refuses (exit 78) when it is a link or junction.
- **One writer.** The lead engineer seat owns this tree as it owns the engine's. A bounded item
  with an oracle may go to a build run in a worktree; the reviewer
  judges it before the merge. Nobody pushes directly; a maintainer pushes under standing permission.
- **The customer's content stays inside the company's network, or leaves it only sealed, or goes, on the lead's act, to the AI service the customer configured; a call that carries none may go out.**
  Studio writes files onto the customer's own share, or seals them under the
  team's key, or an invitation's, for the team's relay at etiuda.dev, and reads what the desks wrote there; a
  catalog's text, a reply, the team's figures and anything about a customer never leave a machine unsealed. Studio's calls are made by the shell alone, through one file, `src/wire.cjs`, to
  etiuda.dev over https, or to a public timestamping service given only a hash, or to the endpoint the customer or their Group Policy configured for their own AI service, each body holding exactly
  what its route names (board 992). One more act sends nothing: Buy opens the system browser, the shell alone choosing the address, either at the team's order page on etiuda.dev with the person's identifier in the address's fragment only, never in a query and never sent by Studio, or, for an owner who already pays, at the payment provider's portal address the licence service answers, held to that provider's portal host; nothing else is opened, and while no order page is set Buy is hidden (a decision). Two more, for the person's own store, where a team leader signs in (src/lead-store.cjs): Microsoft Graph (graph.microsoft.com) and Google's Drive API (www.googleapis.com), reading and writing one small file in the account's own app-only folder (OneDrive's App Folder, Drive's appDataFolder), which holds the store's content key K, its lead key S and the store's address on the relay, as the desk keeps them, and nothing of a catalog, through src/wire.cjs's folder door; and the licence service's store/studio at etiuda.dev, carrying the Studio's signing key's public half, its own key's public half at the store, the store's relay id, S's public half, a time and the signing key's signature, answered by the store's grant and a one-day store certificate, and only while the person holds a lead seat. What Studio keeps in the store, its signing key and team rows, and each catalog with its draft and its latest edition (src/catalog-travel.cjs), travels to the relay sealed under the person's K, as the desk's files do; the service sees no key and no catalog. A catalog carries, on its own computer alone, the account that first opened it there or under which it landed, and only that account's catalogs travel and are listed: one of another account's on a shared computer stays on disk, unlisted and untouched, and never reaches the next person's store; one marked to no account is listed and takes the mark of the first account that opens it. A catalog pointed at outside the catalogs folder, often a share, does not travel and is never marked. A catalog removed on another computer goes to the recycle bin here only where Remove would take it, and a merge neither lands into a catalog nor removes it while a review's decision or a publish runs on it. Sign out removes nothing from the catalogs folder and writes nothing there. The store alone guards the team leader's signing key: whoever holds both the person's cloud folder and a lead-seat session holds it. So the key travels in the store plainly inside K's seal, and Studio keeps no passphrase for it and makes no backup copy of it: the passphrase, the backup copy, its restore and their screens are gone; Studio makes and carries the signing key silently out of sight where no person sees or names it; a forgotten computer clears what Studio kept for the person the next time it reads the store, and every sign-out clears it, once the store holds everything this Studio carries, leaving the catalogs folder as it stands; where the store holds none of it (the machine policy turns the person's store off, or the account's organisation refuses it), the sign-out keeps it. `tests/no-model.mjs` forbids every other connection, and holds that file to its
  exact statements once it lands; a new call or a new field is a design decision, with a change to that gate
  first, and the agreement lists every one. No account and no telemetry; no model ships and none is called by default: the one model call is the customer's own service, started by the lead.
- **Fixtures are synthetic.** A macro pile is customer content from its first byte. Test input
  is generated by a committed generator from a seed, or invented by hand with no employer name
  and no catalog wording; the output of the generator is not committed. The content scan runs
  over the fixture folder like any other path.
- **British English, no em or en dashes.** "Catalog" stays American. Comments are as public as
  code, and this tree is published.
