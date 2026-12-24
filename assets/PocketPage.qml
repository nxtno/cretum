import bb.cascades 1.3
import "logic.js" as Logic

Page {
    id: page

    function show(p) {
        bar.title = p.name;
        tile.show(p);
        spent.text = p.spent;
        info.text = p.info;
        cats.fill(p.cats);
        empty.visible = p.cats.length == 0;
        months.fill(p.months);
    }

    titleBar: TitleBar { id: bar }

    ScrollView {
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            bottomPadding: ui.du(3)

            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                topPadding: ui.du(1)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                DonutTile { id: tile; large: true }
                Container {
                    verticalAlignment: VerticalAlignment.Center
                    layoutProperties: StackLayoutProperties { spaceQuota: 1.6 }
                    Label {
                        id: spent
                        bottomMargin: 0
                        textStyle.base: SystemDefaults.TextStyles.BigText
                    }
                    Label {
                        id: info
                        textStyle.fontSize: FontSize.Large
                        topMargin: 0
                        multiline: true
                        textStyle.color: Color.create(Logic.COLORS.muted)
                    }
                }
            }
            SectionTitle { title: "Diesen Monat"; leftPadding: ui.du(3); rightPadding: ui.du(3) }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                Label {
                    id: empty
                    textStyle.fontSize: FontSize.Large
                    text: "Noch nichts in diesem Pocket."
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
                RowList { id: cats }
            }
            SectionTitle { title: "Letzte 6 Monate"; leftPadding: ui.du(3); rightPadding: ui.du(3) }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                RowList { id: months }
            }
        }
    }
}
