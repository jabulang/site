#!/bin/sh
set -e

repo="jabulang/jabu"
install_dir="${JABU_INSTALL:-$HOME/.jabu}"

fail() {
    printf 'error: %s\n' "$1" >&2
    exit 1
}

[ "$(uname -s)" = "Linux" ] || fail "this installer is for Linux. On Windows, run: irm https://jabu.vinipires.dev/install.ps1 | iex"
[ "$(uname -m)" = "x86_64" ] || fail "Jabu supports x86_64 for now (found $(uname -m))"
command -v curl >/dev/null 2>&1 || fail "curl is needed to install Jabu"
command -v tar >/dev/null 2>&1 || fail "tar is needed to install Jabu"

tag=$(curl -fsSL "https://api.github.com/repos/$repo/releases/latest" | grep '"tag_name"' | head -n 1 | sed -E 's/.*"tag_name": *"([^"]+)".*/\1/')
[ -n "$tag" ] || fail "could not find the latest Jabu version"
version="${tag#v}"
name="jabu-$version-linux-x86_64"

current="${JABU_CURRENT:-}"
if [ "$current" = "$version" ]; then
    printf 'Jabu %s is already the latest version\n' "$version"
    exit 0
fi

if [ -n "$current" ]; then
    printf 'Updating Jabu %s to %s...\n' "$current" "$version"
else
    printf 'Installing Jabu %s...\n' "$version"
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
curl -fsSL "https://github.com/$repo/releases/download/$tag/$name.tar.gz" -o "$tmp/jabu.tar.gz"
tar -xzf "$tmp/jabu.tar.gz" -C "$tmp"

mkdir -p "$install_dir/bin"
# Copy next to the old one and swap, so a jabu that is running (jabu update) is not overwritten.
cp "$tmp/$name/jabu" "$install_dir/bin/jabu.new"
chmod +x "$install_dir/bin/jabu.new"
mv -f "$install_dir/bin/jabu.new" "$install_dir/bin/jabu"
rm -rf "$install_dir/examples"
cp -r "$tmp/$name/examples" "$install_dir/examples"

line="export PATH=\"$install_dir/bin:\$PATH\""
for profile in "$HOME/.bashrc" "$HOME/.zshrc"; do
    if [ -f "$profile" ] && ! grep -qF "$install_dir/bin" "$profile"; then
        printf '\n# Jabu\n%s\n' "$line" >> "$profile"
    fi
done

if [ -n "$current" ]; then
    printf 'Jabu was updated to %s\n' "$version"
    exit 0
fi

printf '\nJabu %s was installed in %s\n' "$version" "$install_dir/bin"

if ! command -v cc >/dev/null 2>&1 && ! command -v gcc >/dev/null 2>&1; then
    printf '\nJabu needs a C compiler. Install one with:\n  sudo apt install build-essential\n'
fi

printf '\nOpen a new terminal and try:\n  jabu run %s/examples/hello.jabu\n' "$install_dir"
