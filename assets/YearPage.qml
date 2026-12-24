import bb.cascades 1.3
import "logic.js" as Logic

// One year in three segments: months, Pockets, largest categories. Each one fits without scrolling.
Page {
    id: page
    property int year: 0
    property int shownYear: 0    // year of the month chosen in the chart
    property alias segment: segments.selectedIndex
    property alias chart: months
    signal swiped(int step)

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var now = Logic.thisYear(), y;
        if (!year) {
            year = now;
        }
        y = Logic.yearPage(year);
        stepper.show(String(year), y.info, year < now, year < now ? year * 10000 + 1231 : Logic.todayKey());
        months.fill(y.months, shownYear == year ? months.chosen : y.month);
        shownYear = year;
        tooMuch.visible = y.tooMuch;
        facts.fill(y.facts);
        pockets.fill(y.pockets);
        categories.fill(y.categories);
        noCategories.visible = y.categories.length == 0;
    }

    function show(y) {
        year = y;
        refresh();
    }

    titleBar: TitleBar { title: "Jahresrückblick" }

    SwipeArea {
        id: area
        verticalAlignment: VerticalAlignment.Fill
        onSwiped: page.swiped(step)
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)

        DateStepper {
            id: stepper
            onClosed: page.focusContent()
            onMoved: page.show(page.year + step)
            onPicked: page.show(Math.floor(day / 10000))
        }
        SegmentedControl {
            id: segments
            horizontalAlignment: HorizontalAlignment.Fill
            Option { text: "Monate" }
            Option { text: "Pockets" }
            Option { text: "Kategorien" }
        }
        Container {
            visible: segments.selectedIndex == 0
            topMargin: ui.du(2)
            horizontalAlignment: HorizontalAlignment.Fill
            ColumnChart { id: months }
            Container {
                topMargin: ui.du(1)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                LegendItem { text: "ausgegeben"; color: Logic.color("green", device.dark) }
                LegendItem { text: "gespart"; color: Logic.color("saved", device.dark) }
                LegendItem { text: "eingenommen"; color: Logic.color("", device.dark); line: true }
                LegendItem { id: tooMuch; text: "zu viel ausgegeben"; color: Logic.color("ringBad", device.dark) }
            }
            RowList { id: facts }
        }
        Container {
            visible: segments.selectedIndex == 1
            topMargin: ui.du(2)
            horizontalAlignment: HorizontalAlignment.Fill
            BarList { id: pockets }
        }
        Container {
            visible: segments.selectedIndex == 2
            topMargin: ui.du(2)
            horizontalAlignment: HorizontalAlignment.Fill
            BarList { id: categories }
            Label {
                id: noCategories
                text: "Keine Ausgaben in diesem Jahr."
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
