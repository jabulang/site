#!/bin/sh
set -e

repo="jabulang/jabu"
install_dir="${JABU_INSTALL:-$HOME/.jabu}"

fail() {
    printf 'error: %s\n' "$1" >&2
    exit 1
}

case "$(uname -s)" in
    Linux) os="linux" ;;
    Darwin) os="macos" ;;
    *) fail "this installer is for Linux and macOS. On Windows, run: irm https://jabu.vinipires.dev/install.ps1 | iex" ;;
esac
case "$(uname -m)" in
    x86_64 | amd64) arch="x86_64" ;;
    aarch64 | arm64) arch="arm64" ;;
    *) fail "Jabu runs on x86_64 and arm64 for now (this machine is $(uname -m))" ;;
esac

# Termux, on Android
termux=""
case "${PREFIX:-}" in
    *com.termux*) termux="yes" ;;
esac
command -v curl >/dev/null 2>&1 || fail "curl is needed to install Jabu"
command -v tar >/dev/null 2>&1 || fail "tar is needed to install Jabu"

# github.com/<repo>/releases/latest answers with a redirect to .../releases/tag/v1.2.3. Unlike the
# GitHub API, it has no limit of requests per hour, so everyone behind the same IP can install.
tag=$(curl -fsSI "https://github.com/$repo/releases/latest" | tr -d '\r' | sed -n 's|^[Ll]ocation:.*/releases/tag/||p' | head -n 1)
if [ -z "$tag" ]; then
    tag=$(curl -fsSL "https://api.github.com/repos/$repo/releases/latest" | grep '"tag_name"' | head -n 1 | sed -E 's/.*"tag_name": *"([^"]+)".*/\1/')
fi
[ -n "$tag" ] || fail "could not find the latest Jabu version. Check your internet and try again"
version="${tag#v}"
name="jabu-$version-$os-$arch"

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
curl -fsSL "https://github.com/$repo/releases/download/$tag/$name.tar.gz" -o "$tmp/jabu.tar.gz" ||
    fail "Jabu $version has no download for $os $arch. Try again when the next version comes out"
tar -xzf "$tmp/jabu.tar.gz" -C "$tmp"

mkdir -p "$install_dir/bin"
# Copy next to the old one and swap, so a jabu that is running (jabu update) is not overwritten.
cp "$tmp/$name/jabu" "$install_dir/bin/jabu.new"
chmod +x "$install_dir/bin/jabu.new"
mv -f "$install_dir/bin/jabu.new" "$install_dir/bin/jabu"
rm -rf "$install_dir/examples"
cp -r "$tmp/$name/examples" "$install_dir/examples"

line="export PATH=\"$install_dir/bin:\$PATH\""
# Termux starts without a .bashrc, and a new Mac (zsh) without a .zshrc
[ -n "$termux" ] && [ ! -f "$HOME/.bashrc" ] && touch "$HOME/.bashrc"
[ "$os" = "macos" ] && [ ! -f "$HOME/.zshrc" ] && touch "$HOME/.zshrc"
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

if ! command -v cc >/dev/null 2>&1 && ! command -v gcc >/dev/null 2>&1 && ! command -v clang >/dev/null 2>&1; then
    if [ -n "$termux" ]; then
        printf '\nJabu needs a C compiler. Install one with:\n  pkg install clang\n'
    elif [ "$os" = "macos" ]; then
        printf '\nJabu needs a C compiler. Install one with:\n  xcode-select --install\n'
    else
        printf '\nJabu needs a C compiler. Install one with:\n  sudo apt install build-essential\n'
    fi
fi

printf '\nOpen a new terminal and try:\n  jabu run %s/examples/hello.jabu\n' "$install_dir"
