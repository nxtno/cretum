// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One Pocket on one page: ring and last months on the left, this month's categories on the right.
Page {
    id: page
    property string pocket
    signal edit(string pocket)
    signal swiped(int step)
    property alias swipes: area

    function focusContent() {
        area.takeFocus();
    }

    function show(p) {
        pocket = p.name;
        bar.title = Logic.T(p.name);
        tile.show(p);
        spent.text = p.spent;
        info.text = p.info;
        cats.fill(p.cats);
        empty.visible = p.cats.length == 0;
        months.fill(p.months, 5);
    }

    titleBar: TitleBar { id: bar }
    actions: [
        ActionItem {
            title: Logic.text("Anteil ändern", device.lang)
            imageSource: "asset:///images/ic_edit.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.edit(page.pocket)
        }
    ]

    SwipeArea {
        id: area
        onSwiped: page.swiped(step)
        scroller: scroll
        verticalAlignment: VerticalAlignment.Fill

        ScrollView {
            id: scroll
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(2)
                leftPadding: ui.du(3)
                rightPadding: ui.du(2)
                layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }

                Container {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    rightPadding: ui.du(3)
                    Container {
                        horizontalAlignment: HorizontalAlignment.Fill
                        layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                        DonutTile { id: tile; large: true }
                        Container {
                            verticalAlignment: VerticalAlignment.Center
                            leftPadding: ui.du(1)
                            layoutProperties: StackLayoutProperties { spaceQuota: 1.3 }
                            TextLabel {
                                id: spent
                                bottomMargin: 0
                                textStyle.fontSize: FontSize.XLarge
                                textStyle.fontWeight: FontWeight.W300
                            }
                            TextLabel {
                                id: info
                                topMargin: 0
                                multiline: true
                                textStyle.fontSize: FontSize.Small
                                textStyle.color: Color.create(Logic.color("muted", device.dark))
                            }
                        }
                    }
                    SectionTitle { title: Logic.text("Letzte 6 Monate", device.lang); topPadding: ui.du(2) }
                    ColumnChart { id: months; space: 26 }
                    TextLabel {
                        text: Logic.text("Strich = Soll im Monat", device.lang)
                        textStyle.fontSize: FontSize.Small
                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                    }
                }
                Container {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    preferredHeight: ui.du(92)
                    leftPadding: ui.du(2.5)
                    rightPadding: ui.du(2.5)
                    background: Color.create(Logic.color("tile", device.dark))
                    SectionTitle { title: Logic.text("Diesen Monat", device.lang); topPadding: ui.du(1) }
                    TextLabel {
                        id: empty
                        text: Logic.text("Noch nichts in diesem Pocket.", device.lang)
                        multiline: true
                        textStyle.fontSize: FontSize.Medium
                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                    }
                    RowList { id: cats }
                }
            }
        }
    }
}
