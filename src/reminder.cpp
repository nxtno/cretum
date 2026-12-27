// Cretum for BlackBerry 10, made by nxtno. MIT license.
#include "reminder.h"

#include "notice.h"
#include "timer.h"

#include <QtCore/QDate>
#include <QtCore/QSettings>
#include <bb/system/ApplicationStartupMode>
#include <bb/system/CardDoneMessage>
#include <bb/system/InvokeManager>
#include <bb/system/InvokeReply>
#include <bb/system/InvokeRequest>

using namespace bb::system;

Reminder::Reminder(QObject *parent)
    : QObject(parent)
    , m_invoke(new InvokeManager(this))
    , m_run(0)
    , m_minutes(0)
{
    connect(m_invoke, SIGNAL(invoked(const bb::system::InvokeRequest &)), this, SLOT(onInvoked(const bb::system::InvokeRequest &)));
}

// The earlier timer goes first: it is not documented what BB10 does with a second one of the same name.
void Reminder::schedule(bool on, int minutes)
{
    ++m_run;
    m_minutes = minutes;
    m_answers.clear();
    QSettings().setValue("remindOnce", 0);
    InvokeReply *reply = m_invoke->deregisterTimer(TIMER_ID);
    if (reply) {
        reply->setProperty("run", m_run);
        reply->setProperty("on", on);
        connect(reply, SIGNAL(finished()), this, SLOT(onRemoved()));
    } else if (on) {
        tryWay(0);
    } else {
        Q_EMIT scheduled(true, QString());
    }
}

void Reminder::onRemoved()
{
    InvokeReply *reply = qobject_cast<InvokeReply *>(sender());
    if (!reply) {
        return;
    }
    reply->deleteLater();
    if (reply->property("run").toInt() != m_run) {
        return;
    }
    // Removing a timer that was never there is no failure.
    if (reply->property("on").toBool()) {
        tryWay(0);
    } else {
        Q_EMIT scheduled(true, QString());
    }
}

void Reminder::tryWay(int way)
{
    for (; way < TimerWays; ++way) {
        InvokeReply *reply = m_invoke->registerTimer(timerRequest(way, m_minutes));
        if (reply) {
            reply->setProperty("run", m_run);
            reply->setProperty("way", way);
            connect(reply, SIGNAL(finished()), this, SLOT(onReply()));
            return;
        }
        m_answers += m_answers.isEmpty() ? "x" : "-x";
    }
    Q_EMIT scheduled(false, m_answers);
}

void Reminder::onReply()
{
    InvokeReply *reply = qobject_cast<InvokeReply *>(sender());
    if (!reply) {
        return;
    }
    reply->deleteLater();
    if (reply->property("run").toInt() != m_run) {
        return;
    }
    const int way = reply->property("way").toInt();
    if (reply->error() == InvokeReplyError::None) {
        QSettings().setValue("remindOnce", way == OnceNextSunday ? 1 : 0);
        Q_EMIT scheduled(true, m_answers);
        return;
    }
    m_answers += (m_answers.isEmpty() ? "" : "-") + QString::number(int(reply->error()));
    tryWay(way + 1);
}

bool Reminder::isCard() const
{
    return m_invoke->startupMode() == ApplicationStartupMode::InvokeCard;
}

void Reminder::closeCard()
{
    CardDoneMessage done;
    done.setReason("closed");
    m_invoke->sendCardDone(done);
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
