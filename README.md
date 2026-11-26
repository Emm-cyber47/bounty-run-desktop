# bounty-run-desktop

Desktop app (Wails) wrapping the bounty-run engine.

## Standalone build

The desktop is self-contained. The engine and `core` are vendored at
`third_party/bounty-run/`, so building and packaging need nothing from the
`bounty-run` repo and make no network calls to it:

```
task engine:build   # freezes the vendored engine into .engine/ (PyInstaller)
task package        # builds the AppImage and .deb against that engine
```

The desktop has its own version in `VERSION`.

**Native architecture only.** PyInstaller cannot cross-compile, so build on the
architecture you ship (an arm64 box produces arm64 artifacts; an amd64 release
needs a native amd64 build).

## Syncing the upstream engine

Upstream source: https://github.com/busconductors/bounty-run
Currently vendored tag: `v1.4.0`

The tree was added with `git subtree`. To update it to a new upstream release:

```
task engine:sync TAG=vX.Y.Z
```

This runs `git subtree pull --prefix third_party/bounty-run
https://github.com/busconductors/bounty-run.git vX.Y.Z --squash`; the squash
commit records the upstream tag. `TAG` is required. Update the "currently
vendored tag" above when you sync.
