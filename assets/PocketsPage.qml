import bb.cascades 1.3
import "logic.js" as Logic

NavigationPane {
    id: nav

    function refresh() {
        var p = Logic.pockets();
        ampelLabel.text = p.ampel;
        ampelLabel.textStyle.color = Color.create(p.ampelColor);
        for (var i = 0; i < 6; i++) {
            (i < 3 ? firstRow.at(i) : secondRow.at(i - 3)).show(p.list[i]);
        }
        hintLabel.text = p.hint;
        facts.fill(p.facts);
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
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                topPadding: ui.du(1)
                bottomPadding: ui.du(3)

                Label {
                    id: ampelLabel
                    textStyle.fontSize: FontSize.Large
                    horizontalAlignment: HorizontalAlignment.Right
                    textStyle.fontWeight: FontWeight.W500
                }
                Container {
                    id: firstRow
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                    DonutTile { onTapped: nav.openPocket(pocket) }
                    DonutTile { onTapped: nav.openPocket(pocket) }
                    DonutTile { onTapped: nav.openPocket(pocket) }
                }
                Container {
                    id: secondRow
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: LayoutOrientation.LeftToRight }
                    DonutTile { onTapped: nav.openPocket(pocket) }
                    DonutTile { onTapped: nav.openPocket(pocket) }
                    DonutTile { onTapped: nav.openPocket(pocket) }
                }
                Label {
                    id: hintLabel
                    multiline: true
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
                RowList { id: facts }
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
