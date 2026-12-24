import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page
    property int toClose: 0
    signal startRoutine()
    signal openMonth(int month)

    function refresh() {
        var s = Logic.sunday();
        weekLabel.text = s.week;
        statusLabel.text = s.status;
        statusLabel.textStyle.color = Color.create(s.color);
        detailLabel.text = s.detail;
        serieLabel.text = s.serie;
        vorsatzLabel.text = s.vorsatz;
        backupLabel.text = s.backup;
        startButton.text = s.done ? "Noch einmal durchgehen" : "Routine starten";
        for (var i = 0; i < 12; i++) {
            strip.at(i).background = Color.create(s.strip[i] ? "#5E9A12" : "#E2E2DA");
        }
        toClose = s.toClose;
        closeButton.text = s.toCloseText;
        months.fill(s.months);
        noMonths.visible = s.months.length == 0;
    }

    titleBar: TitleBar { title: "Sonntag" }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            bottomPadding: ui.du(3)

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                topPadding: ui.du(2)
                bottomPadding: ui.du(2)

                Label { id: weekLabel; textStyle.color: Color.create("#6B6B6B"); bottomMargin: 0 }
                Label { id: statusLabel; topMargin: 0; bottomMargin: 0; textStyle.base: SystemDefaults.TextStyles.BigText }
                Label { id: detailLabel; topMargin: 0; textStyle.color: Color.create("#6B6B6B") }
                Label { id: serieLabel; textStyle.fontWeight: FontWeight.Bold }
                Container {
                    id: strip
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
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
                Label {
                    text: "Letzte 12 Wochen, grün = erledigt"
                    textStyle.base: SystemDefaults.TextStyles.SmallText
                    textStyle.color: Color.create("#6B6B6B")
                }
                Label { id: vorsatzLabel; visible: text != ""; multiline: true }
                Button {
                    id: startButton
                    horizontalAlignment: HorizontalAlignment.Fill
                    color: Color.create("#5E9A12")
                    onClicked: page.startRoutine()
                }
                Label {
                    id: backupLabel
                    multiline: true
                    textStyle.base: SystemDefaults.TextStyles.SmallText
                    textStyle.color: Color.create("#6B6B6B")
                }
            }
            Header { title: "Monatsabschluss" }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                topPadding: ui.du(1)
                Button {
                    id: closeButton
                    visible: page.toClose !== 0
                    horizontalAlignment: HorizontalAlignment.Fill
                    onClicked: page.openMonth(page.toClose)
                }
                Label {
                    id: noMonths
                    multiline: true
                    text: "Noch kein Monat abgeschlossen."
                    textStyle.color: Color.create("#6B6B6B")
                }
                RowList {
                    id: months
                    onTapped: page.openMonth(key)
                }
            }
        }
    }
}
