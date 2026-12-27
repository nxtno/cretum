// Cretum for BlackBerry 10, made by nxtno. MIT license.
import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

// The Sunday routine as a card. BB10 puts it above the Hub after a tap on the message, the app itself stays closed.
// A card runs in its own process, so it reads the saved data itself and leaves them for the app, see sync() in main.qml.
NavigationPane {
    id: card
    property string savedText        // the state as it was last read or saved
    property bool fresh: false       // just started, the first message from the Hub belongs to it
    property bool locked: false      // the data is hidden until the PIN is right
    property bool asking: false      // the lock is open
    property bool finishing: false   // the routine waits for its backup
    property double leftAt: 0        // when the display went off, 0 = it is on

    function start() {
        finishing = false;
        leftAt = 0;
        Logic.setDark(device.dark);
        Logic.setLang(device.lang);
        savedText = storage.load("private", "kakeibo.json");
        Logic.loadState(savedText);
        routine.start();
        locked = Logic.hasPin();
        routineBody(!locked);
    }

    function routineBody(shown) {
        routine.content.visible = shown;
    }

    // BB10 may keep the process and use it again for the next message.
    function reopen() {
        if (fresh) {
            fresh = false;
            return;
        }
        bookSheet.close();
        incomeSheet.close();
        asking = false;
        lockScreen.close();
        start();
        ask();
    }

    // a dialog needs the scene
    function ask() {
        if (locked && !asking) {
            asking = true;
            lockScreen.show();
        }
    }

    function sleep() {
        if (device.option("lockAsleep", 1)) {
            if (leftAt == 0) {
                leftAt = new Date().getTime();
            }
            checkLock();
        }
    }

    function wake() {
        checkLock();
        leftAt = 0;
        if (asking) {
            lockScreen.focusPin();
        }
    }

    function checkLock() {
        if (Logic.hasPin() && Logic.lockDue(device.option("lockAfter", 0), leftAt, new Date().getTime())) {
            locked = true;
            routineBody(false);
            ask();
        }
    }

    // As in main.qml: a change that could not be saved is taken back. If the app has saved in the meantime,
    // its data wins and the last step here has to be repeated.
    function store() {
        var there = storage.load("private", "kakeibo.json"), text = Logic.stateJson(), ok = there == savedText;
        if (ok) {
            ok = storage.save("private", "kakeibo.json", text);
        } else {
            savedText = there;
        }
        if (ok) {
            savedText = text;
        } else {
            Logic.loadState(savedText);
            say(Logic.text("Speichern ging nicht.", device.lang));
        }
        return ok;
    }

    function change(sheet) {
        if (store() && sheet) {
            sheet.close();
        }
        routine.refresh();
    }

    function finish() {
        if (finishing) {
            return;
        }
        Logic.finishRoutine(routine.goalText, routine.vorsatzText);
        if (!store()) {
            routine.refresh();
            return;
        }
        reminder.setDone(Logic.doneSunday());
        finishing = true;
        storage.saveLater("sdcard", Logic.autoName(), savedText);
    }

    // The card closes after the backup, because its process may end with it. The app tidies up the old ones.
    function backedUp(area, name, ok) {
        if (!finishing) {
            return;
        }
        if (!ok && area == "sdcard") {
            storage.saveLater("shared", name, savedText);
            return;
        }
        finishing = false;
        say(ok ? Logic.text("Routine erledigt und gesichert.", device.lang) : Logic.text("Routine erledigt, aber die Sicherung ging nicht.", device.lang));
        reminder.closeCard();
    }

    function say(text) {
        toast.body = text;
        toast.show();
    }

    onCreationCompleted: {
        fresh = true;
        start();
        reminder.opened.connect(reopen);
        storage.saved.connect(backedUp);
        Application.sceneChanged.connect(ask);
        Application.asleep.connect(sleep);
        Application.awake.connect(wake);
    }

    RoutinePage {
        id: routine
        onCancelled: reminder.closeCard()
        onChanged: card.change(null)
        onFinished: card.finish()
        onBookDay: {
            bookPage.start(0, day);
            bookSheet.open();
        }
        onEditIncome: {
            incomePage.start(incomeId);
            incomeSheet.open();
        }
    }

    attachedObjects: [
        Sheet {
            id: bookSheet
            peekEnabled: false
            content: BookPage {
                id: bookPage
                onCancelled: bookSheet.close()
                onChanged: card.change(bookSheet)
            }
            onOpened: bookPage.focusAmount()
        },
        Sheet {
            id: incomeSheet
            peekEnabled: false
            content: IncomePage {
                id: incomePage
                onCancelled: incomeSheet.close()
                onChanged: card.change(incomeSheet)
            }
            onOpened: incomePage.focusAmount()
        },
        LockScreen {
            id: lockScreen
            closable: true
            onUnlocked: {
                card.locked = false;
                card.asking = false;
                card.routineBody(true);
            }
            onLeft: reminder.closeCard()
        },
        SystemToast { id: toast }
    ]
}
