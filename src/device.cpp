// Kakeibo for BlackBerry 10, made by nxtno. MIT license.
#include "device.h"

#include <QtCore/QSettings>
#include <bb/cascades/Application>
#include <bb/cascades/ThemeSupport>
#include <bb/cascades/VisualStyle>

using namespace bb::cascades;

static const char *const LEFT_HANDED = "leftHanded";
static const char *const DARK = "dark";
static const char *const LANG = "lang";

Device::Device(QObject *parent)
    : QObject(parent)
    , m_leftHanded(QSettings().value(LEFT_HANDED, false).toBool())
    , m_dark(QSettings().value(DARK, false).toBool())
    , m_lang(QSettings().value(LANG, "de").toString())
{
    if (m_dark) {
        applyTheme();   // bright is set in bar-descriptor.xml
    }
}

void Device::setLeftHanded(bool leftHanded)
{
    if (leftHanded == m_leftHanded) {
        return;
    }
    m_leftHanded = leftHanded;
    QSettings().setValue(LEFT_HANDED, leftHanded);
    Q_EMIT leftHandedChanged();
}

void Device::setDark(bool dark)
{
    if (dark == m_dark) {
        return;
    }
    m_dark = dark;
    QSettings().setValue(DARK, dark);
    applyTheme();
    Q_EMIT darkChanged();
}

void Device::setLang(const QString &lang)
{
    if (lang == m_lang) {
        return;
    }
    m_lang = lang;
    QSettings().setValue(LANG, lang);
    Q_EMIT langChanged();
}

// Title bars, text fields and buttons of the system. The green stays as it is.
void Device::applyTheme() const
{
    Application::instance()->themeSupport()->setVisualStyle(m_dark ? VisualStyle::Dark : VisualStyle::Bright);
}

int Device::option(const QString &name, int fallback) const
{
    return QSettings().value(name, fallback).toInt();
}

void Device::setOption(const QString &name, int value)
{
    QSettings().setValue(name, value);
}
