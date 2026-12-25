// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// "Go to date" in the black panel. Finger up or down = other month.
SidePanel {
    id: dialog
    property int month: 0
    property int chosen: 0
    property bool future: false       // days after today can be picked too
    signal picked(int day)

    function prepare(day) {
        reset();
        chosen = day;
        month = Logic.ymOf(day);
        fill();
    }

    function show(day) {
        prepare(day);
        start();
    }

    function pull(x, day) {
        if (!pulled) {
            prepare(day);
        }
        drag(x);
    }

    function fill() {
        var m = Logic.monthGrid(month, future), i, j, week, cell, d;
        monthLabel.text = m.title;
        later.active = m.later;
        for (i = 0; i < 6; i++) {
            week = weeks.at(i);
            for (j = 0; j < 7; j++) {
                cell = week.at(j);
                d = m.days[i * 7 + j];
                cell.key = d.key;
                cell.text = d.text;
                cell.open = d.open;
                cell.today = d.today;
                cell.chosen = d.key > 0 && d.key == chosen;
            }
        }
    }

    function turn(step) {
        var m = Logic.addMonths(month, step);
        if (future || m <= Logic.thisMonth()) {
            month = m;
            fill();
        }
    }

    function pick(day) {
        if (still()) {
            picked(day);
            leave();
        }
    }

    onTurned: turn(step)

    body: Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Center

        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            PanelLabel {
                text: device.rtl ? ">" : "<"
                preferredWidth: ui.du(10)
                onTapped: dialog.turn(-1)
            }
            TextLabel {
                id: monthLabel
                verticalAlignment: VerticalAlignment.Center
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                textStyle.textAlign: TextAlign.Center
                textStyle.fontSize: FontSize.Large
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create("#FFFFFF")
            }
            PanelLabel {
                id: later
                text: device.rtl ? "<" : ">"
                preferredWidth: ui.du(10)
                onTapped: dialog.turn(1)
            }
        }
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            PanelName { text: Logic.text("Mo", device.lang) }
            PanelName { text: Logic.text("Di", device.lang) }
            PanelName { text: Logic.text("Mi", device.lang) }
            PanelName { text: Logic.text("Do", device.lang) }
            PanelName { text: Logic.text("Fr", device.lang) }
            PanelName { text: Logic.text("Sa", device.lang) }
            PanelName { text: Logic.text("So", device.lang) }
        }
        Container {
            id: weeks
            horizontalAlignment: HorizontalAlignment.Fill
            PanelWeek { onTapped: dialog.pick(key) }
            PanelWeek { onTapped: dialog.pick(key) }
            PanelWeek { onTapped: dialog.pick(key) }
            PanelWeek { onTapped: dialog.pick(key) }
            PanelWeek { onTapped: dialog.pick(key) }
            PanelWeek { onTapped: dialog.pick(key) }
        }
        PanelLabel {
            topMargin: ui.du(2)
            horizontalAlignment: HorizontalAlignment.Fill
            text: Logic.text("Heute", device.lang)
            onTapped: dialog.pick(Logic.todayKey())
        }
    }
}
