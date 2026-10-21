UUID=touchpad-gestures-manager@vidalwannabe.github.io
DEST=$(HOME)/.local/share/gnome-shell/extensions/$(UUID)

.PHONY: install uninstall pack

install:
	rm -rf $(DEST)
	mkdir -p $(DEST)
	cp -r extension/. $(DEST)
	glib-compile-schemas $(DEST)/schemas

uninstall:
	rm -rf $(DEST)

pack:
	rm -f $(UUID).zip
	(cd extension && zip -qr ../$(UUID).zip .)
