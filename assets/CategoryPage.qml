import bb.cascades 1.3
import "logic.js" as Logic

// All categories, split over three segments so that each part fits on the screen without scrolling.
Page {
    id: page
    property string category
    property alias group: segments.selectedIndex
    signal cancelled()
    signal picked(string value)

    function start(name) {
        category = name;
        group = name ? Logic.groupOf(name) : 0;
        fill();
    }

    function fill() {
        grid.fill(Logic.groupNames(group), category);
    }

    titleBar: TitleBar {
        title: "Kategorie wählen"
        dismissAction: ActionItem {
            title: "Zurück"
            onTriggered: page.cancelled()
        }
    }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topPadding: ui.du(2)
            bottomPadding: ui.du(2)

            SegmentedControl {
                id: segments
                horizontalAlignment: HorizontalAlignment.Fill
                onSelectedIndexChanged: page.fill()
                Option { text: Logic.GROUPS[0] }
                Option { text: Logic.GROUPS[1] }
                Option { text: Logic.GROUPS[2] }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(2)
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                TileGrid {
                    id: grid
                    compact: true
                    onPicked: page.picked(value)
                }
            }
        }
    }
}
