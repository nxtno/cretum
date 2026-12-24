import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// Net worth, assets and the way to financial freedom, one segment each. They fit without scrolling.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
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

    titleBar: TitleBar { title: Logic.text("Wohlstand", device.lang) }

    function showMiles() {
        miles.body = milesText;
        miles.show();
    }

    actions: [
        // one item that changes with the segment
        ActionItem {
            title: page.segment == 2 ? Logic.text("Neue Einzahlung", device.lang) : (page.segment == 3 ? Logic.text("Annahmen", device.lang) : Logic.text("Meilensteine", device.lang))
            imageSource: page.segment == 2 ? "asset:///images/ic_add.png" : (page.segment == 3 ? "asset:///images/ic_edit.png" : "asset:///images/ic_goals.png")
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: {
                if (page.segment == 2) {
                    page.editDeposit(0);
                } else if (page.segment == 3) {
                    page.editPlan();
                } else {
                    page.showMiles();
                }
            }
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
            Option { text: Logic.text("Stand", device.lang) }
            Option { text: Logic.text("Anlagen", device.lang) }
            Option { text: Logic.text("Einzahlungen", device.lang) }
            Option { text: Logic.text("Freiheit", device.lang) }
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
                    title: Logic.text("Nettovermögen im Verlauf", device.lang)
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
                            page.showMiles();
                        } else {
                            page.editPlan();
                        }
                    }
                }
                SectionTitle {
                    title: Logic.text("Was wäre, wenn", device.lang)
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
            title: Logic.text("Meilensteine", device.lang)
            confirmButton.label: Logic.text("Annahmen", device.lang)
            cancelButton.label: Logic.text("Schließen", device.lang)
            onFinished: {
                if (value == SystemUiResult.ConfirmButtonSelection) {
                    page.editPlan();
                }
            }
        }
    ]
}
