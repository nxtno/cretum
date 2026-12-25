// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// All categories inside BookPage.qml, split over three segments. Swipes go around through the segments, but
// only here: on the screen in this area, on the keyboard while no text field is in use.
SwipeArea {
    id: picker
    property string category
    property alias group: segments.selectedIndex
    property alias tiles: grid
    property alias space: grid.space
    property bool all: false        // with the hidden ones
    signal picked(string value)

    function start(name) {
        category = name;
        group = name ? Logic.groupOf(name) : 0;
        fill();
    }

    // the same segment again without a choice
    function clear() {
        category = "";
        fill();
    }

    function moveGroup(step) {
        group = (group + step + Logic.GROUPS.length) % Logic.GROUPS.length;
    }

    function fill() {
        grid.showHidden = all;
        grid.fill(all ? Logic.allNames(group) : Logic.groupNames(group), category);
    }

    minHeight: 0
    onSwiped: moveGroup(step)

    SegmentedControl {
        id: segments
        focusPolicy: FocusPolicy.None     // keyboard swipes stay with the page
        horizontalAlignment: HorizontalAlignment.Fill
        onSelectedIndexChanged: {
            picker.fill();
            picker.takeFocus();   // the tiles were replaced
        }
        Option { text: Logic.text(Logic.GROUPS[0], device.lang) }
        Option { text: Logic.text(Logic.GROUPS[1], device.lang) }
        Option { text: Logic.text(Logic.GROUPS[2], device.lang) }
    }
    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        topMargin: ui.du(1.5)
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        minHeight: ui.du(grid.space)    // the part below stays in its place in every segment
        TileGrid {
            id: grid
            compact: true
            columns: 4
            space: 47
            onPicked: {
                picker.category = value;
                picker.picked(value);
            }
        }
    }
}
