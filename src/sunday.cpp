// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
// Small program without a window. BB10 starts it on Sundays at the chosen time, it posts one message and ends.

#include "sunday.h"

#include "notice.h"
#include "timer.h"

#include <QtCore/QDate>
#include <QtCore/QSettings>
#include <QtCore/QTimer>
#include <bb/Application>
#include <bb/system/InvokeRequest>

using bb::system::InvokeRequest;

static void quitAfter(int milliseconds)
{
    QTimer::singleShot(milliseconds, bb::Application::instance(), SLOT(quit()));
}

Sunday::Sunday(QObject *parent)
    : QObject(parent)
{
    connect(&m_invoke, SIGNAL(invoked(const bb::system::InvokeRequest &)), this, SLOT(onInvoked(const bb::system::InvokeRequest &)));
    quitAfter(20000);   // never stays in the background
}

void Sunday::onInvoked(const InvokeRequest &request)
{
    const QDate today = QDate::currentDate();
    const QSettings settings;
    if (request.action() == "bb.action.system.TIMER_FIRED"
            && today.dayOfWeek() == Qt::Sunday
            && settings.value("remind", 1).toInt() == 1
            && settings.value("remindDone").toInt() != today.toString("yyyyMMdd").toInt()) {
        postNotice(settings.value("remindTitle").toString(), settings.value("remindBody").toString());
    }
    // A timer for one time only is used up now, so the next Sunday is asked for.
    if (settings.value("remind", 1).toInt() == 1 && settings.value("remindOnce").toInt() == 1) {
        m_invoke.registerTimer(timerRequest(OnceNextSunday, settings.value("remindAt", 1080).toInt()));
    }
    quitAfter(2000);   // gives the Hub time to take it
}

Q_DECL_EXPORT int main(int argc, char **argv)
{
    bb::Application app(argc, argv);
    app.setOrganizationName("Kakeibo");      // the same settings as the app, see main.cpp
    app.setApplicationName("Kakeibo Nativ");
    Sunday sunday;
    return bb::Application::exec();
}
