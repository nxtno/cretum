#include "reminder.h"

#include "notice.h"

#include <QtCore/QDateTime>
#include <QtCore/QSettings>
#include <bb/system/InvokeDateTime>
#include <bb/system/InvokeManager>
#include <bb/system/InvokeRecurrenceRule>
#include <bb/system/InvokeReply>
#include <bb/system/InvokeRequest>
#include <bb/system/InvokeTimerRequest>

using namespace bb::system;

static const char *const TIMER = "kakeibo-sunday";
static const char *const TARGET = "de.kakeibo.nativ.sunday";

static QDateTime nextSunday(const QTime &time)
{
    const QDateTime now = QDateTime::currentDateTime();
    QDateTime next(now.date().addDays(7 - now.date().dayOfWeek()), time);
    return next > now ? next : next.addDays(7);
}

Reminder::Reminder(QObject *parent)
    : QObject(parent)
    , m_invoke(new InvokeManager(this))
{
    connect(m_invoke, SIGNAL(invoked(const bb::system::InvokeRequest &)), this, SLOT(onInvoked(const bb::system::InvokeRequest &)));
}

void Reminder::schedule(bool on, int minutes)
{
    InvokeReply *reply;
    if (on) {
        const QDateTime first = nextSunday(QTime(minutes / 60, minutes % 60));
        // No time zone: the phone's own time counts, also on a journey.
        const InvokeRecurrenceRule weekly(InvokeRecurrenceRuleFrequency::Weekly, InvokeDateTime(first.date(), first.time()));
        reply = m_invoke->registerTimer(InvokeTimerRequest(TIMER, weekly, TARGET));   // replaces the earlier one
    } else {
        reply = m_invoke->deregisterTimer(TIMER);
    }
    if (!reply) {
        Q_EMIT scheduled(!on);
        return;
    }
    reply->setProperty("on", on);
    connect(reply, SIGNAL(finished()), this, SLOT(onReply()));
}

void Reminder::onReply()
{
    InvokeReply *reply = qobject_cast<InvokeReply *>(sender());
    if (!reply) {
        return;
    }
    // Switching off something that was never on is no failure.
    Q_EMIT scheduled(!reply->property("on").toBool() || reply->error() == InvokeReplyError::None);
    reply->deleteLater();
}

void Reminder::onInvoked(const InvokeRequest &)
{
    Q_EMIT opened();
}

void Reminder::setTexts(const QString &title, const QString &body)
{
    QSettings settings;
    settings.setValue("remindTitle", title);
    settings.setValue("remindBody", body);
}

void Reminder::setDone(int day)
{
    QSettings().setValue("remindDone", day);
    if (day == QDate::currentDate().toString("yyyyMMdd").toInt()) {
        removeNotice();
    }
}

bool Reminder::postNow()
{
    QSettings settings;
    return postNotice(settings.value("remindTitle").toString(), settings.value("remindBody").toString());
}
