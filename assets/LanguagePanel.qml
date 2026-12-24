import bb.cascades 1.3
import "logic.js" as Logic

// The languages as a black panel from the right edge, moves like DatePanel.qml: it follows the
// finger, a swipe to the right or a tap beside it closes it.
Dialog {
    id: dialog
    property real panelWidth: ui.du(62)
    property real offset: 0           // 0 = open, panelWidth = outside the screen
    property bool pulled: false       // the finger pulls the panel in from the edge
    property bool leaving: false
    property bool sideways: false
    property real startX: 0
    property real startY: 0
    property string choice: ""        // reported when the panel is gone, so nothing jerks
    signal picked(string lang)

    function prepare() {
        slide.stop();
        choice = "";
        leaving = false;
        sideways = false;
        place(panelWidth);
        fill();
    }

    function show() {
        prepare();
        pulled = false;
        open();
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

    function place(x) {
        offset = Math.max(0, Math.min(panelWidth, x));
        panel.translationX = offset;
        shade.opacity = 1 - offset / panelWidth;
    }

    function slideTo(x) {
        leaving = x > 0;
        offset = x;
        shade.opacity = leaving ? 0 : 1;
        slide.toX = x;
        slide.play();
    }

    function leave() {
        if (!leaving) {
            slideTo(panelWidth);
        }
    }

    function pick(lang) {
        if (!sideways && !leaving && lang != "") {   // not at the end of a swipe
            choice = lang;
            leave();
        }
    }

    // The finger started at the edge of the page below and is now at x.
    function pull(x) {
        if (!pulled) {
            prepare();
            pulled = true;
            open();
        }
        place(x - (ui.du(120) - panelWidth));
    }

    function release(cancelled) {
        if (pulled) {
            pulled = false;
            slideTo(cancelled || offset < panelWidth - ui.du(12) ? 0 : panelWidth);
        }
    }

    function follow(type, x, y) {
        var dx = x - startX, dy = y - startY;
        if (pulled || leaving) {
            return;
        }
        if (type == TouchType.Down) {
            startX = x;
            startY = y;
            sideways = false;
        } else if (type == TouchType.Move) {
            if (Math.abs(dx) > ui.du(3) && Math.abs(dx) > Math.abs(dy)) {
                sideways = true;
            }
            if (sideways) {
                place(dx);
            }
        } else if (sideways) {
            slideTo(offset > ui.du(12) ? panelWidth : 0);
        }
    }

    function hide() {
        choice = "";
        close();
    }

    // it would lie above the PIN lock
    onCreationCompleted: Application.thumbnail.connect(hide)
    onOpened: {
        area.requestFocus();   // keyboard swipes
        if (!pulled && !leaving) {
            slideTo(0);
        }
    }
    onClosed: {
        if (choice != "") {
            picked(choice);
        }
    }

    Container {
        id: area
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        focusPolicy: FocusPolicy.KeyAndTouch
        focusAutoShow: FocusAutoShow.None
        layout: DockLayout {}
        onTouch: dialog.follow(event.touchType, event.windowX, event.windowY)
        eventHandlers: [
            TouchKeyboardHandler {
                onTouch: dialog.follow(event.touchType, event.screenX, event.screenY)
            }
        ]

        Container {
            id: shade
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Fill
            background: Color.create(0, 0, 0, 0.6)
            opacity: 0
            gestureHandlers: TapHandler {
                onTapped: {
                    if (!dialog.sideways) {
                        dialog.leave();
                    }
                }
            }
        }

        Container {
            id: panel
            horizontalAlignment: HorizontalAlignment.Right
            verticalAlignment: VerticalAlignment.Fill
            preferredWidth: dialog.panelWidth
            leftPadding: ui.du(1.5)
            rightPadding: ui.du(1.5)
            background: Color.create(Logic.color("panel", device.dark))
            layout: DockLayout {}
            attachedObjects: [
                ImplicitAnimationController {
                    propertyName: "translationX"
                    enabled: false       // the panel stays exactly at the finger
                },
                TranslateTransition {
                    id: slide
                    target: panel
                    duration: 250
                    onEnded: {
                        if (dialog.leaving) {
                            dialog.close();
                        }
                    }
                }
            ]

            Container {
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
    }
}
