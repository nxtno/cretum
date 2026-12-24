import bb.cascades 1.3
import "logic.js" as Logic

// Second overview, to compare it with the first one: how long the emergency fund lasts, how to gain more days,
// and how much joy the money brings. Fits without scrolling.
Page {
    id: page
    property bool stale: true   // see refresh() in main.qml
    property alias days: daysLabel.text
    property alias change: changeLabel.text
    property alias joy: joyLabel.text
    signal swiped(int step)
    signal book()
    signal openGoals()
    signal openJoy()

    function focusContent() {
        area.takeFocus();
    }

    function refresh() {
        var d = Logic.daysPage(), part, i;
        planHint.visible = !d.hasPlan;
        reach.visible = d.hasPlan;
        daysLabel.text = d.days;
        changeLabel.text = d.change;
        changeLabel.textStyle.color = Color.create(d.changeColor);
        months.fill(d.cells);
        scale.removeAll();
        for (i = 0; i < d.scale.length; i++) {
            part = partDefinition.createObject();
            part.text = d.scale[i];
            part.centered = true;
            scale.add(part);
        }
        basis.text = d.basis;
        next.fill(d.next);
        joyLabel.text = d.joy;
        joyLabel.textStyle.color = Color.create(d.joyColor);
        joyText.text = d.joyText;
        freeLabel.text = d.dayFree;
        freeLabel.textStyle.color = Color.create(d.dayBad ? Logic.color("bad", device.dark) : Logic.color("", device.dark));
        today.fill(d.today);
    }

    titleBar: TitleBar { title: Logic.text("Übersicht 2", device.lang) }

    actions: [
        ActionItem {
            title: Logic.text("Buchen", device.lang)
            imageSource: "asset:///images/ic_add.png"
            ActionBar.placement: ActionBarPlacement.OnBar
            onTriggered: page.book()
            shortcuts: Shortcut {
                key: "b"
                onTriggered: page.book()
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

        TextLabel {
            id: planHint
            visible: false
            multiline: true
            text: Logic.text("Noch kein Plan: Lade deine Sicherung unter ☰ Einstellungen oder trage unter ☰ Pockets dein Netto ein.", device.lang)
            textStyle.fontSize: FontSize.Medium
            textStyle.color: Color.create(Logic.color("warn", device.dark))
        }
        Container {
            id: reach
            horizontalAlignment: HorizontalAlignment.Fill
            TextLabel {
                text: Logic.text("Dein Geld trägt dich", device.lang)
                textStyle.fontSize: FontSize.Medium
                bottomMargin: 0
            }
            TextLabel {
                id: daysLabel
                topMargin: 0
                bottomMargin: 0
                textStyle.fontSize: FontSize.PercentageValue
                textStyle.fontSizeValue: 230
                textStyle.fontWeight: FontWeight.W300
            }
            TextLabel {
                id: changeLabel
                topMargin: 0
                multiline: true
                textStyle.fontSize: FontSize.Medium
            }
            Container {
                horizontalAlignment: HorizontalAlignment.Fill
                topMargin: ui.du(2)
                ShareBar { id: months; gap: 0.5 }
                Container {
                    id: scale
                    horizontalAlignment: HorizontalAlignment.Fill
                    layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
                }
            }
            TextLabel {
                id: basis
                topMargin: ui.du(1)
                textStyle.fontSize: FontSize.Small
                textStyle.color: Color.create(Logic.color("muted", device.dark))
            }
            RowList {
                id: next
                onTapped: page.openGoals()
            }
        }
        Container {
            horizontalAlignment: HorizontalAlignment.Fill
            topMargin: ui.du(3)
            layout: StackLayout { orientation: device.rtl ? LayoutOrientation.RightToLeft : LayoutOrientation.LeftToRight }
            Container {
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                rightMargin: device.rtl ? 0 : ui.du(3)
                leftMargin: device.rtl ? ui.du(3) : 0
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1.5)
                preferredHeight: ui.du(32)
                background: Color.create(Logic.color("tile", device.dark))
                gestureHandlers: TapHandler { onTapped: page.openJoy() }
                TextLabel {
                    text: Logic.text("Freude", device.lang)
                    textStyle.fontSize: FontSize.Medium
                    bottomMargin: 0
                }
                TextLabel {
                    id: joyLabel
                    topMargin: 0
                    bottomMargin: 0
                    textStyle.fontSize: FontSize.PercentageValue
                    textStyle.fontSizeValue: 200
                    textStyle.fontWeight: FontWeight.W300
                }
                TextLabel {
                    id: joyText
                    topMargin: 0
                    multiline: true
                    textStyle.fontSize: FontSize.Small
                    textStyle.color: Color.create(Logic.color("muted", device.dark))
                }
            }
            Container {
                layoutProperties: StackLayoutProperties { spaceQuota: 1 }
                leftMargin: 0
                rightMargin: 0
                leftPadding: ui.du(2)
                rightPadding: ui.du(2)
                topPadding: ui.du(1.5)
                preferredHeight: ui.du(32)
                background: Color.create(Logic.color("tile", device.dark))
                TextLabel {
                    text: Logic.text("Heute frei", device.lang)
                    textStyle.fontSize: FontSize.Medium
                    bottomMargin: 0
                }
                TextLabel {
                    id: freeLabel
                    topMargin: 0
                    bottomMargin: 0
                    textStyle.fontSize: FontSize.PercentageValue
                    textStyle.fontSizeValue: 200
                    textStyle.fontWeight: FontWeight.W300
                }
                RowList { id: today }
            }
        }
    }

    attachedObjects: [
        ComponentDefinition {
            id: partDefinition
            ScalePart {}
        }
    ]
}
