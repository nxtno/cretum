import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool ready: false   // the control also reports changes while it is being built
    property alias handIndex: hand.selectedIndex
    signal swiped(int step)
    signal choosePin()
    signal removePin()

    function refresh() {
        var on = Logic.hasPin();
        pinText.text = on ? "Aktiv. Die App fragt beim Öffnen danach, auch nach dem Minimieren." : "Keine PIN festgelegt.";
        pinButton.text = on ? "PIN ändern" : "PIN festlegen";
        pinOff.visible = on;
    }

    function focusContent() {
        area.takeFocus();
    }

    onCreationCompleted: {
        hand.selectedIndex = device.leftHanded ? 0 : 1;
        ready = true;
    }

    titleBar: TitleBar { title: "Einstellungen" }

    SwipeArea {
        id: area
        onSwiped: page.swiped(step)
        bottomPadding: ui.du(3)

        SectionTitle { title: "Bedienung mit einer Hand"; topPadding: ui.du(3); leftPadding: ui.du(3); rightPadding: ui.du(3) }
        SegmentedControl {
            id: hand
            horizontalAlignment: HorizontalAlignment.Fill
            onSelectedIndexChanged: {
                if (page.ready) {
                    device.leftHanded = selectedIndex == 0;
                }
            }
            Option { text: "Linkshänder" }
            Option { text: "Rechtshänder" }
        }
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topMargin: ui.du(2)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            Label {
                multiline: true
                textStyle.fontSize: FontSize.Medium
                text: device.leftHanded ? "Pfeile und Pockets liegen links, nah am linken Daumen." : "Pfeile und Pockets liegen rechts, nah am rechten Daumen."
            }
            SectionTitle { title: "Wischen" }
            Label {
                multiline: true
                textStyle.fontSize: FontSize.Medium
                text: "Wische auf dem Display oder auf der Tastatur nach links oder rechts, um zur nächsten Seite oder Gruppe zu wechseln."
            }
            SectionTitle { title: "PIN-Sperre" }
            Label {
                id: pinText
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            FlatButton {
                id: pinButton
                topMargin: ui.du(2)
                onClicked: page.choosePin()
            }
            FlatButton {
                id: pinOff
                topMargin: ui.du(2)
                text: "PIN entfernen"
                danger: true
                onClicked: page.removePin()
            }
        }
    }
}
