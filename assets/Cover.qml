import bb.cascades 1.3
import "logic.js" as Logic

// The tile BlackBerry 10 shows while the app is minimized (active frame).
SceneCover {
    id: cover

    function refresh() {
        var o = Logic.overview();
        frame.background = Color.create(o.dayBad ? Logic.COLORS.bad : Logic.COLORS.button);
        free.text = o.dayFree;
        week.text = "Woche: " + o.weekFree;
        day.text = "Frei am " + Logic.dshort(Logic.todayKey());
        sunday.visible = o.hint.length > 0;
    }

    content: Container {
        id: frame
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        leftPadding: ui.du(2)
        rightPadding: ui.du(1)
        topPadding: ui.du(2)

        Label {
            id: day
            bottomMargin: 0
            textStyle.fontSize: FontSize.Large
            textStyle.color: Color.create("#FFFFFF")
        }
        Label {
            id: free
            topMargin: 0
            textStyle.fontSize: FontSize.XXLarge
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create("#FFFFFF")
        }
        Label {
            id: week
            topMargin: ui.du(2)
            textStyle.fontSize: FontSize.Large
            textStyle.color: Color.create("#FFFFFF")
        }
        Label {
            id: sunday
            text: "Sonntag offen"
            textStyle.fontSize: FontSize.Large
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create("#FFFFFF")
        }
    }
}
