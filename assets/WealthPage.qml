import bb.cascades 1.3
import "logic.js" as Logic

// Net worth, assets and the way to financial freedom, one segment each.
Page {
    id: page
    property alias segment: segments.selectedIndex
    signal swiped(int step)
    signal editAsset(int index)
    signal editDeposit(int depositId)    // 0 = new
    signal editPlan()

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var f = Logic.wealthFacts(), a = Logic.wealthAssets(), p = Logic.wealthPlan();
        facts.fill(f.facts);
        history.fill(f.history);
        historyTitle.visible = f.history.length > 0;
        miles.fill(f.miles);
        assets.fill(a.assets);
        deposits.fill(a.deposits);
        noDeposits.visible = a.deposits.length == 0;
        rate.fill(p.rate);
        free.fill(p.free);
        scenes.fill(p.scenes);
    }

    titleBar: TitleBar { title: "Wohlstand" }

    actions: [
        ActionItem {
            title: "Einzahlung"
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.editDeposit(0)
        },
        ActionItem {
            title: "Annahmen"
            imageSource: "asset:///images/ic_edit.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.editPlan()
        }
    ]

    ScrollView {
        SwipeArea {
            id: area
            onSwiped: page.swiped(step)
            leftPadding: ui.du(3)
            rightPadding: ui.du(3)
            topPadding: ui.du(2)
            bottomPadding: ui.du(3)

            SegmentedControl {
                id: segments
                horizontalAlignment: HorizontalAlignment.Fill
                Option { text: "Stand" }
                Option { text: "Anlagen" }
                Option { text: "Freiheit" }
            }
            Container {
                visible: segments.selectedIndex == 0
                horizontalAlignment: HorizontalAlignment.Fill
                RowList {
                    id: facts
                }
                SectionTitle {
                    id: historyTitle
                    title: "Nettovermögen im Verlauf"
                }
                RowList {
                    id: history
                }
                SectionTitle {
                    title: "Meilensteine"
                }
                RowList {
                    id: miles
                }
            }
            Container {
                visible: segments.selectedIndex == 1
                horizontalAlignment: HorizontalAlignment.Fill
                RowList {
                    id: assets
                    onTapped: page.editAsset(key - 1)
                }
                SectionTitle {
                    title: "Einzahlungen"
                }
                Label {
                    id: noDeposits
                    text: "Noch keine Einzahlungen."
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.COLORS.muted)
                }
                RowList {
                    id: deposits
                    onTapped: page.editDeposit(key)
                }
            }
            Container {
                visible: segments.selectedIndex == 2
                horizontalAlignment: HorizontalAlignment.Fill
                SectionTitle {
                    title: "Sparrate"
                }
                RowList {
                    id: rate
                }
                SectionTitle {
                    title: "Weg zur Freiheit"
                }
                RowList {
                    id: free
                    onTapped: page.editPlan()
                }
                SectionTitle {
                    title: "Was wäre, wenn"
                }
                RowList {
                    id: scenes
                }
            }
        }
    }
}
