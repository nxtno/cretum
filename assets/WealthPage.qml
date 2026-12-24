import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// Net worth, assets and the way to financial freedom, one segment each. They fit without scrolling.
Page {
    id: page
    property alias segment: segments.selectedIndex
    property int month: 0        // of the deposits
    property string milesText
    signal swiped(int step)
    signal editAsset(int index)
    signal editDeposit(int depositId)    // 0 = new
    signal editPlan()

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var f = Logic.wealthFacts(), p = Logic.wealthPlan(), d, now = Logic.thisMonth();
        if (!month) {
            month = now;
        }
        d = Logic.wealthDeposits(month);
        facts.fill(f.facts);
        history.fill(f.history);
        historyTitle.visible = f.history.length > 0;
        assets.fill(Logic.wealthAssets());
        rate.fill(d.rate);
        stepper.show(d.title, d.info, month < now, month < now ? month * 100 + 1 : Logic.todayKey());
        deposits.fill(d.rows);
        free.fill(p.free);
        scenes.fill(p.scenes);
        milesText = p.miles;
    }

    function showMonth(ym) {
        month = ym;
        refresh();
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

    SwipeArea {
        id: area
        verticalAlignment: VerticalAlignment.Fill
        onSwiped: page.swiped(step)
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(2)

        SegmentedControl {
            id: segments
            horizontalAlignment: HorizontalAlignment.Fill
            Option { text: "Stand" }
            Option { text: "Anlagen" }
            Option { text: "Einzahlungen" }
            Option { text: "Freiheit" }
        }
        ScrollView {
            visible: segments.selectedIndex == 0
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                RowList {
                    id: facts
                }
                SectionTitle {
                    id: historyTitle
                    title: "Nettovermögen im Verlauf"
                }
                BarList {
                    id: history
                    space: 36
                }
            }
        }
        ScrollView {
            visible: segments.selectedIndex == 1
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                RowList {
                    id: assets
                    onTapped: page.editAsset(key - 1)
                }
            }
        }
        ScrollView {
            visible: segments.selectedIndex == 2
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                RowList {
                    id: rate
                }
                DateStepper {
                    id: stepper
                    onClosed: page.focusContent()
                    onMoved: page.showMonth(Logic.addMonths(page.month, step))
                    onPicked: page.showMonth(Logic.ymOf(day))
                }
                RowList {
                    id: deposits
                    onTapped: page.editDeposit(key)
                }
            }
        }
        ScrollView {
            visible: segments.selectedIndex == 3
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                RowList {
                    id: free
                    onTapped: {
                        if (key == 2) {
                            miles.body = page.milesText;
                            miles.show();
                        } else {
                            page.editPlan();
                        }
                    }
                }
                SectionTitle {
                    title: "Was wäre, wenn"
                }
                BarList {
                    id: scenes
                    space: 21
                }
            }
        }
    }

    attachedObjects: [
        SystemDialog {
            id: miles
            title: "Meilensteine"
            confirmButton.label: "Annahmen"
            cancelButton.label: "Schließen"
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.editPlan();
                }
            }
        }
    ]
}
