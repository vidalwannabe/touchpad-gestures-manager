import Gtk from 'gi://Gtk';
import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gdk from 'gi://Gdk';

/**
 * Bind value of setting to {@link Gtk.Switch}
 * @param key key of setting and id of {@link Gtk.Switch} object in builder
 * @param settings
 * @param builder
 * @param flags flag used when binding setting's key to switch's {@link Gtk.Switch.active} status
 */
function bind_boolean_value(key, settings, builder, flags) {
    const button = builder.get_object(key);
    settings.bind(key, button, 'active', flags ?? Gio.SettingsBindFlags.DEFAULT);
}

/**
 * Bind value of setting to {@link Adw.ComboRow}
 * @param key key of settings and id of {@link Adw.ComboRow} object in builder
 * @param settings
 * @param builder
 */
function bind_combo_box(key, settings, builder) {
    const comboRow = builder.get_object(key);
     
    const enum_key = key;
    comboRow.set_selected(settings.get_enum(enum_key));
    comboRow.connect('notify::selected', () => {
        settings.set_enum(enum_key, comboRow.selected);
    });
}

/**
 * Binds preference widgets and settings keys
 * @param builder builder object for preference widgets
 * @param settings setting object of extension
 */
function bindPrefsSettings(builder, settings) {
    // On, the workspaces move against the natural swipe, the opposite of the default.
    bind_boolean_value('follow-natural-scroll', settings, builder, Gio.SettingsBindFlags.INVERT_BOOLEAN);
    bind_boolean_value('default-overview-gesture-direction', settings, builder, Gio.SettingsBindFlags.INVERT_BOOLEAN);
    bind_boolean_value('invert-volume-gesture-direction', settings, builder);
    bind_boolean_value('invert-brightness-gesture-direction', settings, builder);
    bind_boolean_value('invert-media-gesture-direction', settings, builder);
    bind_boolean_value('alttab-all-workspaces', settings, builder);
    bind_combo_box('vertical-swipe-3-fingers-gesture', settings, builder);
    bind_combo_box('horizontal-swipe-3-fingers-gesture', settings, builder);
    bind_combo_box('vertical-swipe-4-fingers-gesture', settings, builder);
    bind_combo_box('horizontal-swipe-4-fingers-gesture', settings, builder);
    bind_combo_box('pinch-3-finger-gesture', settings, builder);
    bind_combo_box('pinch-4-finger-gesture', settings, builder);
    bind_combo_box('overview-navigation-states', settings, builder);
    bind_combo_box('workspace-switching-states', settings, builder);
}

/**
 *
 * @param styleManager
 * @param uiDir
 */
function loadCssProvider(styleManager, uiDir) {
    const cssProvider = new Gtk.CssProvider();
    cssProvider.load_from_path(`${uiDir}/${styleManager.dark ? 'style-dark' : 'style'}.css`);
    const gtkDefaultDisplay = Gdk.Display.get_default();

    if (gtkDefaultDisplay) {
        Gtk.StyleContext.add_provider_for_display(gtkDefaultDisplay, cssProvider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    }
}

/**
 *
 * @param prefsWindow
 * @param settings
 * @param uiDir
 */
export function buildPrefsWidget(prefsWindow, settings, uiDir) {
    prefsWindow.set_default_size(600, 590);
    prefsWindow.set_search_enabled(true);
    const styleManager = Adw.StyleManager.get_default();
    styleManager.connect('notify::dark', () => loadCssProvider(styleManager, uiDir));
    loadCssProvider(styleManager, uiDir);
    const builder = new Gtk.Builder();
    builder.add_from_file(`${uiDir}/gestures.ui`);
    builder.add_from_file(`${uiDir}/customizations.ui`);

    // bind to settings
    bindPrefsSettings(builder, settings);

    // pinch gesture page
    prefsWindow.add(builder.get_object('gestures_page'));

    // customize page
    prefsWindow.add(builder.get_object('customizations_page'));
}
