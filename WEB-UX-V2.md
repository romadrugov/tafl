# Desktop product architecture v2

Desktop is organized around player intentions, not mobile feature screens.

- Play: configure a match in one place. AI, local and invitation-based online use the same rules, size, side and clock controls. Rated AI hides difficulty. Local player names remain available via the Players action. No extra details dialog for standard games.
- Train: endless rated puzzles and the interactive tutorial together; no tutorial duplicated in the rules catalogue.
- Library: game families, rules, favorites and custom editor. A standard family selects the Play composer instead of opening another configuration flow.
- My games: current online rooms and invitations, online history and local saved games. Continue actions resume the exact save ID. No fabricated online population or match status.
- Account: profile and settings in the utility header; streak inside profile.
- Match: focused board with compact status/notation. Active games retain existing save/exit and resign safeguards.

All platform-specific code is injected only by the browser build. Android and shared engine untouched. This is a staged branch, not the production Cloudflare branch. Validate screenshot hierarchy, keyboard navigation, real online games, saved-game recovery and every locale before promoting. Web account settings, puzzle and editor internals still reuse shared widgets; further visual/interaction refinements should be evaluated against these product flows rather than mechanically restyling screens.
