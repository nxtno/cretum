// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One year in four segments: months, Pockets, largest categories, joy. Each one fits without scrolling.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property int year: 0
    property int shownYear: 0    // year of the month chosen in the chart
    property alias segment: segments.selectedIndex
    property int segmentCount: 4    // see moveTab() in main.qml
    property alias chart: months
    signal swiped(int step)
    property alias swipes: area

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
        var j = Logic.yearJoy(year);
        joyFacts.fill(j.facts);
        joy.fill(j.rows);
        joyTip.text = j.tip;
        noJoy.visible = j.rows.length == 0;
    }

    function show(y) {
        year = y;
        refresh();
    }

    titleBar: TitleBar { title: Logic.text("Jahresrückblick", device.lang) }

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
        SegmentBar {
            id: segments
            onSelectedIndexChanged: page.focusContent()
            SegmentPart { bar: segments; index: 0; text: Logic.text("Monate", device.lang) }
            SegmentPart { bar: segments; index: 1; text: Logic.text("Pockets", device.lang) }
            SegmentPart { bar: segments; index: 2; text: Logic.text("Kategorien", device.lang) }
            SegmentPart { bar: segments; index: 3; text: Logic.text("Freude", device.lang) }
        }
        Container {
            visible: segments.selectedIndex == 0
            topMargin: ui.du(2)
            horizontalAlignment: HorizontalAlignment.Fill
            ColumnChart { id: months }
            Container {
                topMargin: ui.du(1)
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                LegendItem { text: Logic.text("ausgegeben", device.lang); color: Logic.color("green", device.dark) }
                LegendItem { text: Logic.text("gespart", device.lang); color: Logic.color("saved", device.dark) }
                LegendItem { text: Logic.text("eingenommen", device.lang); color: Logic.color("", device.dark); line: true }
                LegendItem { id: tooMuch; text: Logic.text("zu viel ausgegeben", device.lang); color: Logic.color("ringBad", device.dark) }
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
            TextLabel {
                id: noCategories
                text: Logic.text("Keine Ausgaben in diesem Jahr.", device.lang)
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
        Container {
            visible: segments.selectedIndex == 3
            topMargin: ui.du(1)
            horizontalAlignment: HorizontalAlignment.Fill
            RowList { id: joyFacts }
            BarList {
                id: joy
                topMargin: ui.du(2)
                space: 44
            }
            TextLabel {
                visible: !noJoy.visible
                text: Logic.text("Balken = Freude von 0 bis 100, daneben das Geld", device.lang)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            TextLabel {
                id: joyTip
                visible: text != ""
                topMargin: ui.du(2)
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            TextLabel {
                id: noJoy
                multiline: true
                text: Logic.text("Noch nichts bewertet. Am Sonntag fragt dich die Routine bei deinen größten Ausgaben: War es das wert?", device.lang)
                textStyle.fontSize: FontSize.Medium
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
        }
    }
}
