// FIXME: ideally these values matches physical touchpad size. We can get the
// correct values for gnome-shell specifically, since mutter uses libinput
// directly, but GTK apps cannot get it, so use an arbitrary value so that
// it's consistent with apps.
export const TouchpadConstants = {
    DRAG_THRESHOLD_DISTANCE: 16,
    TOUCHPAD_BASE_HEIGHT: 300,
    TOUCHPAD_BASE_WIDTH: 400,
};
export const AltTabConstants = {
    // GNOME's own, from its switcherPopup.js (POPUP_DELAY_TIMEOUT and POPUP_SCROLL_TIME)
    DELAY_DURATION: 150,
    POPUP_SCROLL_TIME: 100,
    DUMMY_WIN_COUNT: 1, // so swiping to the end of touchpad is not needed for last window
    MIN_WIN_COUNT: 8,
};
export const OverviewControlsState = {
    APP_GRID_P: -1,
    HIDDEN: 0,
    WINDOW_PICKER: 1,
    APP_GRID: 2,
    HIDDEN_N: 3,
};
export const ExtSettings = {
    ALTTAB_ALL_WORKSPACES: false,
    FOLLOW_NATURAL_SCROLL: true,
    DEFAULT_OVERVIEW_GESTURE_DIRECTION: true,
    INVERT_VOLUME_DIRECTION: false,
    INVERT_BRIGHTNESS_DIRECTION: false,
    INVERT_MEDIA_DIRECTION: false,
};
export const WIDGET_SHOWING_DURATION = 100; // animation duration for showing widget
