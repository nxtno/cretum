// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3

// Content that reports swipes to the left or right, on the screen and on the touch keyboard.
// swiped(1) = finger to the left (next), swiped(-1) = finger to the right (previous).
// With scroller: a finger up or down on the keyboard moves that ScrollView. The ScrollView has to be inside of this
// area with scrollRole None. Around it, it would take the swipes of the keyboard for itself (tools/test_swipes.js).
// With edge: true a finger that starts at the right edge of the screen pulls in the date panel instead.
Container {
    id: area
    property real startX: 0
    property real startY: 0
    property real wayX: 0
    property real wayY: 0
    property bool tracking: false
    property bool edge: false
    property ScrollView scroller
    property bool scrolling: false
    property real keyY: 0
    property real topY: 0
    property int edgePull: 0      // 1 = started at the edge, 2 = is pulling
    signal swiped(int step)
    signal pulled(real x)
    signal released(bool cancelled)

    function followScreen(type, x, y) {
        if (type == TouchType.Down) {
            edgePull = edge && x > ui.du(120 - 6) ? 1 : 0;
        }
        if (edgePull == 0) {
            follow(type, x, y, 18);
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

    function followKeys(type, x, y) {
        if (type == TouchType.Down) {
            scrolling = false;
            keyY = y;
            topY = scroller ? scroller.viewableArea.y : 0;
        } else if (type == TouchType.Move && scroller && tracking) {
            if (!scrolling && Math.abs(y - keyY) > ui.du(3) && Math.abs(y - keyY) > Math.abs(x - startX)) {
                scrolling = true;
            }
            if (scrolling) {
                scroller.scrollToPoint(0, Math.max(0, topY + 2 * (keyY - y)), ScrollAnimation.None);   // the keyboard is low
            }
        }
        follow(type, x, y, 10);
    }

    // Keyboard touches only reach the focused control and its parents.
    function takeFocus() {
        requestFocus();
    }

    // A long press opened something, the rest of this touch is no swipe any more.
    function stop() {
        tracking = false;
        edgePull = 0;
    }

    // Decides while the finger moves, because a scrolling page takes the touch away before it ends.
    // If that happens, the way of the finger so far decides, a cancel has no useful position.
    function follow(type, x, y, limit) {
        if (type == TouchType.Down) {
            startX = x;
            startY = y;
            wayX = 0;
            wayY = 0;
            tracking = true;
            return;
        }
        if (!tracking) {
            return;
        }
        if (type == TouchType.Move || type == TouchType.Up) {
            wayX = x - startX;
            wayY = y - startY;
        }
        if (type != TouchType.Move) {
            tracking = false;
            limit = limit / 2;
        }
        if (Math.abs(wayX) > ui.du(limit) && Math.abs(wayX) > 1.5 * Math.abs(wayY)) {
            tracking = false;
            swiped(wayX < 0 ? 1 : -1);
        }
    }

    horizontalAlignment: HorizontalAlignment.Fill
    minHeight: ui.du(95)    // short pages take swipes on their empty part as well
    focusPolicy: FocusPolicy.KeyAndTouch
    focusAutoShow: FocusAutoShow.None

    onTouch: followScreen(event.touchType, event.windowX, event.windowY)
    eventHandlers: [
        TouchKeyboardHandler {
            onTouch: area.followKeys(event.touchType, event.screenX, event.screenY)
        }
    ]
}
