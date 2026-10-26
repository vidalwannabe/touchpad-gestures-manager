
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
| Unmaximize a window      | Part of Window Manipulation, not Minimize    | 3/4/both | Vertical            |
| Fullscreen               | Part of Window Manipulation, not Maximize    | 3/4/both | Vertical            |
| Minimize a window        | Part of Window Manipulation                  | 3/4/both | Vertical            |
| Snap/half-tile a window  | Part of Window Manipulation, snap window to <br>either half of screen | 3/4/both | Vertical (\*) |
| Volume Control           | Increase/decrease system volume              | 3/4/both | Vertical/Horizontal |
| Brightness Control       | Increase/decrease system brightness          | 3/4/both | Vertical/Horizontal |
| Media Control            | Play next/previous media, hold to play/pause | 3/4/both | Vertical/Horizontal |

With **Smooth overview navigation gesture** (on by default, in Misc), the overview follows the fingers smoothly on every frame instead of jumping with each touchpad event, eases out steadily when they lift, and goes round the cyclic navigation at the same pace as the rest. **Smooth overview gesture speed** sets its pace: at 1.0 it eases out in 350 to 450 ms per overview state and each state needs a 1.5x longer swipe than GNOME's; at the default 1.5, 233 to 300 ms and GNOME's swipe length; higher is faster. Based on what [Kiwi is not Apple](https://github.com/kem-a/kiwi-kemma) does for GNOME's own overview swipe.

| Pinch Gesture Actions   | Description                                     | Fingers |
| :---------------------- | :---------------------------------------------- | :------ |
| Show Desktop (\*)       | Hide all application (i.e. windows), pinch out  | 3/4     |
| Open/Close Window       | Open/Close an application, like clicking on "x" | 3/4     |
| Open/Close Tab/Document | Open/Close a tab in application that uses tabs  | 3/4     |
| Show Notification List  | Show GNOME notification                         | 3/4     |
| Volume Control          | Increase/decrease system volume                 | 3/4     |
| Media Control           | Pinch out to play, pinch in to pause media      | 3/4     |

| Application Gestures Actions (\*) | Description                                      |
| :-------------------------------- | :----------------------------------------------- |
| Forward/Backward                  | Go back or forward in browser tab                |
| Page up/down                      | Scroll up/down 1 page                            |
| Right/Left                        | Switch to next or previous image in image viewer |
| Audio Next/Prev                   | Switch to next or previous audio                 |
| Tab Next/Prev                     | Change tabs (e.g. in browser or file manager)    |

#### For activating snapping/tiling gesture (inverted T gesture)

1. Do a 3/4-fingers vertical swipe downward gesture on an unmaximized window but don't release the gesture
2. Wait a few milliseconds
3. Do a 3/4-fingers horizontal swipe gesture to tile a window to either side of the screen

#### For activating application gesture

1. Activate a 3/4-fingers hold gesture on touchpad by pressing your fingers on touchpad but don't release the gesture
2. Wait a few milliseconds
3. Do a 3/4-fingers vertical/horizontal swipe gesture to activate the application gesture (an arrow animation circle will appear)

#### Application Gesture Notes

- For horizontal gestures, application gesture only works if 3/4-fingers horizontal swipe is set to **Window Switching**
- Application gesture also supports vertical swipe but is still experimental and requires users to turn off other actions for 3/4-fingers vertical swipe (i.e. set the action to None).

#### Media Control Notes

- In addition to swiping, resting 3/4 fingers on the touchpad (a *hold* gesture) toggles play/pause. The action fires as soon as the hold is registered, so you get immediate feedback that the gesture was recognised. Note that libinput only reports a hold once the fingers have been still for a short moment, so a quick tap does not trigger it.
- Media Control sends the standard media keys (`XF86AudioNext` / `XF86AudioPrev` / `XF86AudioPlay`), so it applies to whichever player GNOME currently considers active, exactly as pressing the media keys on a keyboard would. It is not tied to any specific application.
- How far you need to swipe before a track changes scales with the **Touchpad swipe speed** setting: raising it makes media swipes trigger with a shorter movement.

#### Notes

- Enabling minimizing window gesture for Window Manipulation will disable snapping/tiling gesture.
- If you are using an older version of GNOME, there might be a bug which prevent the extension from detecting **hold and swipe gesture** and **pinch gesture**. If you face this problem, the gesture can only work if the mouse pointer is pointed at the desktop or top panel.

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
