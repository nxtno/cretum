import bb.cascades 1.3
import "logic.js" as Logic

// Wishes that have to wait a few days before they may be bought, as sticky notes. What can be decided is at the top.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property alias segment: segments.selectedIndex
    property int segmentCount: 2    // see moveTab() in main.qml
    property alias grid: notes
    signal swiped(int step)
    property alias swipes: area
    signal edit(int wishId)    // 0 = new
    signal rules()

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var w = Logic.wishes();
        saved.fill(w.saved);
        bar.fill(w.bar);
        toMark.text = w.toMark;
        mark.text = w.nextMark;
        showNotes();
    }

    function showNotes() {
        var w = Logic.wishes(), done = segments.selectedIndex == 1, list = done ? w.done : w.open;
        notes.fill(list);
        rule.text = done ? Logic.text("Grün = gestrichen und gespart, rot = gekauft.", device.lang) : w.rule;
        empty.visible = list.length == 0;
        empty.text = done ? Logic.text("Hier hängen die Wünsche, über die du entschieden hast.", device.lang) : Logic.text("Keine Wünsche. Gut so.", device.lang);
    }

    titleBar: TitleBar { title: Logic.text("Warteliste", device.lang) }

    actions: [
        ActionItem {
            title: Logic.text("Neuer Wunsch", device.lang)
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.edit(0)
        },
        ActionItem {
            title: Logic.text("Regeln", device.lang)
            imageSource: "asset:///images/ic_edit.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.rules()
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
                leftPadding: ui.du(3)
                rightPadding: ui.du(3)
                topPadding: ui.du(2)
                bottomPadding: ui.du(3)

                SegmentedControl {
                    id: segments
                    focusPolicy: FocusPolicy.None     // keyboard swipes stay with the page
                    horizontalAlignment: HorizontalAlignment.Fill
                    Option { text: Logic.text("Offen", device.lang) }
                    Option { text: Logic.text("Erledigt", device.lang) }
                    onSelectedIndexChanged: {
                        if (Logic.state) {   // also reported while the page is made
                            page.showNotes();
                        }
                        page.focusContent();
                    }
                }
                RowList { id: saved }
                ShareBar { id: bar; topMargin: ui.du(1) }
                Container {    // below the bar: how far it is, and the sum at its right end
                    horizontalAlignment: HorizontalAlignment.Fill
                    topMargin: ui.du(1)
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                    TextLabel {
                        id: toMark
                        layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                        textStyle.fontSize: FontSize.Small
                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                    }
                    TextLabel {
                        id: mark
                        textStyle.fontSize: FontSize.Small
                        textStyle.color: Color.create(Logic.color("muted", device.dark))
                    }
                }
                TextLabel {
                    id: rule
                    topMargin: ui.du(1)
                    multiline: true
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                TextLabel {
                    id: empty
                    topMargin: ui.du(2)
                    multiline: true
                    textStyle.fontSize: FontSize.Medium
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
                NoteGrid {
                    id: notes
                    onTapped: page.edit(key)
                }
            }
        }
    }
}
