import bb.cascades 1.3
import "logic.js" as Logic

// The one control for dates in the whole app (day, week or month): the green text opens the
// black date panel, the arrows go one step back or forward and sit on the side of the thumb.
// For left-handed people the whole row is mirrored: arrows at the left edge, date at the right edge.
Container {
    id: stepper
    property int current: 0      // day key shown first in the date panel
    property variant panel: null // made when it is needed for the first time, so the app starts fast
    property bool future: false
    property alias backAllowed: back.enabled
    signal moved(int step)       // -1 = earlier, 1 = later
    signal picked(int day)
    signal closed()              // date panel gone or arrow used, the page can take the focus again

    function show(title, info, nextAllowed, day) {
        titleLabel.text = title;
        infoLabel.text = info;
        next.enabled = nextAllowed;
        current = day;
    }

    // An arrow that was used for the last time is switched off and takes the focus with it.
    function arrow(by) {
        moved(by);
        closed();
    }

    function choose() {
        makePanel();
        panel.show(current);
    }

    function makePanel() {
        if (!panel) {
            panel = panelDefinition.createObject(stepper);
            panel.future = future;
        }
    }

    // The finger comes from the right edge of the page, see SwipeArea.qml.
    function pull(x) {
        makePanel();
        panel.pull(x, current);
    }

    function release(cancelled) {
        if (panel) {
            panel.release(cancelled);
        }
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
            TextLabel {
                id: titleLabel
                horizontalAlignment: device.leftHanded ? HorizontalAlignment.Right : HorizontalAlignment.Left
                bottomMargin: 0
                textStyle.fontSize: FontSize.Large
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create(Logic.color("ok", device.dark))
            }
            TextLabel {
                id: infoLabel
                horizontalAlignment: device.leftHanded ? HorizontalAlignment.Right : HorizontalAlignment.Left
                topMargin: 0
                visible: text != ""
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
        gestureHandlers: TapHandler { onTapped: stepper.choose() }
    }
    Container {
        verticalAlignment: VerticalAlignment.Center
        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
        Button {
            id: back
            text: device.rtl ? ">" : "<"
            preferredWidth: ui.du(Logic.tile(12))
            onClicked: stepper.arrow(-1)
        }
        Button {
            id: next
            text: device.rtl ? "<" : ">"
            preferredWidth: ui.du(Logic.tile(12))
            onClicked: stepper.arrow(1)
        }
    }

    attachedObjects: [
        ComponentDefinition {
            id: panelDefinition
            DatePanel {
                onPicked: stepper.picked(day)
                onClosed: stepper.closed()
            }
        }
    ]
}
