import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property int toClose: 0
    signal startRoutine()
    signal openMonth(int month)

    signal swiped(int step)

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
        backupLabel.text = s.backup;
        startButton.text = s.done ? Logic.text("Noch einmal durchgehen", device.lang) : Logic.text("Routine starten", device.lang);
        for (var i = 0; i < 12; i++) {
            strip.at(i).background = Color.create(s.strip[i] ? Logic.color("green", device.dark) : Logic.color("track", device.dark));
        }
        toClose = s.toClose;
        closeButton.text = s.toCloseText;
        months.fill(s.months);
        noMonths.visible = s.months.length == 0;
    }

    titleBar: TitleBar { title: Logic.text("Sonntag", device.lang) }

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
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
                Container {
                    id: strip
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                    WeekDot {}
                }
                TextLabel {
                    text: Logic.text("Letzte 12 Wochen, grün = erledigt", device.lang)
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
            SectionTitle { title: Logic.text("Monatsabschluss", device.lang); leftPadding: ui.du(3); rightPadding: ui.du(3) }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                FlatButton {
                    id: closeButton
                    visible: page.toClose !== 0
                    onClicked: page.openMonth(page.toClose)
                }
                TextLabel {
                    id: noMonths
                    textStyle.fontSize: FontSize.Medium
                    multiline: true
                    text: Logic.text("Noch kein Monat abgeschlossen.", device.lang)
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList {
                    id: months
                    onTapped: page.openMonth(key)
                }
            }
        }
    }
}
