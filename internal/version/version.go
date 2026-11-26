// Package version holds the desktop app's own version, independent of the
// engine's. Value is set at build time from the VERSION file:
//
//	-ldflags "-X github.com/busconductors/bounty-run-desktop/internal/version.Value=$(cat VERSION)"
package version

// Value is the desktop app version; "dev" for unstamped builds.
var Value = "dev"
