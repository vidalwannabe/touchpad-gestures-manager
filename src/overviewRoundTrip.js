import Clutter from 'gi://Clutter';
import Shell from 'gi://Shell';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { createSwipeTracker } from './swipeTracker.js';
import { OverviewNavigationState } from '../common/settings.js';
import { ExtSettings, OverviewControlsState } from '../constants.js';

// Smooth overview gesture, at speed 1 (the speed setting divides them): the fingers go this
// much farther than GNOME's for each overview state...
const SMOOTH_DISTANCE_SCALE = 1.5;
// ...the overview eases toward the fingers' position on each frame, with this time constant...
const SMOOTH_FOLLOW_MS = 50;
// ...and once the fingers lift, it takes between these times to travel one overview state,
// and never less than the shortest.
const SMOOTH_RELEASE_FASTEST_MS = 350;
const SMOOTH_RELEASE_SLOWEST_MS = 450;
// In the cyclic navigation, going from the desktop to the app grid backwards is two overview
// states: with the smooth gesture its snap points are this far, so it moves at the usual pace.
const SMOOTH_APP_GRID_P = OverviewControlsState.APP_GRID_P * 2;
const SMOOTH_HIDDEN_N = OverviewControlsState.APP_GRID + 2 * (OverviewControlsState.HIDDEN_N - OverviewControlsState.APP_GRID);

var ExtensionState;

(function (ExtensionState) {
    // DISABLED = 0,
    ExtensionState[ExtensionState["DEFAULT"] = 1] = "DEFAULT";
    ExtensionState[ExtensionState["CUSTOM"] = 2] = "CUSTOM";
})(ExtensionState || (ExtensionState = {}));

export class OverviewRoundTripGestureExtension {

    constructor(navigationStates, smooth = false, speed = 1) {
        this._smooth = smooth;
        this._distanceScale = SMOOTH_DISTANCE_SCALE / speed;
        this._followMs = SMOOTH_FOLLOW_MS / speed;
        this._releaseFastestMs = SMOOTH_RELEASE_FASTEST_MS / speed;
        this._releaseSlowestMs = SMOOTH_RELEASE_SLOWEST_MS / speed;
        this._progress = 0;
        this._extensionState = ExtensionState.DEFAULT;
        this._shownEventId = 0;
        this._hiddenEventId = 0;
        this._navigationStates = navigationStates;
        this._overviewControls = Main.overview._overview._controls;
        this._stateAdjustment = this._overviewControls._stateAdjustment;
        this._oldGetStateTransitionParams =
            this._stateAdjustment.getStateTransitionParams;
        this._progress = 0;

        if (this._smooth) {
            this._followTarget = 0;
            this._followStep = 0;
            this._followTimeline = new Clutter.Timeline({ actor: this._overviewControls, duration: 1000, repeat_count: -1 });
            this._followTimeline.connect('new-frame', this._followFrame.bind(this));
        }
    }

    _getStateTransitionParams() {
        if (this._extensionState <= ExtensionState.DEFAULT) {
            return this._oldGetStateTransitionParams.call(this._stateAdjustment);
        }
        else if (this._extensionState === ExtensionState.CUSTOM) {
            const currentState = this._stateAdjustment.value;
            const initialState = OverviewControlsState.HIDDEN;
            const finalState = OverviewControlsState.APP_GRID;
            const length = Math.abs(finalState - initialState);
            const progress = Math.abs((currentState - initialState) / length);
            return {
                transitioning: true,
                currentState,
                initialState,
                finalState,
                progress,
            };
        }
    }

    setVerticalSwipeTracker(nfingers) {
        this._verticalConnectors?.forEach(connector => this._verticalSwipeTracker?.disconnect(connector));
        this._verticalSwipeTracker?.destroy();
        this._verticalSwipeTracker = createSwipeTracker(global.stage, nfingers, Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW, Clutter.Orientation.VERTICAL, ExtSettings.DEFAULT_OVERVIEW_GESTURE_DIRECTION, 1, this._trackerParams());
        this._verticalConnectors = [
            this._verticalSwipeTracker.connect('begin', this._gestureBegin.bind(this)),
            this._verticalSwipeTracker.connect('update', this._gestureUpdate.bind(this)),
            this._verticalSwipeTracker.connect('end', this._gestureEnd.bind(this)),
        ];
    }

    setHorizontalSwipeTracker(nfingers) {
        this._horizontalConnectors?.forEach(connector => this._horizontalSwipeTracker?.disconnect(connector));
        this._horizontalSwipeTracker?.destroy();
        this._horizontalSwipeTracker = createSwipeTracker(global.stage, nfingers, Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW, Clutter.Orientation.HORIZONTAL, ExtSettings.DEFAULT_OVERVIEW_GESTURE_DIRECTION, 1, this._trackerParams());
        this._horizontalConnectors = [
            this._horizontalSwipeTracker.connect('begin', this._gestureBegin.bind(this)),
            this._horizontalSwipeTracker.connect('update', this._gestureUpdate.bind(this)),
            this._horizontalSwipeTracker.connect('end', this._gestureEnd.bind(this)),
        ];
    }

    _trackerParams() {
        return this._smooth ? { distanceScale: this._distanceScale } : undefined;
    }

    apply() {
        Main.overview._swipeTracker.enabled = false;

        // override 'getStateTransitionParams' function
        this._stateAdjustment.getStateTransitionParams =
            this._getStateTransitionParams.bind(this);
        this._extensionState = ExtensionState.DEFAULT;
        this._progress = 0;

        // reset extension state to default, when overview is shown and hidden (not showing/hidding event)
        this._shownEventId = Main.overview.connect('shown', () => (this._extensionState = ExtensionState.DEFAULT));
        this._hiddenEventId = Main.overview.connect('hidden', () => (this._extensionState = ExtensionState.DEFAULT));
    }

    destroy() {
        this._followTimeline?.stop();
        this._followTimeline = undefined;
        this._verticalConnectors?.forEach(connector => this._verticalSwipeTracker?.disconnect(connector));
        this._verticalSwipeTracker?.destroy();
        this._verticalConnectors = undefined;
        this._verticalSwipeTracker = undefined;
        this._horizontalConnectors?.forEach(connector => this._horizontalSwipeTracker?.disconnect(connector));
        this._horizontalSwipeTracker?.destroy();
        this._horizontalConnectors = undefined;
        this._horizontalSwipeTracker = undefined;
        Main.overview._swipeTracker.enabled = true;
        this._stateAdjustment.getStateTransitionParams =
            this._oldGetStateTransitionParams.bind(this._stateAdjustment);
        Main.overview.disconnect(this._shownEventId);
        Main.overview.disconnect(this._hiddenEventId);
    }

    _gestureBegin(tracker) {
        const _tracker = {
            confirmSwipe: (distance, _snapPoints, currentProgress, cancelProgress) => {
                tracker.confirmSwipe(distance, this._getGestureSnapPoints(), currentProgress, cancelProgress);
            },
        };
        Main.overview._gestureBegin(_tracker);
        this._progress = this._stateAdjustment.value;
        this._extensionState = ExtensionState.DEFAULT;
        this._followTracker = tracker;
        this._followTarget = this._stateAdjustment.value;
        this._followStep = 0;
    }

    _gestureUpdate(tracker, progress) {
        if (progress < OverviewControlsState.HIDDEN ||
            progress > OverviewControlsState.APP_GRID)
            this._extensionState = ExtensionState.CUSTOM;
        else
            this._extensionState = ExtensionState.DEFAULT;
        this._progress = progress;

        // log(`update: progress=${progress}, overview progress=${this._getOverviewProgressValue(progress)}`);
        if (!this._smooth) {
            Main.overview._gestureUpdate(tracker, this._getOverviewProgressValue(progress));
            return;
        }

        // The touchpad's events don't come with the frames: the fingers' position is only the
        // target, which the overview eases toward on each frame.
        this._followTarget = this._getOverviewProgressValue(progress);
        if (!this._followTimeline.is_playing())
            this._followTimeline.start();
    }

    _followFrame(timeline) {
        const current = this._stateAdjustment.value;
        const diff = this._followTarget - current;
        if (Math.abs(diff) < 0.001) {
            this._followStep = 0;
            Main.overview._gestureUpdate(this._followTracker, this._followTarget);
            timeline.stop();
            return;
        }
        this._followStep = diff * (1 - Math.exp(-timeline.get_delta() / this._followMs));
        Main.overview._gestureUpdate(this._followTracker, current + this._followStep);
    }

    _gestureEnd(tracker, duration, endProgress) {
        if (this._progress < OverviewControlsState.HIDDEN) {
            this._extensionState = ExtensionState.CUSTOM;
            endProgress =
                endProgress >= OverviewControlsState.HIDDEN
                    ? OverviewControlsState.HIDDEN
                    : OverviewControlsState.APP_GRID;
        }
        else if (this._progress > OverviewControlsState.APP_GRID) {
            this._extensionState = ExtensionState.CUSTOM;
            endProgress =
                endProgress <= OverviewControlsState.APP_GRID
                    ? OverviewControlsState.APP_GRID
                    : OverviewControlsState.HIDDEN;
        }
        else {
            this._extensionState = ExtensionState.DEFAULT;
            endProgress = Math.clamp(endProgress, OverviewControlsState.HIDDEN, OverviewControlsState.APP_GRID);
        }

        // log(`end: progress=${this._progress}, endProgress=${endProgress}, \
        //     overview progress=${this._getOverviewProgressValue(endProgress)}`)
        if (!this._smooth) {
            Main.overview._gestureEnd(tracker, duration, endProgress);
            return;
        }

        this._followTimeline.stop();
        // GNOME opens the overview with the first update that moves it. The frames may not have
        // applied the fingers' last position yet: apply it now, so a quick swipe still opens.
        if (!Main.overview._shown && this._followTarget !== OverviewControlsState.HIDDEN)
            Main.overview._gestureUpdate(tracker, this._followTarget);
        if (!Main.overview._shown) {
            // The fingers never moved the overview: undo the gesture's start, as GNOME's end
            // would, instead of ending the closing of an overview that never opened.
            this._overviewControls.prepareToLeaveOverview();
            this._stateAdjustment.gestureInProgress = false;
            this._followStep = 0;
            return;
        }

        const remaining = endProgress - this._stateAdjustment.value;
        const distance = Math.abs(remaining);
        if (distance > 0.001) {
            // GNOME's release time follows the fingers' speed down to 100 ms: keep its pace
            // in range, so a quick flick doesn't cut the animation short.
            duration = Math.max(this._releaseFastestMs,
                Math.clamp(duration, distance * this._releaseFastestMs, distance * this._releaseSlowestMs));
        }
        Main.overview._gestureEnd(tracker, duration, endProgress);

        // GNOME's EASE_OUT_CUBIC starts at three times its average speed. Carrying on the
        // fingers' motion gets a gentler ease out; going back, or from fingers at rest, starts
        // and ends softly.
        const mode = this._followStep * remaining > 0
            ? Clutter.AnimationMode.EASE_OUT_QUAD
            : Clutter.AnimationMode.EASE_IN_OUT_QUAD;
        this._stateAdjustment.get_transition('value')?.set_progress_mode(mode);
        this._followStep = 0;
    }

    _getOverviewProgressValue(progress) {
        if (this._smooth) {
            if (progress < OverviewControlsState.HIDDEN)
                return Math.min(OverviewControlsState.APP_GRID, OverviewControlsState.HIDDEN - progress);
            if (progress > OverviewControlsState.APP_GRID)
                return Math.min(OverviewControlsState.APP_GRID, SMOOTH_HIDDEN_N - progress);
            return progress;
        }

        if (progress < OverviewControlsState.HIDDEN) {
            return Math.min(OverviewControlsState.APP_GRID, 2 * Math.abs(OverviewControlsState.HIDDEN - progress));
        }
        else if (progress > OverviewControlsState.APP_GRID) {
            return Math.min(OverviewControlsState.APP_GRID, 2 * Math.abs(OverviewControlsState.HIDDEN_N - progress));
        }

        return progress;
    }

    _getGestureSnapPoints() {
        switch (this._navigationStates) {
            case OverviewNavigationState.CYCLIC:
                return [
                    this._smooth ? SMOOTH_APP_GRID_P : OverviewControlsState.APP_GRID_P,
                    OverviewControlsState.HIDDEN,
                    OverviewControlsState.WINDOW_PICKER,
                    OverviewControlsState.APP_GRID,
                    this._smooth ? SMOOTH_HIDDEN_N : OverviewControlsState.HIDDEN_N,
                ];
            case OverviewNavigationState.GNOME:
                return [
                    OverviewControlsState.HIDDEN,
                    OverviewControlsState.WINDOW_PICKER,
                    OverviewControlsState.APP_GRID,
                ];
            case OverviewNavigationState.WINDOW_PICKER_ONLY:
                return [
                    OverviewControlsState.HIDDEN,
                    OverviewControlsState.WINDOW_PICKER,
                ];
        }
    }

}
