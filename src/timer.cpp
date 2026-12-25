// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#include "timer.h"

#include <QtCore/QDateTime>
#include <QtCore/QSet>
#include <bb/system/InvokeDateTime>
#include <bb/system/InvokeRecurrenceRule>

using namespace bb::system;

const char *const TIMER_ID = "kakeibo-sunday";
static const char *const TARGET = "de.kakeibo.nativ.sunday";

// No time zone in any of them: the phone's own time counts, also on a journey.
InvokeTimerRequest timerRequest(int way, int minutes)
{
    const QTime time(minutes / 60, minutes % 60);
    const QDateTime now = QDateTime::currentDateTime();
    QDateTime sunday(now.date().addDays(7 - now.date().dayOfWeek()), time);   // the next one
    if (sunday <= now) {
        sunday = sunday.addDays(7);
    }
    const QDate last = sunday.date().addDays(-7);

    if (way == OnceNextSunday) {
        return InvokeTimerRequest(TIMER_ID, InvokeDateTime(sunday.date(), time), TARGET);
    }
    if (way == WeeklyPast) {   // weekday and time follow from the start
        const InvokeRecurrenceRule rule(InvokeRecurrenceRuleFrequency::Weekly, InvokeDateTime(last, time));
        return InvokeTimerRequest(TIMER_ID, rule, TARGET);
    }
    if (way == DailyPast) {
        const InvokeRecurrenceRule rule(InvokeRecurrenceRuleFrequency::Daily, InvokeDateTime(last, time));
        return InvokeTimerRequest(TIMER_ID, rule, TARGET);
    }
    // The example in the SDK: daily from midnight, with the hours set. sunday.cpp is silent on other days.
    InvokeRecurrenceRule rule(InvokeRecurrenceRuleFrequency::Daily, InvokeDateTime(last, QTime(0, 0)));
    rule.setHoursOfDay(QSet<int>() << time.hour());
    rule.setMinutesOfHour(QSet<int>() << time.minute());
    return InvokeTimerRequest(TIMER_ID, rule, TARGET);
}
