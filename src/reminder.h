// Cretum for BlackBerry 10, made by nxtno. MIT license.
#pragma once

#include <QtCore/QObject>
#include <QtCore/QString>

namespace bb { namespace system { class InvokeManager; class InvokeRequest; } }

// Asks BB10 to start the small program in sunday.cpp every Sunday, also when the app is closed.
class Reminder : public QObject
{
    Q_OBJECT

public:
    explicit Reminder(QObject *parent = 0);

    // minutes: time of day, 1080 = 18:00
    Q_INVOKABLE void schedule(bool on, int minutes);
    // sunday.cpp has no translations, so the app leaves the texts in the settings.
    Q_INVOKABLE void setTexts(const QString &title, const QString &body);
    // day: Sunday of the last finished routine as 20261227, no message on that day
    Q_INVOKABLE void setDone(int day);
    Q_INVOKABLE bool postNow();

    // The message in the Hub opens Card.qml in a process of its own, see main.cpp.
    bool isCard() const;
    Q_INVOKABLE void closeCard();

Q_SIGNALS:
    // answers: InvokeReplyError of every way that was tried, such as 2-2-2-5 (x: not even sent)
    void scheduled(bool ok, const QString &answers);
    void opened();   // somebody tapped the message in the Hub

private Q_SLOTS:
    void onRemoved();
    void onReply();
    void onInvoked(const bb::system::InvokeRequest &request);

private:
    void tryWay(int way);

    bb::system::InvokeManager *m_invoke;
    int m_run;       // counts the calls of schedule(), answers to earlier ones are ignored
    int m_minutes;
    QString m_answers;
};
