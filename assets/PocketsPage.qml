import bb.cascades 1.3
import "logic.js" as Logic

// One page without scrolling: the Pockets on the left, the month on the right.
NavigationPane {
    id: nav
    property alias grid: pocketGrid

    function refresh() {
        var p = Logic.pockets();
        pocketGrid.fill(p.list);
        monthTitle.title = p.month;
        facts.fill(p.facts);
        hintLabel.text = p.hint;
    }

    function openPocket(name) {
        var page = detailDefinition.createObject();
        page.show(Logic.pocketDetail(name));
        push(page);
    }

    onPopTransitionEnded: page.destroy()

    Page {
        titleBar: TitleBar { title: "Pockets" }

        ScrollView {
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(2)
                rightPadding: ui.du(2)
                layout: StackLayout { orientation: LayoutOrientation.LeftToRight }

                PocketGrid {
                    id: pocketGrid
                    layoutProperties: StackLayoutProperties { spaceQuota: 1.2 }
                    onTapped: nav.openPocket(pocket)
                }
                Container {
                    layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                    preferredHeight: ui.du(90)
                    leftPadding: ui.du(2.5)
                    rightPadding: ui.du(2.5)
                    background: Color.create(Logic.COLORS.tile)
                    bottomPadding: ui.du(2)
                    layout: DockLayout {}
                    Container {
                        horizontalAlignment: HorizontalAlignment.Fill
                        SectionTitle { id: monthTitle; topPadding: ui.du(2.5) }
                        RowList { id: facts }
                    }
                    Label {
                        id: hintLabel
                        verticalAlignment: VerticalAlignment.Bottom
                        multiline: true
                        textStyle.fontSize: FontSize.Small
                        textStyle.color: Color.create(Logic.COLORS.muted)
                    }
                }
            }
        }
    }

    attachedObjects: [
        ComponentDefinition {
            id: detailDefinition
            PocketPage {}
        }
    ]
}
