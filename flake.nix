{
  description = "aobotdb development environment";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
      ];
      forEachSystem = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forEachSystem (pkgs: {
        default = pkgs.mkShell {
          packages = with pkgs; [
            bun
            nodejs_26
            git
            nixfmt
          ];

          shellHook = ''
            PROJECT_ROOT="$PWD"
            while [ "$PROJECT_ROOT" != "/" ] && [ ! -f "$PROJECT_ROOT/flake.nix" ]; do
              PROJECT_ROOT="$(dirname "$PROJECT_ROOT")"
            done
            if [ ! -f "$PROJECT_ROOT/flake.nix" ]; then
              PROJECT_ROOT="$PWD"
            fi
            CACHE_ROOT="$PROJECT_ROOT/.cache"

            export BUN_INSTALL="$CACHE_ROOT/bun/install"
            export BUN_INSTALL_CACHE_DIR="$CACHE_ROOT/bun/cache"
            export XDG_CACHE_HOME="$CACHE_ROOT/xdg-cache"
            export TMPDIR="$CACHE_ROOT/tmp"
            export TEMP="$CACHE_ROOT/tmp"
            export TMP="$CACHE_ROOT/tmp"

            mkdir -p "$BUN_INSTALL" "$BUN_INSTALL_CACHE_DIR" "$XDG_CACHE_HOME" "$TMPDIR"
          '';
        };
      });

      formatter = forEachSystem (pkgs: pkgs.nixfmt);
    };
}
