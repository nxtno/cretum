// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// The tile BlackBerry 10 shows while the app is minimized (active frame). Built like the calendar's:
// one large number above a green line, two amounts below, and one open task at the bottom.
SceneCover {
    id: cover
    property bool locked: false    // no numbers before the first PIN after the start

    function refresh() {
        details.visible = !locked;
        task.visible = !locked;
        if (locked) {
            free.text = Logic.T("Gesperrt");
            free.textStyle.color = Color.create(Logic.color("muted", device.dark));
            status.visible = false;
            return;
        }
        var o = Logic.overview();
        free.text = o.hasPlan ? o.dayFree : "–";
        free.textStyle.color = Color.create(!o.hasPlan ? Logic.color("muted", device.dark) : o.dayBad ? Logic.color("bad", device.dark) : Logic.color("button", device.dark));
        week.value = o.hasPlan ? o.weekFree : "–";
        rest.value = o.hasPlan ? o.monthRest : "–";
        rest.title = Logic.T("Alltag-Rest im {0}", o.monthName);
        status.visible = o.hasPlan;
        dot.textStyle.color = Color.create(Logic.ringColor(Logic.ampelClass(o.ampel)));
        ampel.text = Logic.T(o.ampel);
        // an open task in ochre, otherwise the resolution for this week in grey
        open.text = o.hint.length ? o.hint[0].title : o.vorsatz;
        open.textStyle.color = Color.create(o.hint.length ? Logic.color("warn", device.dark) : Logic.color("muted", device.dark));
    }

    // point sizes: the frame ignores the font size chosen on the phone
    content: Container {
        horizontalAlignment: HorizontalAlignment.Fill
        verticalAlignment: VerticalAlignment.Fill
        background: Color.create(Logic.color("page", device.dark))
        layout: DockLayout {}

        Container {
            horizontalAlignment: HorizontalAlignment.Fill

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1)
                bottomPadding: ui.du(1)

                TextLabel {
                    id: free
                    bottomMargin: 0
                    textStyle.fontSize: FontSize.PointValue
                    textStyle.fontSizeValue: 10
                    textStyle.fontWeight: FontWeight.W500
                }
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    topMargin: 0
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    TextLabel {
                        text: cover.locked ? "Kakeibo" : Logic.text("Heute frei", device.lang)
                        verticalAlignment: VerticalAlignment.Center
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        textStyle.fontSize: FontSize.PointValue
                        textStyle.fontSizeValue: 5
                        textStyle.fontWeight: FontWeight.W500
                        textStyle.color: Color.create(Logic.color("", device.dark))
                    }
                    Container {
                        id: status
                        verticalAlignment: VerticalAlignment.Center
                        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                        TextLabel {
                            id: dot
                            text: "•"
                            verticalAlignment: VerticalAlignment.Center
                            rightMargin: device.rtl ? 0 : ui.du(0.5)
                            leftMargin: device.rtl ? ui.du(0.5) : 0
                            textStyle.fontSize: FontSize.PointValue
                            textStyle.fontSizeValue: 7
                            textStyle.fontWeight: FontWeight.W900
                        }
                        TextLabel {
                            id: ampel
                            verticalAlignment: VerticalAlignment.Center
                            leftMargin: device.rtl ? 0 : ui.du(0.5)
                            rightMargin: device.rtl ? ui.du(0.5) : 0
                            textStyle.fontSize: FontSize.PointValue
                            textStyle.fontSizeValue: 4.5
                            textStyle.color: Color.create(Logic.color("muted", device.dark))
                        }
                    }
                }
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                preferredHeight: 4
                background: Color.create(Logic.color("button", device.dark))
            }
            Container {
                id: details
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1)

                CoverRow { id: week; title: Logic.text("Diese Woche noch", device.lang) }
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
            TextLabel {
                id: open
                visible: text != ""
                textStyle.fontSize: FontSize.PointValue
                textStyle.fontSizeValue: 4.5
                textStyle.fontWeight: FontWeight.W500
            }
        }
    }
}
