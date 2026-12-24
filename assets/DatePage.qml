import bb.cascades 1.3
import "logic.js" as Logic

// "Go to date" with the native date wheel. Days in the future cannot be chosen.
Page {
    id: page
    signal cancelled()
    signal picked(int day)

    function start(day) {
        wheel.expanded = true;
        wheel.maximum = new Date();
        wheel.value = Logic.kdate(day);
    }

    function finish(date) {
        picked(Math.min(Logic.dkey(date), Logic.todayKey()));
    }

    titleBar: TitleBar {
        title: "Gehe zu Datum"
        dismissAction: ActionItem {
            title: "Abbrechen"
            onTriggered: page.cancelled()
        }
        acceptAction: ActionItem {
            title: "Fertig"
            onTriggered: page.finish(wheel.value)
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(2)

        DateTimePicker {
            id: wheel
            title: "Datum"
            mode: DateTimePickerMode.Date
            expanded: true
            horizontalAlignment: HorizontalAlignment.Fill
        }
        FlatButton {
            topMargin: ui.du(3)
            text: "Heute"
            onClicked: page.finish(new Date())
        }
    }
}
