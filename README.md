# Touchpad Gestures Manager

GNOME Shell extension (Wayland) that customizes and extends the touchpad gestures.

## Features

- **Swipes** with 3 or 4 fingers, vertical or horizontal: overview navigation, workspace switching, window switching, volume, brightness, media control and window manipulation (maximize, fullscreen, snap to half of the screen).
- **Pinches** with 3 or 4 fingers: show desktop, close the window or tab under the pointer, show notifications, volume and media control.
- **Hold** 3 or 4 fingers to play or pause media.
- Options to invert each gesture's direction and to switch windows across all workspaces.

## Credits and license

A fork of [Touchpad Gesture Customization](https://github.com/HieuTNg/touchpad-gesture-customization) by Hieu Trung Nguyen, itself a fork of [gnome-gesture-improvements](https://github.com/harshadgavali/gnome-gesture-improvements) by Harshad Gavali. Brightness code from [Screen Brightness Governor](https://github.com/inbalboa/gnome-brightness-governor) and volume code from [Volume Scroller](https://github.com/francislavoie/gnome-shell-volume-scroller). Licensed under the GPL-3.0 (see LICENSE).

## Install from source

```bash
git clone https://github.com/vidalwannabe/touchpad-gestures-manager.git ~/.local/share/gnome-shell/extensions/touchpad-gestures-manager@vidalwannabe.github.io
glib-compile-schemas ~/.local/share/gnome-shell/extensions/touchpad-gestures-manager@vidalwannabe.github.io/schemas
```

Log out and back in, then enable it in Extensions or with:

```bash
gnome-extensions enable touchpad-gestures-manager@vidalwannabe.github.io
```
