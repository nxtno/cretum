// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#pragma once

#include <bb/system/InvokeTimerRequest>

// The ways to ask BB10 for a start every Sunday. The app takes the first one that BB10 accepts.
enum TimerWay { WeeklyPast, DailyHours, DailyPast, OnceNextSunday, TimerWays };

extern const char *const TIMER_ID;

bb::system::InvokeTimerRequest timerRequest(int way, int minutes);
