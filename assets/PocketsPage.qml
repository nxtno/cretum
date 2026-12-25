// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// One page without scrolling: the Pockets on the side of the thumb, the month beside them.
NavigationPane {
    id: nav
    property bool stale: true   // see refresh() in main.qml
    property alias grid: pocketGrid

    property variant detail: null   // the open page of one Pocket
    signal swiped(int step)
    property alias swipes: area
    signal edit(string pocket)      // "" = new
    signal editCategories()
    signal editNet()

    function focusContent() {
        if (detail) {
            detail.focusContent();
        } else {
            area.takeFocus();
        }
    }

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
        page.edit.connect(edit);
        page.swiped.connect(swiped);
        detail = page;
        push(page);
    }

    // after the form of a Pocket: "" = it was deleted
    function edited(name) {
        if (detail) {
            if (name == "") {
                pop();
            } else {
                detail.show(Logic.pocketDetail(name));
            }
        }
    }

    onPushTransitionEnded: focusContent()
    onPopTransitionEnded: {
        detail = null;
        page.destroy();
        focusContent();
    }

    Page {
        id: overview
        titleBar: TitleBar { title: Logic.text("Pockets", device.lang) }
        actions: [
            ActionItem {
                title: Logic.text("Neues Pocket", device.lang)
                imageSource: "asset:///images/ic_add.png"
                ActionBar.placement: ActionBarPlacement.OnBar
                onTriggered: nav.edit("")
            },
            ActionItem {
                title: Logic.text("Kategorien", device.lang)
                imageSource: "asset:///images/ic_list.png"
                ActionBar.placement: ActionBarPlacement.OnBar
                onTriggered: nav.editCategories()
            },
            ActionItem {
                title: Logic.text("Netto und Plan", device.lang)
                imageSource: "asset:///images/ic_edit.png"
                ActionBar.placement: ActionBarPlacement.OnBar
                onTriggered: nav.editNet()
            }
        ]

        SwipeArea {
            id: area
            onSwiped: nav.swiped(step)
            topPadding: ui.du(2)
            leftPadding: ui.du(2)
            rightPadding: ui.du(2)
            layout: StackLayout { orientation: device.leftHanded ? LayoutOrientation.LeftToRight : LayoutOrientation.RightToLeft }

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
                background: Color.create(Logic.color("tile", device.dark))
                bottomPadding: ui.du(2)
                layout: DockLayout {}
                Container {
                    horizontalAlignment: HorizontalAlignment.Fill
                    SectionTitle { id: monthTitle; topPadding: ui.du(2.5) }
                    RowList { id: facts }
                }
                TextLabel {
                    id: hintLabel
                    verticalAlignment: VerticalAlignment.Bottom
                    multiline: true
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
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
