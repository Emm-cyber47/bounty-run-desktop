<div align="center">

# Bounty Runner · Desktop

**The recon-to-report engine, in a window.** Point it at a target, pick how deep
to go, and watch findings stream in — no terminal required.

![release](https://img.shields.io/badge/release-v1.0.0-f85149)
![platform](https://img.shields.io/badge/Linux-amd64%20·%20arm64-30363d?logo=linux&logoColor=white)
![engine](https://img.shields.io/badge/engine-v1.6.1-3fb950)
![license](https://img.shields.io/badge/license-proprietary-30363d)

![Bounty Runner Desktop — live run](docs/screenshot.png)

</div>

## ⚡ Install

Grab the latest build from the **[Releases page](https://github.com/busconductors/bounty-run-desktop/releases/latest)**
and pick the file that matches your machine — `amd64` for most laptops/servers,
`arm64` for Apple-silicon VMs, Raspberry Pi, and arm64 Linux. The engine is
bundled inside the app, so there's nothing else to install.

**Option A — `.deb` (Debian / Ubuntu / Kali)** — installs a **Bounty Runner**
entry in your app menu:

```bash
sudo apt install ./bounty-runner-1.0.0-linux-amd64.deb
```

Then launch **Bounty Runner** from your menu, or run `bounty-runner`.

**Option B — `.AppImage`** — download, mark executable, run:

```bash
chmod +x bounty-runner-1.0.0-linux-arm64.AppImage
./bounty-runner-1.0.0-linux-arm64.AppImage
```

> Needs `libfuse2` on some distros (`sudo apt install libfuse2`), or run it with
> `--appimage-extract-and-run`. Binaries are **unsigned** — your OS may warn on
> first launch.

## What it is

Bounty Runner Desktop is a native app (Wails: Go + web UI) wrapping the Bounty
Runner engine — the same **recon → scan → report → track** pipeline you'd drive
from the CLI, with the engine frozen and bundled inside. One window gives you:

- **Stages rail** — passive, active, and intrusive stages with live timing and per-stage counts.
- **Findings table** — severity-sorted (CRIT / HIGH / MED / LOW / INFO), filterable, searchable.
- **Inspector** — request / response / meta for the finding you select.
- **Live log** — raw tool output (subfinder, httpx, nuclei, …) as the run happens.

## ⚠️ Authorized use only

Bounty Runner runs **active, sometimes intrusive, scans**. Only point it at
assets you own or are **explicitly authorized** to test — a published bug-bounty
scope or a signed engagement. Staying in scope is your responsibility.

## Using it

1. Launch **Bounty Runner** from your menu (or run `bounty-runner`).
2. Enter a **target** — a domain, an IP, or a **CIDR** range.
3. Pick a **preset** (how deep the run goes) and start it.
4. Watch stages advance and findings stream into the table; click any finding to inspect it.
5. When the run finishes, open the generated **`FINDINGS.md`** / **`summary.html`** straight from the app.

---

<details>
<summary><b>Build from source</b></summary>

The desktop is self-contained: the engine and `core` are vendored at
`third_party/bounty-run/`, so building needs nothing from the public `bounty-run`
repo and makes no network calls to it.

Requires Go, Node, Python 3, [Task](https://taskfile.dev), `wails3`, and the
GTK4 / WebKitGTK dev libraries.

```bash
task engine:build   # freeze the vendored engine into .engine/ (PyInstaller)
task package        # build bin/*.AppImage and bin/*.deb against that engine
```

**Native architecture only.** PyInstaller can't cross-compile, so build on the
architecture you ship — an arm64 box produces arm64 artifacts; an amd64 release
needs a native amd64 build.

</details>

<details>
<summary><b>Update the vendored engine</b></summary>

The engine + `core` tree was added with `git subtree`.

- Upstream: https://github.com/busconductors/bounty-run
- Currently vendored: **v1.6.1**

To pull a new upstream release:

```bash
task engine:sync TAG=vX.Y.Z
```

This runs `git subtree pull --prefix third_party/bounty-run … TAG --squash`; the
squash commit records the upstream tag. `TAG` is required. Update the "currently
vendored" line above when you sync.

</details>

<details>
<summary><b>Versioning &amp; releases</b></summary>

`VERSION` (currently `1.0.0`) is the single source of truth — stamped into the Go
binary (via ldflags), the `.deb`, and the `.desktop` entry. It is the desktop's
own version, independent of the engine's.

To cut a release: bump `VERSION`, then run the **Release** workflow
(Actions → Release). It builds `amd64` + `arm64`, then publishes a
`desktop-v<version>` release with the `.deb` / `.AppImage` for both arches and a
`SHA256SUMS`.

</details>

## License

Proprietary — see [LICENSE](LICENSE).

---

<div align="center"><sub>Authorized testing only.</sub></div>
