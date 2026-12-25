// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// "Monatsabschluss" in the black panel: the month to close at the top, below it the closed ones.
// Finger up or down = older or newer months.
SidePanel {
    id: dialog
    property variant months: []       // rows from Logic.sunday()
    property int toClose: 0           // 0 = nothing to close
    property alias closeText: closeLabel.text
    property int first: 0             // the row at the top
    property int choice: 0            // reported when the panel is gone, so nothing jerks
    signal picked(int month)

    function prepare() {
        reset();
        choice = 0;
        first = 0;
        fill();
    }

    function show() {
        prepare();
        start();
    }

    function pull(x) {
        if (!pulled) {
            prepare();
        }
        drag(x);
    }

    function fill() {
        var list = months, i, n;
        for (i = 0; i < rows.count(); i++) {
            n = first + i;
            rows.at(i).show(n < list.length ? list[n] : null);
        }
        empty.visible = list.length == 0;
        range.visible = list.length > rows.count();
        range.text = (first + 1) + "–" + Math.min(first + rows.count(), list.length) + " / " + list.length;
    }

    function turn(step) {
        var n = first + step * rows.count();
        if (n >= 0 && n < months.length) {
            first = n;
            fill();
        }
    }

    function pick(month) {
        if (still() && month) {
            choice = month;
            leave();
        }
    }

    panelWidth: ui.du(62)
    onTurned: turn(step)
    onClosed: {
        if (leaving && choice) {
            picked(choice);
        }
    }

    body: Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Center

        TextLabel {
            text: Logic.text("Monatsabschluss", device.lang)
            horizontalAlignment: HorizontalAlignment.Fill
            textStyle.textAlign: TextAlign.Center
            textStyle.fontSize: FontSize.Large
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create("#FFFFFF")
        }
        Container {
            id: closeBox
            visible: dialog.toClose != 0
            horizontalAlignment: HorizontalAlignment.Fill
            topMargin: ui.du(2)
            preferredHeight: ui.du(12)
            background: Color.create(Logic.color("green", device.dark))
            layout: DockLayout {}
            Label {
                id: closeLabel
                horizontalAlignment: HorizontalAlignment.Center
                verticalAlignment: VerticalAlignment.Center
                textStyle.fontSize: FontSize.Medium
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create("#FFFFFF")
            }
            gestureHandlers: TapHandler { onTapped: dialog.pick(dialog.toClose) }
        }
        TextLabel {
            id: empty
            topMargin: ui.du(2)
            multiline: true
            text: Logic.text("Noch kein Monat abgeschlossen.", device.lang)
            horizontalAlignment: HorizontalAlignment.Fill
            textStyle.textAlign: TextAlign.Center
            textStyle.fontSize: FontSize.Medium
            textStyle.color: Color.create(Logic.color("onPanel", device.dark))
        }
        Container {
            id: rows
            horizontalAlignment: HorizontalAlignment.Fill
            topMargin: ui.du(1)
            MonthBox { onTapped: dialog.pick(key) }
            MonthBox { onTapped: dialog.pick(key) }
            MonthBox { onTapped: dialog.pick(key) }
            MonthBox { onTapped: dialog.pick(key) }
            MonthBox { onTapped: dialog.pick(key) }
            MonthBox { onTapped: dialog.pick(key) }
        }
        TextLabel {
            id: range
            topMargin: ui.du(1.5)
            horizontalAlignment: HorizontalAlignment.Fill
            textStyle.textAlign: TextAlign.Center
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("onPanel", device.dark))
        }
    }
}
