import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import { PinchGestureType } from '../../common/settings.js';
import { TouchpadPinchGesture } from './pinchTracker.js';
import { getVirtualKeyboard } from '../utils/keyboard.js';

const PINCH_THRESHOLD = 0.02;
// pinch progress at which the action fires, without waiting for the fingers to lift
const TRIGGER_THRESHOLD = 0.25; // fingers at half (or double) their starting distance
var OpenCloseWindowTabGestureState;

(function (OpenCloseWindowTabGestureState) {
    OpenCloseWindowTabGestureState[OpenCloseWindowTabGestureState["PINCH_IN"] = -1] = "PINCH_IN";
    OpenCloseWindowTabGestureState[OpenCloseWindowTabGestureState["DEFAULT"] = 0] = "DEFAULT";
    OpenCloseWindowTabGestureState[OpenCloseWindowTabGestureState["PINCH_OUT"] = 1] = "PINCH_OUT";
})(OpenCloseWindowTabGestureState || (OpenCloseWindowTabGestureState = {}));

const PINCH_IN_ANIMATION = 'pinch-in';
const PINCH_OUT_ANIMATION = 'pinch-out';
const HOVERABLE_WINDOW_TYPES = [
    Meta.WindowType.NORMAL,
    Meta.WindowType.DIALOG,
    Meta.WindowType.MODAL_DIALOG,
    Meta.WindowType.UTILITY,
];

// topmost visible window under the mouse pointer on the active workspace
function getWindowUnderPointer() {
    const [x, y] = global.get_pointer();
    const workspace = global.workspace_manager.get_active_workspace();
    return global.get_window_actors()
        .map(actor => actor.get_meta_window())
        .reverse()
        .find(win => {
            if (!win || win.minimized || !win.showing_on_its_workspace())
                return false;
            if (!HOVERABLE_WINDOW_TYPES.includes(win.get_window_type()))
                return false;
            if (!win.is_on_all_workspaces() && win.get_workspace() !== workspace)
                return false;
            const rect = win.get_frame_rect();
            return x >= rect.x && x < rect.x + rect.width &&
                y >= rect.y && y < rect.y + rect.height;
        });
}

export class OpenCloseWindowTabExtension {

    constructor(nfingers, actionType) {
        this._activePinchAnimation = null;
        this._actionType = actionType;
        this._keyboard = getVirtualKeyboard();
        this._pinchTracker = new TouchpadPinchGesture({
            nfingers: nfingers,
            allowedModes: Shell.ActionMode.NORMAL,
            pinchSpeed: 0.25,
        });
        this._pinchTracker.connect('begin', this.gestureBegin.bind(this));
        this._pinchTracker.connect('update', this.gestureUpdate.bind(this));
        this._pinchTracker.connect('end', this.gestureEnd.bind(this));
    }

    destroy() {
        this._pinchTracker.destroy();
    }

    gestureBegin(tracker) {
        this._activePinchAnimation = null;
        this._actionTriggered = false;
        // window gestures act on the window under the pointer, tab gestures on the focused one
        this._focusWindow = this._actionType === PinchGestureType.OPEN_CLOSE_WINDOW
            ? getWindowUnderPointer()
            : global.display.get_focus_window();
        if (!this._focusWindow)
            return;
        tracker.confirmPinch(0, [
            OpenCloseWindowTabGestureState.PINCH_IN,
            OpenCloseWindowTabGestureState.DEFAULT,
            OpenCloseWindowTabGestureState.PINCH_OUT,
        ], OpenCloseWindowTabGestureState.DEFAULT);
    }

    gestureUpdate(_tracker, progress) {
        // lock the pinch direction once it passes the threshold
        progress = OpenCloseWindowTabGestureState.DEFAULT - progress;
        if (this._activePinchAnimation == null && Math.abs(progress) > PINCH_THRESHOLD)
            this._activePinchAnimation = progress > 0 ? PINCH_IN_ANIMATION : PINCH_OUT_ANIMATION;

        if (this._actionTriggered || this._activePinchAnimation == null)
            return;
        if (this._activePinchAnimation == PINCH_IN_ANIMATION && progress >= TRIGGER_THRESHOLD) {
            this._actionTriggered = true;
            this._invokeGestureCompleteAction(OpenCloseWindowTabGestureState.PINCH_IN);
        }
        else if (this._activePinchAnimation == PINCH_OUT_ANIMATION && progress <= -TRIGGER_THRESHOLD) {
            this._actionTriggered = true;
            this._invokeGestureCompleteAction(OpenCloseWindowTabGestureState.PINCH_OUT);
        }
    }

    gestureEnd(_tracker, _duration, progress) {
        // a fast flick can end before reaching TRIGGER_THRESHOLD
        if (!this._actionTriggered && progress != OpenCloseWindowTabGestureState.DEFAULT)
            this._invokeGestureCompleteAction(progress);
        this._actionTriggered = false;
        this._activePinchAnimation = null;
        this._focusWindow = undefined;
    }

    _invokeGestureCompleteAction(progress) {
        switch (this._actionType) {
            case PinchGestureType.OPEN_CLOSE_WINDOW:
                if (progress == OpenCloseWindowTabGestureState.PINCH_OUT &&
                    this._activePinchAnimation == PINCH_OUT_ANIMATION) {
                    if (this._focusWindow) {
                        const windowTracker = Shell.WindowTracker.get_default();
                        const focusApp = windowTracker.get_window_app(this._focusWindow);

                        if (focusApp) {
                            focusApp.open_new_window(-1);
                        }
                    }
                }
                else if (progress == OpenCloseWindowTabGestureState.PINCH_IN &&
                    this._activePinchAnimation == PINCH_IN_ANIMATION) {
                    this._focusWindow?.delete?.(global.get_current_time());
                }

                break;

            case PinchGestureType.OPEN_CLOSE_DOCUMENT:
                if (progress == OpenCloseWindowTabGestureState.PINCH_OUT &&
                    this._activePinchAnimation == PINCH_OUT_ANIMATION) {
                    this._keyboard.sendKeys([
                        Clutter.KEY_Control_L,
                        Clutter.KEY_t,
                    ]);
                }
                else if (progress == OpenCloseWindowTabGestureState.PINCH_IN &&
                    this._activePinchAnimation == PINCH_IN_ANIMATION) {
                    this._keyboard.sendKeys([
                        Clutter.KEY_Control_L,
                        Clutter.KEY_w,
                    ]);
                }
        }
    }

}
