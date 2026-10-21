import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';
import { TouchpadPinchGesture } from './pinchTracker.js';

// Pinch out -> Play, pinch in -> Pause.
// Talks to media players over MPRIS (D-Bus) instead of sending media keys,
// because the Play media key toggles play/pause in GNOME.

const MPRIS_PREFIX = 'org.mpris.MediaPlayer2.';
const MPRIS_PATH = '/org/mpris/MediaPlayer2';
const PLAYER_IFACE = 'org.mpris.MediaPlayer2.Player';

var PinchMediaState;
(function (PinchMediaState) {
    PinchMediaState[PinchMediaState["PINCH_IN"] = -1] = "PINCH_IN";
    PinchMediaState[PinchMediaState["DEFAULT"] = 0] = "DEFAULT";
    PinchMediaState[PinchMediaState["PINCH_OUT"] = 1] = "PINCH_OUT";
})(PinchMediaState || (PinchMediaState = {}));

function callDBus(busName, path, iface, method, params = null) {
    return new Promise((resolve, reject) => {
        Gio.DBus.session.call(busName, path, iface, method, params, null, Gio.DBusCallFlags.NONE, -1, null, (conn, res) => {
            try {
                resolve(conn.call_finish(res));
            }
            catch (e) {
                reject(e);
            }
        });
    });
}

async function getPlayers() {
    const reply = await callDBus('org.freedesktop.DBus', '/org/freedesktop/DBus', 'org.freedesktop.DBus', 'ListNames');
    const [names] = reply.deepUnpack();
    const players = [];

    for (const name of names.filter(n => n.startsWith(MPRIS_PREFIX))) {
        try {
            const status = await callDBus(name, MPRIS_PATH, 'org.freedesktop.DBus.Properties', 'Get', new GLib.Variant('(ss)', [PLAYER_IFACE, 'PlaybackStatus']));
            players.push({ name, status: status.deepUnpack()[0].deepUnpack() });
        }
        catch (e) {
            // player vanished or does not expose PlaybackStatus
        }
    }

    return players;
}

async function play() {
    const players = await getPlayers();

    if (players.some(p => p.status === 'Playing'))
        return;

    // resume a paused player first, otherwise start the first one available
    const target = players.find(p => p.status === 'Paused') ?? players[0];

    if (target)
        await callDBus(target.name, MPRIS_PATH, PLAYER_IFACE, 'Play');
}

async function pause() {
    const players = await getPlayers();

    for (const p of players.filter(p => p.status === 'Playing'))
        await callDBus(p.name, MPRIS_PATH, PLAYER_IFACE, 'Pause');
}

export class PinchMediaControlExtension {

    constructor(nfingers) {
        this._nfingers = nfingers;
    }

    apply() {
        this._pinchTracker = new TouchpadPinchGesture({
            nfingers: this._nfingers,
            allowedModes: Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW,
            pinchSpeed: 0.25,
        });
        this._connectHandlers = [
            this._pinchTracker.connect('begin', this._gestureBegin.bind(this)),
            this._pinchTracker.connect('end', this._gestureEnd.bind(this)),
        ];
    }

    destroy() {
        this._connectHandlers?.forEach(handle => this._pinchTracker?.disconnect(handle));
        this._connectHandlers = undefined;
        this._pinchTracker?.destroy();
        this._pinchTracker = undefined;
    }

    _gestureBegin(tracker) {
        tracker.confirmPinch(0, [
            PinchMediaState.PINCH_IN,
            PinchMediaState.DEFAULT,
            PinchMediaState.PINCH_OUT,
        ], PinchMediaState.DEFAULT);
    }

    _gestureEnd(_tracker, _duration, progress) {
        let action;

        if (progress === PinchMediaState.PINCH_OUT)
            action = play;
        else if (progress === PinchMediaState.PINCH_IN)
            action = pause;
        else
            return;

        action().catch(e => console.warn(`[touchpad-gestures-manager] media control: ${e.message}`));
    }

}
