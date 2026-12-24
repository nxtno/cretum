import bb.cascades 1.3
import bb.system 1.2
import "logic.js" as Logic

TabbedPane {
    id: root
    showTabsOnActionBar: false
    property bool locked: false    // the data is hidden until the PIN is right
    property bool entered: false   // the PIN was right once since the start, or there is none
    property bool touring: false   // the introduction is open
    property bool welcomed: false  // the introduction opens by itself only once
    property bool asking: false    // the lock is open
    property bool minimized: false
    property int buying: 0         // wish whose booking is open
    property string savedText      // the state as it was last saved
    property double leftAt: 0      // when the app was left, 0 = it is in use

    // Reads the saved data. A damaged file is kept under another name, never overwritten.
    function start() {
        var text = storage.load("private", "kakeibo.json");
        Logic.setDark(device.dark);
        Logic.setLang(device.lang);
        if (!Logic.loadState(text)) {
            storage.save("private", "kakeibo-defekt.json", text);
        }
        savedText = Logic.stateJson();
        locked = Logic.hasPin();
        entered = !locked;
        refresh();
    }

    // Nothing is shown before the PIN is right. What was open stays open below the lock.
    function lock() {
        if (Logic.hasPin()) {
            locked = true;
            refresh();
            if (!asking) {
                asking = true;
                lockScreen.show();
            }
        }
    }

    // The app was minimized or the display went off.
    function leave() {
        if (leftAt == 0) {
            leftAt = new Date().getTime();
        }
        checkLock();
    }

    function checkLock() {
        if (Logic.lockDue(device.option("lockAfter", 0), leftAt, new Date().getTime())) {
            lock();
        }
    }

    function minimize() {
        minimized = true;
        leave();
    }

    function sleep() {
        if (minimized || device.option("lockAsleep", 1)) {
            leave();
        }
    }

    function wake() {
        checkLock();
        if (!minimized) {
            leftAt = 0;
        }
        refresh();
    }

    function comeBack() {
        minimized = false;
        wake();
        if (asking) {
            lockScreen.focusPin();
        }
    }

    // Only the page in view is filled at once. The others follow when they are opened.
    function refresh() {
        for (var i = 0; i < count(); i++) {
            at(i).content.stale = true;
        }
        Logic.hold();
        try {
            cover.refresh();   // after the first PIN the tile shows the numbers even while locked
            showTab();
        } finally {
            Logic.release();
        }
    }

    function showTab() {
        if (Logic.state && !locked && activeTab && activeTab.content.stale) {
            activeTab.content.stale = false;
            activeTab.content.refresh();
        }
    }

    // Saves the state after every change. If the phone does not accept the file, the change is
    // taken back, so that a second try does not book twice.
    function store() {
        var text = Logic.stateJson(), ok = storage.save("private", "kakeibo.json", text);
        if (ok) {
            savedText = text;
        } else if (savedText != "") {
            Logic.loadState(savedText);
        }
        refresh();
        return ok;
    }

    // The one way for all swipes: through the segments of a page ("parts"), then to the page beside it,
    // around without an end. A page opens on its first segment, or backwards on its last one.
    function moveTab(step) {
        var parts = activeTab.content.parts, next;
        if (parts && parts.selectedIndex + step >= 0 && parts.selectedIndex + step < parts.count()) {
            parts.selectedIndex += step;
            return;
        }
        next = at((indexOf(activeTab) + step + count()) % count());
        parts = next.content.parts;
        if (parts) {
            parts.selectedIndex = step > 0 ? 0 : parts.count() - 1;
        }
        activeTab = next;
    }

    // Keyboard swipes need a focused page. The focus is gone after every sheet.
    function focusContent() {
        if (!locked && activeTab && activeTab.content) {
            activeTab.content.focusContent();
        }
    }

    function setLanguage(lang) {
        device.lang = lang;
        Logic.setLang(lang);
        refresh();
    }

    function openTour() {
        touring = true;
        tourPage.start();
        tourSheet.open();
    }

    // on a new phone, as soon as a sheet can open
    function welcome() {
        if (!welcomed && Logic.tourDue()) {
            openTour();
        }
        welcomed = true;
    }

    function openBooking(id, day) {
        bookPage.start(id, day);
        bookSheet.open();
    }

    // The end of a long press can count as a tap as well, then the panel is already there.
    function editBooking(id) {
        if (!bookingPanel.showing) {
            openBooking(id, 0);
        }
    }

    // Backup at the end of the routine: one file per day, the newest 8 stay. The own prefix
    // keeps the automatic backups of the Android app in the same folder untouched.
    function finishRoutine() {
        var name = "kakeibo-nativ-auto-" + Logic.fileDate() + ".json", files, i;
        Logic.finishRoutine(routinePage.goalText, routinePage.vorsatzText, name);
        if (!store()) {   // the routine stays open for a second try
            toast.body = Logic.text("Speichern ging nicht.", device.lang);
            toast.show();
            return;
        }
        if (!storage.save("shared", name, Logic.stateJson())) {
            toast.body = Logic.text("Routine erledigt, aber die Sicherung ging nicht.", device.lang);
        } else {
            files = storage.list("shared", "kakeibo-nativ-auto-*.json");
            for (i = 0; i < files.length - 8; i++) {
                storage.remove("shared", files[i]);
            }
            toast.body = Logic.text("Routine erledigt und gesichert.", device.lang);
        }
        routineSheet.close();
        toast.show();
    }

    function change(sheet) {
        var ok = store();
        if (!ok) {
            toast.body = Logic.text("Speichern ging nicht.", device.lang);
            toast.show();
        } else if (sheet) {
            sheet.close();
        }
        routinePage.refresh();   // the routine may be open below the other sheets
        return ok;
    }

    onCreationCompleted: {
        start();
        Application.setCover(cover);
        Application.awake.connect(wake);
        Application.fullscreen.connect(comeBack);
        Application.fullscreen.connect(focusContent);
        Application.sceneChanged.connect(lock);           // a dialog needs the scene
        Application.sceneChanged.connect(welcome);
        Application.sceneChanged.connect(focusContent);   // before that a page cannot take the focus
        Application.thumbnail.connect(minimize);
        Application.asleep.connect(sleep);
    }

    onActiveTabChanged: showTab()
    onActivePaneTransitionEnded: focusContent()
    onSidebarStateChanged: {
        if (sidebarState == SidebarState.Hidden) {
            focusContent();   // the menu was closed without another page
        }
    }

    Tab {
        title: Logic.text("Übersicht", device.lang)
        imageSource: "asset:///images/ic_home.png"
        StartPage {
            id: startPage
            onSwiped: root.moveTab(step)
            onMenu: root.sidebarState = SidebarState.VisibleFull
            onBook: root.openBooking(0, day)
            onEdit: root.editBooking(bookingId)
            onHold: bookingPanel.show(bookingId)
            onOpenTask: root.activeTab = key == 2 ? waitTab : sundayTab
        }
    }
    Tab {
        title: Logic.text("Pockets", device.lang)
        imageSource: "asset:///images/ic_pockets.png"
        PocketsPage {
            id: pocketsPage
            onSwiped: root.moveTab(step)
            onEdit: {
                pocketForm.start(pocket);
                pocketSheet.open();
            }
            onEditCategories: {
                categoriesPage.start();
                categoriesSheet.open();
            }
            onEditNet: {
                netPage.start();
                netSheet.open();
            }
        }
    }
    Tab {
        id: sundayTab
        title: Logic.text("Sonntag", device.lang)
        imageSource: "asset:///images/ic_sunday.png"
        SundayPage {
            id: sundayPage
            onSwiped: root.moveTab(step)
            onStartRoutine: {
                routinePage.start();
                routineSheet.open();
            }
            onOpenMonth: {
                monthPage.start(month);
                monthSheet.open();
            }
        }
    }
    Tab {
        title: Logic.text("Buchungen", device.lang)
        imageSource: "asset:///images/ic_list.png"
        BookingsPage {
            id: bookingsPage
            onSwiped: root.moveTab(step)
            onMenu: root.sidebarState = SidebarState.VisibleFull
            onEdit: root.editBooking(bookingId)
            onHold: bookingPanel.show(bookingId)
            onSearch: {
                filterPage.start(filter, month);
                filterSheet.open();
            }
        }
    }
    Tab {
        id: waitTab
        title: Logic.text("Warteliste", device.lang)
        imageSource: "asset:///images/ic_wait.png"
        WaitPage {
            id: waitPage
            onSwiped: root.moveTab(step)
            onEdit: {
                wishPage.start(wishId);
                wishSheet.open();
            }
            onRules: {
                waitRules.start();
                rulesSheet.open();
            }
        }
    }
    Tab {
        title: Logic.text("Ziele", device.lang)
        imageSource: "asset:///images/ic_goals.png"
        GoalsPage {
            id: goalsPage
            onSwiped: root.moveTab(step)
            onEditFund: {
                fundPage.start();
                fundSheet.open();
            }
            onEditTrip: {
                tripPage.start(tripId);
                tripSheet.open();
            }
            onEditDebt: {
                debtPage.start(debtId);
                debtSheet.open();
            }
        }
    }
    Tab {
        title: Logic.text("Wohlstand", device.lang)
        imageSource: "asset:///images/ic_wealth.png"
        WealthPage {
            id: wealthPage
            onSwiped: root.moveTab(step)
            onEditAsset: {
                assetPage.start(index);
                assetSheet.open();
            }
            onEditDeposit: {
                depositPage.start(depositId);
                depositSheet.open();
            }
            onEditPlan: {
                planPage.start();
                planSheet.open();
            }
            onOpenWay: {
                wayPage.start();
                waySheet.open();
            }
        }
    }
    Tab {
        title: Logic.text("Jahresrückblick", device.lang)
        imageSource: "asset:///images/ic_year.png"
        YearPage {
            id: yearPage
            onSwiped: root.moveTab(step)
        }
    }
    Tab {
        title: Logic.text("Abos", device.lang)
        imageSource: "asset:///images/ic_abos.png"
        AbosPage {
            id: abosPage
            onSwiped: root.moveTab(step)
            onEdit: {
                aboPage.start(aboId);
                aboSheet.open();
            }
        }
    }
    Tab {
        title: Logic.text("Sicherung", device.lang)
        imageSource: "asset:///images/ic_backup.png"
        BackupPage {
            id: backupPage
            onSwiped: root.moveTab(step)
            onImported: {
                if (!root.store()) {
                    backupPage.message = Logic.text("Speichern ging nicht.", device.lang);
                }
            }
        }
    }

    Tab {
        title: Logic.text("Einstellungen", device.lang)
        imageSource: "asset:///images/ic_settings.png"
        SettingsPage {
            id: settingsPage
            onMenu: root.sidebarState = SidebarState.VisibleFull
            onSwiped: root.moveTab(step)
            onChooseLang: root.setLanguage(lang)
            onOpenTour: root.openTour()
            onChooseDesign: {
                device.dark = dark;
                Logic.setDark(dark);
                root.refresh();
            }
            onChoosePin: {
                pinPage.start();
                pinSheet.open();
            }
            onRemovePin: {
                Logic.removePin();
                root.change(null);
            }
        }
    }

    attachedObjects: [
        Sheet {
            id: bookSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: BookPage {
                id: bookPage
                onCancelled: {
                    root.buying = 0;
                    bookSheet.close();
                }
                onChanged: {
                    if (root.buying) {
                        Logic.wishBought(root.buying);
                    }
                    if (root.change(bookSheet) && root.buying) {
                        root.buying = 0;
                        wishSheet.close();
                    }
                }
            }
            onOpened: bookPage.focusAmount()
        },
        Sheet {
            id: wishSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: WishPage {
                id: wishPage
                onCancelled: wishSheet.close()
                onChanged: root.change(wishSheet)
                onBuy: {
                    root.change(null);
                    root.openBooking(0, 0);
                    bookPage.prefill(priceText, nameText);
                    root.buying = wishId;
                }
            }
            onOpened: wishPage.focusName()
        },
        Sheet {
            id: rulesSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: WaitRules {
                id: waitRules
                onCancelled: rulesSheet.close()
                onChanged: root.change(rulesSheet)
            }
        },
        Sheet {
            id: tripSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: TripPage {
                id: tripPage
                onCancelled: tripSheet.close()
                onChanged: root.change(tripSheet)
            }
            onOpened: tripPage.focusName()
        },
        Sheet {
            id: debtSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: DebtPage {
                id: debtPage
                onCancelled: debtSheet.close()
                onChanged: root.change(debtSheet)
            }
            onOpened: debtPage.focusName()
        },
        Sheet {
            id: fundSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: FundPage {
                id: fundPage
                onCancelled: fundSheet.close()
                onChanged: root.change(fundSheet)
            }
        },
        Sheet {
            id: assetSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: AssetPage {
                id: assetPage
                onCancelled: assetSheet.close()
                onChanged: root.change(assetSheet)
            }
        },
        Sheet {
            id: depositSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: DepositPage {
                id: depositPage
                onCancelled: depositSheet.close()
                onChanged: root.change(depositSheet)
            }
            onOpened: depositPage.focusAmount()
        },
        Sheet {
            id: planSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: PlanPage {
                id: planPage
                onCancelled: planSheet.close()
                onChanged: root.change(planSheet)
            }
        },
        Sheet {
            id: waySheet
            onClosed: root.focusContent()
            content: WayPage {
                id: wayPage
                onClosed: waySheet.close()
            }
        },
        Sheet {
            id: filterSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: FilterPage {
                id: filterPage
                onCancelled: filterSheet.close()
                onChanged: {
                    bookingsPage.setFilter(filter());
                    filterSheet.close();
                }
            }
            onOpened: filterPage.focusSearch()
        },
        Sheet {
            id: routineSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: RoutinePage {
                id: routinePage
                onCancelled: routineSheet.close()
                onChanged: root.change(null)
                onFinished: root.finishRoutine()
                onBookDay: root.openBooking(0, day)
                onEditIncome: {
                    incomePage.start(incomeId);
                    incomeSheet.open();
                }
            }
        },
        Sheet {
            id: incomeSheet
            peekEnabled: false
            content: IncomePage {
                id: incomePage
                onCancelled: incomeSheet.close()
                onChanged: root.change(incomeSheet)
            }
            onOpened: incomePage.focusAmount()
        },
        Sheet {
            id: monthSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: MonthPage {
                id: monthPage
                onCancelled: monthSheet.close()
                onChanged: root.change(monthSheet)
            }
        },
        Sheet {
            id: aboSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: AboPage {
                id: aboPage
                onCancelled: aboSheet.close()
                onChanged: root.change(aboSheet)
            }
            onOpened: aboPage.focusName()
        },
        Sheet {
            id: pocketSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: PocketForm {
                id: pocketForm
                onCancelled: pocketSheet.close()
                onChanged: {
                    root.change(pocketSheet);
                    pocketsPage.edited(result);
                }
            }
            onOpened: pocketForm.focusName()
        },
        Sheet {
            id: categoriesSheet
            peekEnabled: false
            onOpened: categoriesPage.focusContent()
            onClosed: root.focusContent()
            content: CategoriesPage {
                id: categoriesPage
                onClosed: categoriesSheet.close()
                onEdit: {
                    categoryForm.start(category);
                    categorySheet.open();
                }
            }
        },
        Sheet {
            id: categorySheet
            peekEnabled: false
            onClosed: {
                categoriesPage.refresh();
                categoriesPage.focusContent();
            }
            content: CategoryForm {
                id: categoryForm
                onCancelled: categorySheet.close()
                onChanged: root.change(categorySheet)
            }
            onOpened: categoryForm.focusName()
        },
        Sheet {
            id: tourSheet
            peekEnabled: false
            onOpened: tourPage.focusContent()
            onClosed: {
                root.touring = false;
                Logic.tourSeen();
                root.store();
                root.focusContent();
            }
            content: TourPage {
                id: tourPage
                onClosed: tourSheet.close()
                onChooseLang: root.setLanguage(lang)
                onEditNet: {
                    netPage.start();
                    netSheet.open();
                }
            }
        },
        Sheet {
            id: netSheet
            peekEnabled: false
            onClosed: {
                if (root.touring) {
                    tourPage.focusContent();
                } else {
                    root.focusContent();
                }
            }
            content: NetPage {
                id: netPage
                onCancelled: netSheet.close()
                onChanged: root.change(netSheet)
            }
        },
        Sheet {
            id: pinSheet
            peekEnabled: false
            onClosed: root.focusContent()
            content: PinPage {
                id: pinPage
                onCancelled: pinSheet.close()
                onChanged: root.change(pinSheet)
            }
            onOpened: pinPage.focusPin()
        },
        BookingPanel {
            id: bookingPanel
            onRemoved: root.change(null)
            onClosed: {
                if (editing) {
                    root.openBooking(bookingId, 0);
                } else {
                    root.focusContent();
                }
            }
        },
        LockScreen {
            id: lockScreen
            onUnlocked: {
                root.entered = true;
                root.locked = false;
                root.asking = false;
                root.showTab();   // the other pages follow after the fade, so it stays smooth
            }
            onClosed: {
                root.refresh();
                root.focusContent();
            }
        },
        Cover {
            id: cover
            locked: !root.entered
        },
        SystemToast { id: toast }
    ]
}
