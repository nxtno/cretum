import bb.cascades 1.3
import "logic.js" as Logic

// One Pocket on one page: ring and last months on the left, this month's categories on the right.
Page {
    id: page
    property string pocket
    signal edit(string pocket)

    function show(p) {
        pocket = p.name;
        bar.title = p.name;
        tile.show(p);
        spent.text = p.spent;
        info.text = p.info;
        cats.fill(p.cats);
        empty.visible = p.cats.length == 0;
        months.fill(p.months);
    }

    titleBar: TitleBar { id: bar }
    actions: [
        ActionItem {
            title: "Anteil ändern"
            imageSource: "asset:///images/ic_edit.png"
            enabled: page.pocket != "Alltag"    // Alltag is what the others leave
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.edit(page.pocket)
        }
    ]

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topPadding: ui.du(2)
            leftPadding: ui.du(3)
            rightPadding: ui.du(2)
            layout: StackLayout { orientation: LayoutOrientation.LeftToRight }

            Container {
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                rightPadding: ui.du(3)
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                    DonutTile { id: tile; large: true }
                    Container {
                        verticalAlignment: VerticalAlignment.Center
                        leftPadding: ui.du(1)
                        layoutProperties: StackLayoutProperties { spaceQuota: 1.3 }
                        Label {
                            id: spent
                            bottomMargin: 0
                            textStyle.fontSize: FontSize.XLarge
                            textStyle.fontWeight: FontWeight.W300
                        }
                        Label {
                            id: info
                            topMargin: 0
                            multiline: true
                            textStyle.fontSize: FontSize.Small
                            textStyle.color: Color.create(Logic.color("muted", device.dark))
                        }
                    }
                }
                SectionTitle { title: "Letzte 6 Monate"; topPadding: ui.du(2) }
                RowList { id: months }
            }
            Container {
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                preferredHeight: ui.du(92)
                leftPadding: ui.du(2.5)
                rightPadding: ui.du(2.5)
                background: Color.create(Logic.color("tile", device.dark))
                SectionTitle { title: "Diesen Monat"; topPadding: ui.du(1) }
                Label {
                    id: empty
                    text: "Noch nichts in diesem Pocket."
                    multiline: true
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList { id: cats }
            }
        }
    }
}
