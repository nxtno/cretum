import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property bool ready: false   // the control also reports changes while it is being built
    property alias handIndex: hand.selectedIndex
    property alias designIndex: design.selectedIndex
    property alias afterIndex: after.selectedIndex
    property alias asleepOn: asleep.checked
    property alias languagePanel: languages
    property alias remindText: remind.detail
    signal swiped(int step)
    property alias swipes: area
    signal menu()
    signal chooseLang(string lang)
    signal chooseDesign(bool dark)
    signal openTour()
    signal openBackup()
    signal openReminder()
    property bool refused: false   // BB10 did not take the time of the reminder
    property string refusal        // what it answered, see src/reminder.h
    signal choosePin()
    signal removePin()

    function keep(name, value) {
        if (ready) {
            device.setOption(name, value);
        }
    }

    function refresh() {
        var on = Logic.hasPin();
        pinText.visible = !on;
        lockOptions.visible = on;
        pinButton.text = on ? Logic.text("PIN ändern", device.lang) : Logic.text("PIN festlegen", device.lang);
        pinOff.visible = on;
        showBackup();
        showReminder();
    }

    function showReminder() {
        var on = device.option("remind", 1) == 1;
        remind.detail = on && refused ? Logic.text("BB10 hat die Uhrzeit nicht angenommen.", device.lang) + " (" + refusal + ")" : Logic.reminderLine(on, device.option("remindAt", 1080));
    }

    function showBackup() {
        backup.detail = Logic.lastBackup(storage.list("sdcard", "*.json"), storage.list("shared", "*.json"), true).line;
    }

    function focusContent() {
        area.takeFocus();
    }

    onCreationCompleted: {
        after.selectedIndex = device.option("lockAfter", 0);
        asleep.checked = device.option("lockAsleep", 1) == 1;
        hand.selectedIndex = device.leftHanded ? 0 : 1;
        design.selectedIndex = device.dark ? 1 : 0;
        ready = true;
    }

    titleBar: TitleBar { title: Logic.text("Einstellungen", device.lang) }

    actionBarVisibility: ChromeVisibility.Hidden    // see BottomBar.qml

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        layout: DockLayout {}
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Fill
            bottomPadding: ui.du(12)    // height of the bar
            layout: DockLayout {}       // keeps the content as high as the free space
            SwipeArea {
                id: area
                edge: true
                onSwiped: page.swiped(step)
                onPulled: languages.pull(x)
                onReleased: languages.release(cancelled)
                bottomPadding: ui.du(3)

                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    topPadding: ui.du(3)
                    leftPadding: ui.du(3)
                    rightPadding: ui.du(3)
                    SectionTitle { title: Logic.text("Displaysperre", device.lang); topPadding: 0 }
                    TextLabel {
                        id: pinText
                        multiline: true
                        text: Logic.text("Mit einer PIN sind deine Zahlen gesperrt, sobald du die App verlässt.", device.lang)
                        textStyle.fontSize: FontSize.Medium
                    }
                }
                Container {
                    id: lockOptions
                    horizontalAlignment: HorizontalAlignment.Fill
                    bottomMargin: ui.du(1.5)
                    SegmentedControl {
                        id: after
                        focusPolicy: FocusPolicy.None
                        horizontalAlignment: HorizontalAlignment.Fill
                        onSelectedIndexChanged: page.keep("lockAfter", selectedIndex)
                        Option { text: Logic.text("Sofort", device.lang) }
                        Option { text: Logic.text("1 Min.", device.lang) }
                        Option { text: Logic.text("5 Min.", device.lang) }
                        Option { text: Logic.text("Nur Start", device.lang) }
                    }
                    Container {
                        horizontalAlignment: HorizontalAlignment.Fill
                        leftPadding: ui.du(3)
                        rightPadding: ui.du(3)
                        ToggleRow {
                            id: asleep
                            text: Logic.text("Auch sperren, wenn das Display ausgeht", device.lang)
                            onCheckedChanged: page.keep("lockAsleep", checked ? 1 : 0)
                        }
                    }
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    topMargin: ui.du(1.5)
                    FlatButton {
                        id: pinButton
                        low: true
                        rightMargin: device.rtl ? 0 : ui.du(0.2)
                        leftMargin: device.rtl ? ui.du(0.2) : 0
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        onClicked: page.choosePin()
                    }
                    FlatButton {
                        id: pinOff
                        low: true
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        text: Logic.text("PIN entfernen", device.lang)
                        danger: true
                        onClicked: page.removePin()
                    }
                }
                SectionTitle { title: Logic.text("Bedienung mit einer Hand", device.lang); topPadding: ui.du(2); leftPadding: ui.du(3); rightPadding: ui.du(3) }
                SegmentedControl {
                    id: hand
                    focusPolicy: FocusPolicy.None
                    horizontalAlignment: HorizontalAlignment.Fill
                    onSelectedIndexChanged: {
                        if (page.ready) {
                            device.leftHanded = selectedIndex == 0;
                        }
                    }
                    Option { text: Logic.text("Linkshänder", device.lang) }
                    Option { text: Logic.text("Rechtshänder", device.lang) }
                }
                SectionTitle { title: Logic.text("Design", device.lang); topPadding: ui.du(2); leftPadding: ui.du(3); rightPadding: ui.du(3) }
                SegmentedControl {
                    id: design
                    focusPolicy: FocusPolicy.None
                    horizontalAlignment: HorizontalAlignment.Fill
                    onSelectedIndexChanged: {
                        if (page.ready) {
                            page.chooseDesign(selectedIndex == 1);
                        }
                    }
                    Option { text: Logic.text("Hell", device.lang) }
                    Option { text: Logic.text("Dunkel", device.lang) }
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    topMargin: ui.du(1)
                    leftPadding: ui.du(3)
                    rightPadding: ui.du(3)
                    ValueRow {
                        id: remind
                        key: 2
                        title: Logic.text("Sonntags-Erinnerung", device.lang)
                        value: device.rtl ? "<" : ">"
                        onTapped: page.openReminder()
                    }
                    ValueRow {
                        id: backup
                        key: 1
                        title: Logic.text("Sicherung", device.lang)
                        value: device.rtl ? "<" : ">"
                        onTapped: page.openBackup()
                    }
                }
            }
        }
        BottomBar {
            corner: "language"
            middle: "tour"
            middleText: Logic.text("Einführung", device.lang)
            onMiddleTapped: page.openTour()
            onMenu: page.menu()
            onCornerTapped: languages.show()
        }
    }
    attachedObjects: LanguagePanel {
        id: languages
        onPicked: page.chooseLang(lang)
        onClosed: page.focusContent()
    }
}
