// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Black panel from the right edge, the counterpart of the system menu on the left; the rest of the page is dimmed.
// It follows the finger, a swipe to the right or a tap beside it closes it. Same on the keyboard.
Dialog {
    id: dialog
    property Container body           // what the panel shows
    property real panelWidth: ui.du(58)
    property real offset: 0           // 0 = open, panelWidth = outside the screen
    property bool pulled: false       // the finger pulls the panel in from the edge
    property bool leaving: false
    property bool showing: false
    property int axis: 0              // 0 = undecided, 1 = sideways, 2 = up or down
    property bool tracking: false     // the finger went down on the panel, not on the page before
    property real startX: 0
    property real startY: 0
    signal turned(int step)           // finger up = 1, down = -1

    function start() {
        place(panelWidth);
        pulled = false;
        showing = true;
        open();
    }

    // before every opening: nothing is left of the last time
    function reset() {
        slide.stop();
        leaving = false;
        tracking = false;
        axis = 0;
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

    // a tap counts, but not at the end of a swipe
    function still() {
        return axis == 0 && !leaving;
    }

    // The finger started at the edge of the page below and is now at x.
    function drag(x) {
        if (!pulled) {
            pulled = true;
            place(panelWidth);
            showing = true;
            open();
        }
        place(x - (ui.du(120) - panelWidth));
    }

    // If the phone takes the touch away when the panel appears, the panel opens on its own.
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
            tracking = true;
            axis = 0;
        } else if (tracking && type == TouchType.Move) {
            if (axis == 0 && Math.abs(dx) > ui.du(3) && Math.abs(dx) > Math.abs(dy)) {
                axis = 1;
            } else if (axis == 0 && Math.abs(dy) > ui.du(6)) {
                axis = 2;
                turned(dy < 0 ? 1 : -1);
            }
            if (axis == 1) {
                place(dx);
            }
        } else if (axis == 1) {
            slideTo(offset > ui.du(12) ? panelWidth : 0);
        }
    }

    function hide() {
        leaving = false;
        pulled = false;
        close();
    }

    onCreationCompleted: {
        panel.add(body);
        Application.thumbnail.connect(hide);   // it would lie above the PIN lock
    }

    onOpened: {
        area.requestFocus();   // keyboard swipes
        if (!pulled && !leaving) {
            slideTo(0);
        }
    }

    onClosed: showing = false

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
                    if (dialog.still()) {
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
        }
    }
}
