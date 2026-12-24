import bb.cascades 1.3
import "logic.js" as Logic

// The one control for dates in the whole app (day, week or month): the green text opens the
// calendar wheel, the arrows go one step back or forward and sit on the side of the thumb.
// For left-handed people the whole row is mirrored: arrows at the left edge, date at the right edge.
Container {
    id: stepper
    property int current: 0      // day key shown first in the date page
    property alias dates: datePage
    signal moved(int step)       // -1 = earlier, 1 = later
    signal picked(int day)
    signal closed()              // the date page is gone, the page below can take the focus again

    function show(title, info, nextAllowed, day) {
        titleLabel.text = title;
        infoLabel.text = info;
        next.enabled = nextAllowed;
        current = day;
    }

    function choose() {
        datePage.start(current);
        dateSheet.open();
    }

    horizontalAlignment: HorizontalAlignment.Fill
    layout: StackLayout { orientation: device.leftHanded ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

    Container {   // as high as a thumb, not only as high as the text
        minHeight: ui.du(Logic.tile(10))
        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
        leftPadding: device.leftHanded ? ui.du(2) : 0
        layout: DockLayout {}
        Container {
            horizontalAlignment: device.leftHanded ? HorizontalAlignment.Right : HorizontalAlignment.Left
            verticalAlignment: VerticalAlignment.Center
            Label {
                id: titleLabel
                horizontalAlignment: device.leftHanded ? HorizontalAlignment.Right : HorizontalAlignment.Left
                bottomMargin: 0
                textStyle.fontSize: FontSize.Large
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create(Logic.COLORS.ok)
            }
            Label {
                id: infoLabel
                horizontalAlignment: device.leftHanded ? HorizontalAlignment.Right : HorizontalAlignment.Left
                topMargin: 0
                visible: text != ""
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.COLORS.muted)
            }
        }
        gestureHandlers: TapHandler { onTapped: stepper.choose() }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
        Button {
            text: "<"
            preferredWidth: ui.du(Logic.tile(12))
            onClicked: stepper.moved(-1)
        }
        Button {
            id: next
            text: ">"
            preferredWidth: ui.du(Logic.tile(12))
            onClicked: stepper.moved(1)
        }
    }

    attachedObjects: [
        Sheet {
            id: dateSheet
            peekEnabled: false
            onClosed: stepper.closed()
            content: DatePage {
                id: datePage
                onCancelled: dateSheet.close()
                onPicked: {
                    dateSheet.close();
                    stepper.picked(day);
                }
            }
        }
    ]
}
