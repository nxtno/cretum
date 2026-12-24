import bb.cascades 1.3
import "logic.js" as Logic

// The tile BlackBerry 10 shows while the app is minimized (active frame):
// what is free today on a coloured band, the rest of the month below.
SceneCover {
    id: cover

    function refresh() {
        var o = Logic.overview();
        band.background = Color.create(o.dayBad ? Logic.COLORS.bad : Logic.COLORS.button);
        free.text = o.hasPlan ? o.dayFree : "–";
        day.text = Logic.dshort(Logic.todayKey());
        week.value = o.hasPlan ? o.weekFree : "–";
        rest.value = o.hasPlan ? o.monthRest : "–";
        dot.textStyle.color = Color.create(Logic.ringColor(Logic.ampelClass(o.ampel)));
        month.text = o.month.split(" ")[0] + ": " + o.ampel;
        statusRow.visible = o.hasPlan;
        open.text = o.hint.length ? o.hint[0].title : "";
    }

    content: Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        background: Color.create("#FAFAFA")

        // point sizes: the frame ignores the font size chosen on the phone
        Container {
            id: band
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(2)
            rightPadding: ui.du(2)
            topPadding: ui.du(1.5)
            bottomPadding: ui.du(1.5)

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                bottomMargin: 0
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                Label {
                    text: "Heute frei"
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    textStyle.fontSize: FontSize.PointValue
                    textStyle.fontSizeValue: 5
                    textStyle.fontWeight: FontWeight.W500
                    textStyle.color: Color.create("#FFFFFF")
                }
                Label {
                    id: day
                    textStyle.fontSize: FontSize.PointValue
                    textStyle.fontSizeValue: 5
                    textStyle.fontWeight: FontWeight.W500
                    textStyle.color: Color.create("#FFFFFF")
                }
            }
            Label {
                id: free
                topMargin: 0
                textStyle.fontSize: FontSize.PointValue
                textStyle.fontSizeValue: 8
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create("#FFFFFF")
            }
        }
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            leftPadding: ui.du(2)
            rightPadding: ui.du(2)
            topPadding: ui.du(1.5)

            CoverRow { id: week; title: "Woche noch" }
            CoverRow { id: rest; title: "Alltag-Rest" }
            Container {
                id: statusRow
                topMargin: ui.du(1)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                Label {
                    id: dot
                    text: "•"
                    verticalAlignment: VerticalAlignment.Center
                    rightMargin: ui.du(1)
                    textStyle.fontSize: FontSize.PointValue
                    textStyle.fontSizeValue: 8
                    textStyle.fontWeight: FontWeight.W900
                }
                Label {
                    id: month
                    verticalAlignment: VerticalAlignment.Center
                    textStyle.fontSize: FontSize.PointValue
                    textStyle.fontSizeValue: 5
                    textStyle.color: Color.create(Logic.COLORS[""])
                }
            }
            Label {
                id: open
                visible: text != ""
                textStyle.fontSize: FontSize.PointValue
                textStyle.fontSizeValue: 4.5
                textStyle.fontWeight: FontWeight.W500
                textStyle.color: Color.create(Logic.COLORS.warn)
            }
        }
    }
}
