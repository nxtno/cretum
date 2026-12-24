import bb.cascades 1.3
import "logic.js" as Logic

// The tile BlackBerry 10 shows while the app is minimized (active frame). Built like the calendar's:
// one large number above a green line, two amounts below, and one open task at the bottom.
SceneCover {
    id: cover

    property bool locked: false    // the PIN is missing
    property bool discreet: false  // no amounts, see the settings

    function refresh() {
        details.visible = !discreet;
        task.visible = !discreet;
        status.visible = !discreet;
        if (discreet) {
            free.text = locked ? "Gesperrt" : "Geschützt";
            free.textStyle.color = Color.create(Logic.COLORS.muted);
            caption.text = "Kakeibo";
            return;
        }
        caption.text = "Heute frei";
        var o = Logic.overview();
        free.text = o.hasPlan ? o.dayFree : "–";
        free.textStyle.color = Color.create(!o.hasPlan ? Logic.COLORS.muted : o.dayBad ? Logic.COLORS.bad : Logic.COLORS.button);
        week.value = o.hasPlan ? o.weekFree : "–";
        rest.value = o.hasPlan ? o.monthRest : "–";
        rest.title = "Alltag-Rest im " + o.month.split(" ")[0];
        status.visible = o.hasPlan;
        dot.textStyle.color = Color.create(Logic.ringColor(Logic.ampelClass(o.ampel)));
        ampel.text = o.ampel;
        // an open task in ochre, otherwise the resolution for this week in grey
        open.text = o.hint.length ? o.hint[0].title : o.vorsatz;
        open.textStyle.color = Color.create(o.hint.length ? Logic.COLORS.warn : Logic.COLORS.muted);
    }

    // point sizes: the frame ignores the font size chosen on the phone
    content: Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        background: Color.create("#FAFAFA")
        layout: DockLayout {}

        Container {
            horizontalAlignment: HorizontalAlignment.Fill

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1)
                bottomPadding: ui.du(1)

                Label {
                    id: free
                    bottomMargin: 0
                    textStyle.fontSize: FontSize.PointValue
                    textStyle.fontSizeValue: 10
                    textStyle.fontWeight: FontWeight.W500
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    topMargin: 0
                    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                    Label {
                        id: caption
                        verticalAlignment: VerticalAlignment.Center
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        textStyle.fontSize: FontSize.PointValue
                        textStyle.fontSizeValue: 5
                        textStyle.fontWeight: FontWeight.W500
                        textStyle.color: Color.create(Logic.COLORS[""])
                    }
                    Container {
                        id: status
                        verticalAlignment: VerticalAlignment.Center
                        layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                        Label {
                            id: dot
                            text: "•"
                            verticalAlignment: VerticalAlignment.Center
                            rightMargin: ui.du(0.5)
                            textStyle.fontSize: FontSize.PointValue
                            textStyle.fontSizeValue: 7
                            textStyle.fontWeight: FontWeight.W900
                        }
                        Label {
                            id: ampel
                            verticalAlignment: VerticalAlignment.Center
                            leftMargin: ui.du(0.5)
                            textStyle.fontSize: FontSize.PointValue
                            textStyle.fontSizeValue: 4.5
                            textStyle.color: Color.create(Logic.COLORS.muted)
                        }
                    }
                }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                preferredHeight: 4
                background: Color.create(Logic.COLORS.button)
            }
            Container {
                id: details
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1)

                CoverRow { id: week; title: "Diese Woche noch" }
                CoverRow { id: rest }
            }
        }
        Container {
            id: task
            horizontalAlignment: HorizontalAlignment.Fill
            verticalAlignment: VerticalAlignment.Bottom
            leftPadding: ui.du(2)
            rightPadding: ui.du(2)
            bottomPadding: ui.du(1)
            Label {
                id: open
                visible: text != ""
                textStyle.fontSize: FontSize.PointValue
                textStyle.fontSizeValue: 4.5
                textStyle.fontWeight: FontWeight.W500
            }
        }
    }
}
