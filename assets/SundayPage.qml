// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property alias monthsPanel: panel
    signal menu()
    signal startRoutine()
    signal openMonth(int month)

    signal swiped(int step)
    property alias swipes: area

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var s = Logic.sunday();
        weekLabel.text = s.week;
        statusLabel.text = s.status;
        statusLabel.textStyle.color = Color.create(s.color);
        detailLabel.text = s.detail;
        serieLabel.text = s.serie;
        vorsatzLabel.text = s.vorsatz;
        showBackup();
        startButton.text = s.done ? Logic.text("Noch einmal durchgehen", device.lang) : Logic.text("Routine starten", device.lang);
        weeks.fill(s.weeks, 7);
        panel.toClose = s.toClose;
        panel.closeText = s.toCloseText;
        panel.months = s.months;
    }

    function showBackup() {
        backupLabel.text = Logic.lastBackup(storage.list("sdcard", "*.json"), storage.list("shared", "*.json"), true).line;
    }

    titleBar: TitleBar { title: Logic.text("Sonntag", device.lang) }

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
                onSwiped: page.swiped(step)
                edge: true
                onPulled: panel.pull(x)
                onReleased: panel.release(cancelled)
                scroller: scroll
                verticalAlignment: VerticalAlignment.Fill

                ScrollView {
                    id: scroll
                    scrollRole: ScrollRole.None     // keyboard swipes stay with the page
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    Container {
                        horizontalAlignment: HorizontalAlignment.Fill
                        bottomPadding: ui.du(3)

                        Container {
                            horizontalAlignment: HorizontalAlignment.Fill
                            leftPadding: ui.du(3)
                            rightPadding: ui.du(3)
                            topPadding: ui.du(2)
                            bottomPadding: ui.du(2)

                            TextLabel { id: weekLabel; textStyle.fontSize: FontSize.Medium; textStyle.color: Color.create(Logic.color("muted", device.dark)); bottomMargin: 0 }
                            TextLabel { id: statusLabel; topMargin: 0; bottomMargin: 0; textStyle.base: SystemDefaults.TextStyles.BigText }
                            TextLabel { id: detailLabel; textStyle.fontSize: FontSize.Medium; topMargin: 0; textStyle.color: Color.create(Logic.color("muted", device.dark)) }
                            TextLabel { id: serieLabel; topMargin: ui.du(3); textStyle.fontSize: FontSize.Medium; textStyle.fontWeight: FontWeight.W500 }
                            ColumnChart {
                                id: weeks
                                space: 13
                            }
                            TextLabel {
                                text: Logic.text("Strich = Wochenbudget, ✓ = Routine erledigt", device.lang)
                                textStyle.fontSize: FontSize.Small
                                textStyle.color: Color.create(Logic.color("muted", device.dark))
                            }
                            TextLabel { id: vorsatzLabel; textStyle.fontSize: FontSize.Medium; visible: text != ""; multiline: true }
                            FlatButton {
                                id: startButton
                                topMargin: ui.du(3)
                                primary: true
                                onClicked: page.startRoutine()
                            }
                            TextLabel {
                                id: backupLabel
                                topMargin: ui.du(2)
                                multiline: true
                                textStyle.fontSize: FontSize.Small
                                textStyle.color: Color.create(Logic.color("muted", device.dark))
                            }
                        }
                    }
                }
            }
        }
        BottomBar {
            corner: "month"
            onMenu: page.menu()
            onCornerTapped: panel.show()
        }
    }
    attachedObjects: MonthsPanel {
        id: panel
        onPicked: page.openMonth(month)
        onClosed: page.focusContent()
    }
}
