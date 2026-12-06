# Touchpad Gestures Manager

GNOME Shell extension (GNOME 45–48, Wayland) that customizes the touchpad's 3- and 4-finger swipe and pinch gestures.

## Features

- **Swipe actions**: overview navigation, workspace switching, window switching, window manipulation (maximize, unmaximize, fullscreen, snap to half), volume, brightness and media control.
- **Pinch actions**: show desktop, close window, close tab (Ctrl+W), notification list, volume and media control.
- **Hold**: resting 3 or 4 fingers plays or pauses media.
- **Options**: invert each gesture's direction, choose overview and workspace states, switch windows across all workspaces.

To snap a window, swipe down on an unmaximized window, hold, then swipe left or right.

## Credits

A fork of [Touchpad Gesture Customization](https://github.com/HieuTNg/touchpad-gesture-customization) by Hieu Trung Nguyen, itself a fork of [gnome-gesture-improvements](https://github.com/harshadgavali/gnome-gesture-improvements). Brightness code from [Screen Brightness Governor](https://github.com/inbalboa/gnome-brightness-governor), volume code from [Volume Scroller](https://github.com/francislavoie/gnome-shell-volume-scroller). Licensed under the GPL-3.0 (see LICENSE).

## Install from source

```bash
git clone https://github.com/vidalwannabe/touchpad-gestures-manager.git \
  ~/.local/share/gnome-shell/extensions/touchpad-gestures-manager@vidalwannabe.github.io
glib-compile-schemas ~/.local/share/gnome-shell/extensions/touchpad-gestures-manager@vidalwannabe.github.io/schemas
```

Log out and back in, then enable it in Extensions or with:

```bash
gnome-extensions enable touchpad-gestures-manager@vidalwannabe.github.io
```
