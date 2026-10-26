
# Touchpad Gestures Manager #

This extension modifies and extends existing touchpad gestures on GNOME using Wayland.

Touchpad Gestures Manager is a fork of [Touchpad Gesture Customization](https://github.com/HieuTNg/touchpad-gesture-customization) by Hieu Trung Nguyen, which is itself a fork of [gnome-gesture-improvements](https://github.com/harshadgavali/gnome-gesture-improvements). All credit for the original work goes to their authors.

**Note**: this is a personal fork for GNOME 48 (Wayland only), written in plain JavaScript — no build step.

## Installation

1. Install

```
git clone https://github.com/vidalwannabe/touchpad-gestures-manager.git
cd touchpad-gestures-manager
make install
```

2. Log out and log in
3. Enable the extension via the Extensions app or the command line

```
gnome-extensions enable touchpad-gestures-manager@vidalwannabe.github.io
```

After editing files in `extension/`, run `make install` again and log out/in.

## Gestures

| Swipe Gesture Actions    | Description                                  | Fingers  | Direction           |
| :------------------------| :------------------------------------------- | :------- | :------------------ |
| Overview navigation      | Switch between overview, app grid, activites | 3/4/both | Vertical/Horizontal |
| Workspaces Switching     | Switch between workspaces                    | 3/4/both | Vertical/Horizontal |
| Windows Switching        | Switch between windows                       | 3/4/both | Vertical/Horizontal |
| Maximize a window        | Part of Window Manipulation                  | 3/4/both | Vertical            |
| Unmaximize a window      | Part of Window Manipulation                  | 3/4/both | Vertical            |
| Fullscreen               | Part of Window Manipulation, not Maximize    | 3/4/both | Vertical            |
| Snap/half-tile a window  | Part of Window Manipulation, snap window to <br>either half of screen | 3/4/both | Vertical (\*) |
| Volume Control           | Increase/decrease system volume              | 3/4/both | Vertical/Horizontal |
| Brightness Control       | Increase/decrease system brightness          | 3/4/both | Vertical/Horizontal |
| Media Control            | Play next/previous media, hold to play/pause | 3/4/both | Vertical/Horizontal |

| Pinch Gesture Actions   | Description                                     | Fingers |
| :---------------------- | :---------------------------------------------- | :------ |
| Show Desktop (\*)       | Hide all application (i.e. windows), pinch out  | 3/4     |
| Open/Close Window       | Open/Close an application, like clicking on "x" | 3/4     |
| Open/Close Tab/Document | Open/Close a tab in application that uses tabs  | 3/4     |
| Show Notification List  | Show GNOME notification                         | 3/4     |
| Volume Control          | Increase/decrease system volume                 | 3/4     |
| Media Control           | Pinch out to play, pinch in to pause media      | 3/4     |

#### For activating snapping/tiling gesture (inverted T gesture)

1. Do a 3/4-fingers vertical swipe downward gesture on an unmaximized window but don't release the gesture
2. Wait a few milliseconds
3. Do a 3/4-fingers horizontal swipe gesture to tile a window to either side of the screen

#### Media Control Notes

- In addition to swiping, resting 3/4 fingers on the touchpad (a *hold* gesture) toggles play/pause. The action fires as soon as the hold is registered, so you get immediate feedback that the gesture was recognised. Note that libinput only reports a hold once the fingers have been still for a short moment, so a quick tap does not trigger it.
- Media Control sends the standard media keys (`XF86AudioNext` / `XF86AudioPrev` / `XF86AudioPlay`), so it applies to whichever player GNOME currently considers active, exactly as pressing the media keys on a keyboard would. It is not tied to any specific application.

#### Notes

- If you are using an older version of GNOME, there might be a bug which prevent the extension from detecting **pinch gesture**. If you face this problem, the gesture can only work if the mouse pointer is pointed at the desktop or top panel.

## Customization

- To switch to windows from _all_ workspaces using 3-fingers swipes, run

```
gsettings set org.gnome.shell.window-switcher current-workspace-only false
```

# Acknowledgement

Massive thanks to the original author and everyone who has contributed to the original project to bring us this wonderful GNOME extension.

[gnome-gesture-improvements](https://github.com/harshadgavali/gnome-gesture-improvements) - Original GNOME Gesture Improvement

[Screen Brightness Governor](https://github.com/inbalboa/gnome-brightness-governor) - brightness control code.

[Volume Scroller](https://github.com/francislavoie/gnome-shell-volume-scroller) - volume control code.
