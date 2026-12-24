import bb.cascades 1.3

// Content that reports swipes to the left or right, on the screen and on the touch keyboard.
// swiped(1) = finger to the left (next), swiped(-1) = finger to the right (previous).
// With edge: true a finger that starts at the right edge of the screen pulls in the date panel instead.
Container {
    id: area
    property real startX: 0
    property real startY: 0
    property bool tracking: false
    property bool edge: false
    property int edgePull: 0      // 1 = started at the edge, 2 = is pulling
    signal swiped(int step)
    signal pulled(real x)
    signal released(bool cancelled)

    function followScreen(type, x, y) {
        if (type == TouchType.Down) {
            edgePull = edge && x > ui.du(120 - 6) ? 1 : 0;
        }
        if (edgePull == 0) {
            follow(type, x, y);
        } else if (type == TouchType.Move) {
            if (edgePull == 2 || x < ui.du(120 - 8)) {
                edgePull = 2;
                pulled(x);
            }
        } else if (type != TouchType.Down) {
            if (edgePull == 2) {
                released(type == TouchType.Cancel);
            }
            edgePull = 0;
        }
    }

    // Keyboard touches only reach the focused control and its parents.
    function takeFocus() {
        requestFocus();
    }

    // Decides while the finger moves, because a scrolling page cancels the touch before it ends.
    function follow(type, x, y) {
        var dx = x - startX;
        if (type == TouchType.Down) {
            startX = x;
            startY = y;
            tracking = true;
        } else if (tracking && Math.abs(dx) > ui.du(18) && Math.abs(dx) > 2 * Math.abs(y - startY)) {
            tracking = false;
            swiped(dx < 0 ? 1 : -1);
        } else if (type != TouchType.Move) {
            tracking = false;
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(95)    // short pages take swipes on their empty part as well
    focusPolicy: FocusPolicy.KeyAndTouch
    focusAutoShow: FocusAutoShow.None

    onTouch: followScreen(event.touchType, event.windowX, event.windowY)
    eventHandlers: [
        TouchKeyboardHandler {
            onTouch: area.follow(event.touchType, event.screenX, event.screenY)
        }
    ]
}
