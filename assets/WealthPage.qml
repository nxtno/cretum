// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// Net worth, assets and the way to financial freedom, one segment each. They fit without scrolling.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property alias segment: segments.selectedIndex
    property int segmentCount: 4    // see moveTab() in main.qml
    property int month: 0        // of the deposits
    property string milesText
    signal swiped(int step)
    property alias swipes: area
    signal editAsset(int index)
    signal editDeposit(int depositId)    // 0 = new
    signal editPlan()
    signal openWay()

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var f = Logic.wealthFacts(), p = Logic.wealthPlan(), d, now = Logic.thisMonth();
        if (!month) {
            month = now;
        }
        d = Logic.wealthDeposits(month);
        var a = Logic.wealthAssets(), y = Logic.depositYear(month), w = Logic.freedom();
        balance.fill(f.balance);
        facts.fill(f.facts);
        history.show(f.lines, f.scale, true);
        firstMonth.visible = f.first;
        shares.fill(a.shares);
        noShares.visible = a.shares.length == 0;
        assets.fill(a.rows);
        rate.fill(d.rate);
        stepper.show(d.title, d.info, month < now, month < now ? month * 100 + 1 : Logic.todayKey());
        deposits.fill(d.rows);
        months.fill(y, month % 100 - 1);
        freedom.show(w.lines, w.scale, false);
        here.fill(p.here);
        for (var i = 0; i < 4; i++) {
            legend(i).visible = i < w.legend.length;
            if (i < w.legend.length) {
                legend(i).text = w.legend[i].text;
                legend(i).color = w.legend[i].color;
            }
        }
        basis.text = p.basis;
        milesText = p.miles;
    }

    function legend(i) {
        return i < 2 ? legendTop.at(i) : legendBottom.at(i - 2);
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
        scroller: segments.selectedIndex == 0 ? standScroll : (segments.selectedIndex == 1 ? assetScroll : (segments.selectedIndex == 2 ? depositScroll : planScroll))
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(2)

        SegmentBar {
            id: segments
            onSelectedIndexChanged: page.focusContent()
            SegmentPart { bar: segments; index: 0; text: Logic.text("Stand", device.lang) }
            SegmentPart { bar: segments; index: 1; text: Logic.text("Anlagen", device.lang) }
            SegmentPart { bar: segments; index: 2; text: Logic.text("Einzahlungen", device.lang) }
            SegmentPart { bar: segments; index: 3; text: Logic.text("Freiheit", device.lang) }
        }
        ScrollView {
            id: standScroll
            visible: segments.selectedIndex == 0
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                BarList {
                    id: balance
                    space: 14
                }
                RowList {
                    id: facts
                }
                LineChart {
                    id: history
                    topMargin: ui.du(3)
                    space: 28
                    caption: Logic.text("Nettovermögen im Verlauf", device.lang)
                }
                TextLabel {
                    id: firstMonth
                    multiline: true
                    text: Logic.text("Ab nächstem Monat wächst hier deine Linie.", device.lang)
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
            }
        }
        ScrollView {
            id: assetScroll
            visible: segments.selectedIndex == 1
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                TextLabel {
                    id: noShares
                    multiline: true
                    text: Logic.text("Noch keine Anlagen. Tippe eine an oder trage eine Einzahlung ein.", device.lang)
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                ShareBar { id: shares }
                TextLabel {
                    text: Logic.text("Oben: Verteilung. Unten: Verlust links, Gewinn rechts.", device.lang)
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                GainList {
                    id: assets
                    onTapped: page.editAsset(key - 1)
                }
            }
        }
        ScrollView {
            id: depositScroll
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
                ColumnChart {
                    id: months
                    space: 17
                    captionVisible: false
                    onPicked: page.showMonth(Math.min(Math.floor(page.month / 100) * 100 + index + 1, Logic.thisMonth()))
                }
                TextLabel {
                    text: Logic.text("Strich = dein Ziel im Monat, rot = mehr herausgenommen als eingezahlt", device.lang)
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                RowList {
                    id: deposits
                    onTapped: page.editDeposit(key)
                }
            }
        }
        ScrollView {
            id: planScroll
            visible: segments.selectedIndex == 3
            scrollRole: ScrollRole.None     // keyboard swipes stay with the page
            layoutProperties: StackLayoutProperties { spaceQuota: 1 }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topPadding: ui.du(1)
                LineChart {
                    id: freedom
                    space: 38
                    caption: Logic.text("So wächst dein Vermögen bis zur Freiheitszahl. Tippe aufs Bild.", device.lang)
                    onTapped: page.openWay()
                }
                Container {
                    id: legendTop
                    horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
                    topMargin: ui.du(1)
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    LegendItem {}
                    LegendItem {}
                }
                Container {
                    id: legendBottom
                    horizontalAlignment: device.rtl ? HorizontalAlignment.Right : HorizontalAlignment.Left
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    LegendItem {}
                    LegendItem {}
                }
                RowList {
                    id: here
                    onTapped: {
                        if (key == 2) {
                            page.showMiles();
                        } else {
                            page.openWay();
                        }
                    }
                }
                TextLabel {
                    id: basis
                    multiline: true
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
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
