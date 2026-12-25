// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// The languages in the black panel
SidePanel {
    id: dialog
    property string choice: ""        // reported when the panel is gone, so nothing jerks
    signal picked(string lang)

    function prepare() {
        reset();
        choice = "";
        fill();
    }

    function show() {
        prepare();
        start();
    }

    function pull(x) {
        if (!pulled) {
            prepare();
        }
        drag(x);
    }

    function fill() {
        var i, j, line, box, n;
        for (i = 0; i < lines.count(); i++) {
            line = lines.at(i);
            for (j = 0; j < line.count(); j++) {
                n = i * 2 + j;
                box = line.at(j);
                box.lang = n < Logic.LANGUAGES.length ? Logic.LANGUAGES[n] : "";
                box.text = n < Logic.LANGUAGES.length ? Logic.LANGUAGE_NAMES[n] : "";
            }
        }
    }

    function pick(lang) {
        if (still() && lang != "") {
            choice = lang;
            leave();
        }
    }

    panelWidth: ui.du(62)
    onClosed: {
        if (leaving && choice != "") {
            picked(choice);
        }
    }

    body: Container {
        id: lines
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Center
        PanelPair { onTapped: dialog.pick(lang) }
        PanelPair { onTapped: dialog.pick(lang) }
        PanelPair { onTapped: dialog.pick(lang) }
        PanelPair { onTapped: dialog.pick(lang) }
        PanelPair { onTapped: dialog.pick(lang) }
        PanelPair { onTapped: dialog.pick(lang) }
    }
}
