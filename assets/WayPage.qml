// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import "logic.js" as Logic

// Opened by the point in the freedom chart: the seven steps to the goal, where it hurts most, and a plan for it.
Page {
    id: page
    property int step: 0         // the step whose plan is shown
    property alias heading: title.title
    property alias why: whyLabel.text
    signal closed()

    function start() {
        step = Logic.wayStep();
        refresh();
    }

    function show(index) {
        step = index;
        refresh();
    }

    function refresh() {
        var w = Logic.way(step);
        doneLabel.text = w.done;
        steps.fill(w.steps);
        title.title = w.title;
        whyLabel.text = w.why;
        first.visible = w.plan.length > 0;
        second.visible = w.plan.length > 1;
        first.detail = w.plan[0] || "";
        second.detail = w.plan[1] || "";
        gainLabel.text = w.gain;
    }

    titleBar: TitleBar {
        title: Logic.text("Dein Weg", device.lang)
        dismissAction: ActionItem {
            title: Logic.text("Schließen", device.lang)
            onTriggered: page.closed()
        }
    }

    Container {
        horizontalAlignment: HorizontalAlignment.Fill
        leftPadding: ui.du(3)
        rightPadding: ui.du(3)
        topPadding: ui.du(1.5)

        TextLabel {
            id: doneLabel
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
        BarList {
            id: steps
            space: 45
            wideNames: true
            onTapped: page.show(index)
        }
        SectionTitle { id: title }
        TextLabel {
            id: whyLabel
            multiline: true
            textStyle.fontSize: FontSize.Medium
        }
        TourStep { id: first; sign: "1"; title: "" }
        TourStep { id: second; sign: "2"; title: "" }
        TextLabel {
            id: gainLabel
            visible: text != ""
            multiline: true
            topMargin: ui.du(1)
            textStyle.fontSize: FontSize.Medium
            textStyle.fontWeight: FontWeight.W500
            textStyle.color: Color.create(Logic.color("ok", device.dark))
        }
        TextLabel {
            topMargin: ui.du(1)
            text: Logic.text("Grobe Orientierung, keine Finanzberatung.", device.lang)
            textStyle.fontSize: FontSize.Small
            textStyle.color: Color.create(Logic.color("muted", device.dark))
        }
    }
}
