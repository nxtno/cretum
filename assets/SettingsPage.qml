import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool ready: false   // the control also reports changes while it is being built
    property alias handIndex: hand.selectedIndex
    property alias afterIndex: after.selectedIndex
    property alias asleepOn: asleep.checked
    property alias tileOn: tile.checked
    signal swiped(int step)
    signal choosePin()
    signal removePin()
    signal changed()

    function keep(name, value) {
        if (ready) {
            device.setOption(name, value);
            changed();
        }
    }

    function refresh() {
        var on = Logic.hasPin();
        pinText.visible = !on;
        lockOptions.visible = on;
        pinButton.text = on ? "PIN ändern" : "PIN festlegen";
        pinOff.visible = on;
    }

    function focusContent() {
        area.takeFocus();
    }

    onCreationCompleted: {
        after.selectedIndex = device.option("lockAfter", 0);
        asleep.checked = device.option("lockAsleep", 1) == 1;
        tile.checked = device.option("tileAmounts", 0) == 1;
        hand.selectedIndex = device.leftHanded ? 0 : 1;
        ready = true;
    }

    titleBar: TitleBar { title: "Einstellungen" }

    SwipeArea {
        id: area
        onSwiped: page.swiped(step)
        bottomPadding: ui.du(3)

        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topPadding: ui.du(3)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            SectionTitle { title: "Displaysperre"; topPadding: 0 }
            Label {
                id: pinText
                multiline: true
                text: "Mit einer PIN sind deine Zahlen gesperrt, sobald du die App verlässt."
                textStyle.fontSize: FontSize.Medium
            }
        }
        Container {
            id: lockOptions
            horizontalAlignment: HorizontalAlignment.Fill
            bottomMargin: ui.du(3)
            SegmentedControl {
                id: after
                horizontalAlignment: HorizontalAlignment.Fill
                onSelectedIndexChanged: page.keep("lockAfter", selectedIndex)
                Option { text: "Sofort" }
                Option { text: "1 Min." }
                Option { text: "5 Min." }
                Option { text: "Nur Start" }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                ToggleRow {
                    id: asleep
                    text: "Auch sperren, wenn das Display ausgeht"
                    onCheckedChanged: page.keep("lockAsleep", checked ? 1 : 0)
                }
                ToggleRow {
                    id: tile
                    text: "Beträge auf der minimierten Kachel zeigen"
                    onCheckedChanged: page.keep("tileAmounts", checked ? 1 : 0)
                }
            }
        }
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
            topMargin: ui.du(3)
            FlatButton {
                id: pinButton
                rightMargin: ui.du(1.5)
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                onClicked: page.choosePin()
            }
            FlatButton {
                id: pinOff
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                text: "PIN entfernen"
                danger: true
                onClicked: page.removePin()
            }
        }
        SectionTitle { title: "Bedienung mit einer Hand"; topPadding: ui.du(4); leftPadding: ui.du(3); rightPadding: ui.du(3) }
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
        }
    }
}
