// Cretum for BlackBerry 10, made by nxtno. MIT license.
#include "device.h"

#include <QtCore/QLocale>
#include <QtCore/QSettings>
#include <QtCore/QStringList>
#include <bb/cascades/Application>
#include <bb/cascades/ThemeSupport>
#include <bb/cascades/VisualStyle>

using namespace bb::cascades;

static const char *const LEFT_HANDED = "leftHanded";
static const char *const DARK = "dark";
static const char *const LANG = "lang";
static const char *const FOLLOWS_PHONE = "langFollows";

// The language of the phone, English if the app has no texts for it. The same list as LANGUAGES in tools/native.js.
static QString phoneLanguage()
{
    const QStringList languages = QString("de en es fr it pl ru sw zh th ar").split(' ');
    const QString lang = QLocale().name().left(2).toLower();   // "de_DE"
    return languages.contains(lang) ? lang : QString("en");
}

// The language chosen in the app counts. Until there is one, the app follows the phone.
static QString startLanguage()
{
    QSettings settings;
    if (settings.contains(LANG)) {
        return settings.value(LANG).toString();
    }
    // Up to 1.4.0 the app was German until another language was chosen. It stays so for people who already use it:
    // the text of the Sunday message is saved at every start, so without it this is the first one.
    if (!settings.contains(FOLLOWS_PHONE) && settings.contains("remindTitle")) {
        settings.setValue(LANG, "de");
        return "de";
    }
    settings.setValue(FOLLOWS_PHONE, true);
    return phoneLanguage();
}

Device::Device(QObject *parent)
    : QObject(parent)
    , m_leftHanded(QSettings().value(LEFT_HANDED, false).toBool())
    , m_dark(QSettings().value(DARK, false).toBool())
    , m_lang(startLanguage())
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
    QSettings().setValue(LANG, lang);   // also if the phone has the same one: from now on it is chosen
    if (lang == m_lang) {
        return;
    }
    m_lang = lang;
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
