package runs

import (
	"testing"

	"github.com/busconductors/bounty-run/core/engine"
)

// Prepare must forward an IP/CIDR seed to the engine unchanged (not reduce a
// CIDR to a single host), while keeping domain behaviour intact.
func TestPrepareForwardsIPAndCIDR(t *testing.T) {
	for _, tc := range []struct{ in, want string }{
		{"10.0.0.0/24", "10.0.0.0/24"},
		{"10.0.0.5", "10.0.0.5"},
		{"Example.COM", "example.com"},
	} {
		got, err := Prepare(engine.Options{Target: tc.in})
		if err != nil {
			t.Fatalf("Prepare(%q) error: %v", tc.in, err)
		}
		if got.Target != tc.want {
			t.Fatalf("Prepare(%q).Target = %q, want %q", tc.in, got.Target, tc.want)
		}
	}
	if _, err := Prepare(engine.Options{Target: "2001:db8::/32"}); err == nil {
		t.Fatal("Prepare accepted an IPv6 CIDR, want error")
	}
}
