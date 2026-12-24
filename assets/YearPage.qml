import bb.cascades 1.3
import "logic.js" as Logic

// One year: sums, the twelve months, Pockets and the largest categories.
Page {
    id: page
    property int year: 0
    property int shownYear: 0    // year of the month chosen in the charts
    signal swiped(int step)

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var now = Logic.thisYear(), y, month;
        if (!year) {
            year = now;
        }
        y = Logic.yearPage(year);
        month = shownYear == year ? spending.chosen : y.month;
        stepper.show(String(year), y.info, year < now, year < now ? year * 10000 + 1231 : Logic.todayKey());
        facts.fill(y.facts);
        spending.fill(y.spending, month);
        saving.fill(y.saving, shownYear == year ? saving.chosen : y.month);
        shownYear = year;
        pockets.fill(y.pockets);
        categories.fill(y.categories);
        details.visible = y.any;
    }

    function show(y) {
        year = y;
        refresh();
    }

    titleBar: TitleBar { title: "Jahresrückblick" }

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(1)
            bottomPadding: ui.du(3)

            DateStepper {
                id: stepper
                onClosed: page.focusContent()
                onMoved: page.show(page.year + step)
                onPicked: page.show(Math.floor(day / 10000))
            }
            RowList { id: facts }
            Container {
                id: details
                horizontalAlignment: HorizontalAlignment.Fill
                SectionTitle { title: "Ausgaben je Monat" }
                ColumnChart { id: spending }
                Label {
                    multiline: true
                    text: "Strich = Einnahmen. Rot = mehr ausgegeben als eingenommen."
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
                SectionTitle { title: "Sparquote je Monat" }
                ColumnChart { id: saving }
                SectionTitle { title: "Pockets im Jahr" }
                RowList { id: pockets }
                SectionTitle { title: "Größte Kategorien" }
                RowList { id: categories }
            }
        }
    }
}
