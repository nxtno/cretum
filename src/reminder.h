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

Q_SIGNALS:
    void scheduled(bool ok);
    void opened();   // somebody tapped the message in the Hub

private Q_SLOTS:
    void onReply();
    void onInvoked(const bb::system::InvokeRequest &request);

private:
    bb::system::InvokeManager *m_invoke;
};
